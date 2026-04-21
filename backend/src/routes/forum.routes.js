// ============================================
// 心晴 - 论坛路由
// 兴趣论坛、话题讨论
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { sensitiveWordFilter } = require('../utils/sensitiveFilter');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取论坛分类
router.get('/categories', async (req, res) => {
  try {
    const pool = getPool();
    
    const [categories] = await pool.execute(
      `SELECT fc.*, 
              (SELECT COUNT(*) FROM forum_posts WHERE category_id = fc.id AND status = 'published') as post_count
       FROM forum_categories fc
       WHERE fc.status = 'active'
       ORDER BY fc.sort_order ASC`
    );

    return success(res, categories);

  } catch (err) {
    logger.error('获取分类错误:', err);
    return error(res, '获取失败', 'GET_CATEGORIES_ERROR', 500);
  }
});

// 获取帖子列表
router.get('/posts', optionalAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, categoryId, keyword, sort = 'latest' } = req.query;
    const offset = (page - 1) * pageSize;

    const pool = getPool();
    let whereClause = "fp.status = 'published'";
    const params = [];

    if (categoryId) {
      whereClause += ' AND fp.category_id = ?';
      params.push(categoryId);
    }

    if (keyword) {
      whereClause += ' AND (fp.title LIKE ? OR fp.content LIKE ?)';
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    let orderBy = 'fp.is_pinned DESC, fp.created_at DESC';
    if (sort === 'hot') {
      orderBy = 'fp.views DESC, fp.likes DESC';
    } else if (sort === 'essence') {
      whereClause += ' AND fp.is_essence = TRUE';
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM forum_posts fp WHERE ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const [posts] = await pool.execute(
      `SELECT fp.*, u.username, u.nickname, u.avatar, u.role,
              fc.name as category_name, fc.icon as category_icon
       FROM forum_posts fp
       JOIN users u ON fp.user_id = u.id
       JOIN forum_categories fc ON fp.category_id = fc.id
       WHERE ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, posts, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取帖子列表错误:', err);
    return error(res, '获取失败', 'GET_POSTS_ERROR', 500);
  }
});

// 获取帖子详情
router.get('/posts/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [posts] = await pool.execute(
      `SELECT fp.*, u.username, u.nickname, u.avatar, u.role,
              fc.name as category_name
       FROM forum_posts fp
       JOIN users u ON fp.user_id = u.id
       JOIN forum_categories fc ON fp.category_id = fc.id
       WHERE fp.id = ?`,
      [id]
    );

    if (posts.length === 0) {
      return error(res, '帖子不存在', 'NOT_FOUND', 404);
    }

    // 增加浏览数
    await pool.execute(
      'UPDATE forum_posts SET views = views + 1 WHERE id = ?',
      [id]
    );

    // 获取评论
    const [comments] = await pool.execute(
      `SELECT c.*, u.username, u.nickname, u.avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = ? AND c.status = 'active'
       ORDER BY c.created_at ASC`,
      [id]
    );

    return success(res, {
      ...posts[0],
      comments,
    });

  } catch (err) {
    logger.error('获取帖子详情错误:', err);
    return error(res, '获取失败', 'GET_POST_ERROR', 500);
  }
});

// 创建帖子
router.post('/posts', authenticate, async (req, res) => {
  try {
    const { title, content, categoryId, coverImage } = req.body;

    if (!title || title.trim().length < 5) {
      return error(res, '标题至少5个字符', 'VALIDATION_ERROR', 400);
    }

    if (!content || content.trim().length < 20) {
      return error(res, '内容至少20个字符', 'VALIDATION_ERROR', 400);
    }

    // 敏感词检查
    const titleFilter = sensitiveWordFilter.check(title);
    const contentFilter = sensitiveWordFilter.check(content);

    if (titleFilter.hasSensitive && titleFilter.level >= 2) {
      return error(res, '标题包含敏感词', 'SENSITIVE_CONTENT', 400);
    }

    if (contentFilter.hasSensitive && contentFilter.level >= 2) {
      return error(res, '内容包含敏感词', 'SENSITIVE_CONTENT', 400);
    }

    const filteredTitle = sensitiveWordFilter.filter(title);
    const filteredContent = sensitiveWordFilter.filter(content);
    const excerpt = filteredContent.substring(0, 200);

    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO forum_posts (user_id, category_id, title, content, excerpt, cover_image, published_at) 
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [req.user.id, categoryId, filteredTitle, filteredContent, excerpt, coverImage || '']
    );

    // 更新分类帖子数
    await pool.execute(
      'UPDATE forum_categories SET post_count = post_count + 1 WHERE id = ?',
      [categoryId]
    );

    logger.info(`用户 ${req.user.username} 发布了帖子 #${result.insertId}`);

    return success(res, { id: result.insertId }, '发布成功');

  } catch (err) {
    logger.error('创建帖子错误:', err);
    return error(res, '发布失败', 'CREATE_POST_ERROR', 500);
  }
});

// 更新帖子
router.put('/posts/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, categoryId, coverImage } = req.body;

    const pool = getPool();

    const [posts] = await pool.execute(
      'SELECT user_id FROM forum_posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return error(res, '帖子不存在', 'NOT_FOUND', 404);
    }

    if (posts[0].user_id !== req.user.id) {
      return error(res, '无权限修改', 'FORBIDDEN', 403);
    }

    const updates = [];
    const params = [];

    if (title) {
      updates.push('title = ?');
      params.push(sensitiveWordFilter.filter(title));
    }

    if (content) {
      updates.push('content = ?');
      params.push(sensitiveWordFilter.filter(content));
    }

    if (categoryId) {
      updates.push('category_id = ?');
      params.push(categoryId);
    }

    if (coverImage !== undefined) {
      updates.push('cover_image = ?');
      params.push(coverImage);
    }

    if (updates.length === 0) {
      return error(res, '没有需要更新的内容', 'VALIDATION_ERROR', 400);
    }

    params.push(id);
    await pool.execute(
      `UPDATE forum_posts SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return success(res, null, '更新成功');

  } catch (err) {
    logger.error('更新帖子错误:', err);
    return error(res, '更新失败', 'UPDATE_POST_ERROR', 500);
  }
});

// 删除帖子
router.delete('/posts/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [posts] = await pool.execute(
      'SELECT user_id, category_id FROM forum_posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return error(res, '帖子不存在', 'NOT_FOUND', 404);
    }

    if (posts[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return error(res, '无权限删除', 'FORBIDDEN', 403);
    }

    await pool.execute(
      "UPDATE forum_posts SET status = 'deleted' WHERE id = ?",
      [id]
    );

    // 更新分类帖子数
    await pool.execute(
      'UPDATE forum_categories SET post_count = GREATEST(post_count - 1, 0) WHERE id = ?',
      [posts[0].category_id]
    );

    return success(res, null, '删除成功');

  } catch (err) {
    logger.error('删除帖子错误:', err);
    return error(res, '删除失败', 'DELETE_POST_ERROR', 500);
  }
});

// 点赞帖子
router.post('/posts/:id/like', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [posts] = await pool.execute(
      'SELECT id FROM forum_posts WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return error(res, '帖子不存在', 'NOT_FOUND', 404);
    }

    await pool.execute(
      'UPDATE forum_posts SET likes = likes + 1 WHERE id = ?',
      [id]
    );

    return success(res, null, '点赞成功');

  } catch (err) {
    logger.error('点赞错误:', err);
    return error(res, '点赞失败', 'LIKE_ERROR', 500);
  }
});

// 收藏帖子
router.post('/posts/:id/collect', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    await pool.execute(
      `INSERT IGNORE INTO collections (user_id, type, target_id) VALUES (?, 'post', ?)`,
      [req.user.id, id]
    );

    await pool.execute(
      'UPDATE forum_posts SET collects = collects + 1 WHERE id = ?',
      [id]
    );

    return success(res, null, '收藏成功');

  } catch (err) {
    logger.error('收藏错误:', err);
    return error(res, '收藏失败', 'COLLECT_ERROR', 500);
  }
});

// 获取我的收藏
router.get('/collections', authenticate, async (req, res) => {
  try {
    const { page = 1, pageSize = 20 } = req.query;
    const offset = (page - 1) * pageSize;
    const pool = getPool();

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM collections WHERE user_id = ?',
      [req.user.id]
    );
    const total = countResult[0].total;

    const [collections] = await pool.execute(
      `SELECT c.*, fp.title, fp.excerpt, fp.cover_image, fp.views, fp.likes,
              u.username, u.nickname
       FROM collections c
       JOIN forum_posts fp ON c.target_id = fp.id AND c.type = 'post'
       JOIN users u ON fp.user_id = u.id
       WHERE c.user_id = ?
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [req.user.id, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, collections, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取收藏错误:', err);
    return error(res, '获取失败', 'GET_COLLECTIONS_ERROR', 500);
  }
});

module.exports = router;
