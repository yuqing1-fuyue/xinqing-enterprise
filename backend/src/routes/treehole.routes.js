// ============================================
// 心晴 - 树洞路由
// 校园匿名倾诉
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { sensitiveWordFilter } = require('../utils/sensitiveFilter');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取树洞列表
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, category, sort = 'latest' } = req.query;
    const offset = (page - 1) * pageSize;

    const pool = getPool();
    let whereClause = "status = 'approved'";
    const params = [];

    if (category) {
      whereClause += ' AND category = ?';
      params.push(category);
    }

    // 安全的排序选项（白名单）
    const allowedSorts = {
      'latest': 'created_at DESC',
      'hot': 'likes DESC, comments_count DESC, created_at DESC'
    };
    const orderBy = allowedSorts[sort] || 'created_at DESC';

    // 获取总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM tree_holes WHERE ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    // 获取列表
    const [posts] = await pool.execute(
      `SELECT th.*, 
              (SELECT COUNT(*) FROM tree_hole_comments WHERE tree_hole_id = th.id AND status = 'active') as real_comments_count
       FROM tree_holes th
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
    logger.error('获取树洞列表错误:', err);
    return error(res, '获取失败', 'GET_TREE_HOLE_ERROR', 500);
  }
});

// 获取单个树洞
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(pageSize);
    
    const pool = getPool();

    const [posts] = await pool.execute(
      `SELECT th.*, u.username, u.avatar 
       FROM tree_holes th
       LEFT JOIN users u ON th.user_id = u.id
       WHERE th.id = ?`,
      [id]
    );

    if (posts.length === 0) {
      return error(res, '树洞不存在', 'NOT_FOUND', 404);
    }

    // 增加浏览数
    await pool.execute(
      'UPDATE tree_holes SET views = views + 1 WHERE id = ?',
      [id]
    );

    // 获取评论总数
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM tree_hole_comments WHERE tree_hole_id = ? AND status = 'active'`,
      [id]
    );

    // 获取评论（带分页）
    const [comments] = await pool.execute(
      `SELECT tc.*, u.username, u.avatar
       FROM tree_hole_comments tc
       LEFT JOIN users u ON tc.user_id = u.id
       WHERE tc.tree_hole_id = ? AND tc.status = 'active'
       ORDER BY tc.created_at ASC
       LIMIT ? OFFSET ?`,
      [id, parseInt(pageSize), offset]
    );

    return success(res, {
      ...posts[0],
      comments,
      commentPagination: {
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        total: countResult[0].total,
        hasMore: offset + comments.length < countResult[0].total
      }
    });

  } catch (err) {
    logger.error('获取树洞详情错误:', err);
    return error(res, '获取失败', 'GET_TREE_HOLE_ERROR', 500);
  }
});

// 发布树洞
router.post('/', authenticate, async (req, res) => {
  try {
    const { content, category = 'general', anonymous = true } = req.body;

    if (!content || content.trim().length < 10) {
      return error(res, '内容至少10个字符', 'VALIDATION_ERROR', 400);
    }

    if (content.length > 5000) {
      return error(res, '内容不能超过5000字', 'VALIDATION_ERROR', 400);
    }

    // 敏感词检查
    const filterResult = sensitiveWordFilter.check(content);
    if (filterResult.hasSensitive && filterResult.level >= 2) {
      return error(res, '内容包含敏感词，请修改后重试', 'SENSITIVE_CONTENT', 400);
    }

    // 过滤敏感词
    const filteredContent = sensitiveWordFilter.filter(content);

    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO tree_holes (user_id, content, category, anonymous) 
       VALUES (?, ?, ?, ?)`,
      [req.user.id, filteredContent, category, anonymous]
    );

    logger.info(`用户 ${req.user.username} 发布了树洞 #${result.insertId}`);

    return success(res, { id: result.insertId }, '发布成功');

  } catch (err) {
    logger.error('发布树洞错误:', err);
    return error(res, '发布失败', 'CREATE_TREE_HOLE_ERROR', 500);
  }
});

// 点赞树洞
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [posts] = await pool.execute(
      'SELECT id FROM tree_holes WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return error(res, '树洞不存在', 'NOT_FOUND', 404);
    }

    await pool.execute(
      'UPDATE tree_holes SET likes = likes + 1 WHERE id = ?',
      [id]
    );

    return success(res, null, '点赞成功');

  } catch (err) {
    logger.error('点赞错误:', err);
    return error(res, '点赞失败', 'LIKE_ERROR', 500);
  }
});

// 取消点赞
router.delete('/:id/like', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    await pool.execute(
      'UPDATE tree_holes SET likes = GREATEST(likes - 1, 0) WHERE id = ?',
      [id]
    );

    return success(res, null, '已取消点赞');

  } catch (err) {
    logger.error('取消点赞错误:', err);
    return error(res, '操作失败', 'UNLIKE_ERROR', 500);
  }
});

// 添加评论
router.post('/:id/comments', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, parentId = null } = req.body;

    if (!content || content.trim().length < 1) {
      return error(res, '评论内容不能为空', 'VALIDATION_ERROR', 400);
    }

    // 敏感词检查
    const filterResult = sensitiveWordFilter.check(content);
    if (filterResult.hasSensitive && filterResult.level >= 2) {
      return error(res, '评论包含敏感词', 'SENSITIVE_CONTENT', 400);
    }

    const filteredContent = sensitiveWordFilter.filter(content);
    const pool = getPool();

    // 检查树洞是否存在
    const [posts] = await pool.execute(
      'SELECT id FROM tree_holes WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return error(res, '树洞不存在', 'NOT_FOUND', 404);
    }

    const [result] = await pool.execute(
      `INSERT INTO tree_hole_comments (tree_hole_id, user_id, content, parent_id) 
       VALUES (?, ?, ?, ?)`,
      [id, req.user.id, filteredContent, parentId]
    );

    // 更新评论数
    await pool.execute(
      'UPDATE tree_holes SET comments_count = comments_count + 1 WHERE id = ?',
      [id]
    );

    return success(res, { id: result.insertId }, '评论成功');

  } catch (err) {
    logger.error('添加评论错误:', err);
    return error(res, '评论失败', 'ADD_COMMENT_ERROR', 500);
  }
});

// 举报树洞
router.post('/:id/report', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const pool = getPool();

    await pool.execute(
      'UPDATE tree_holes SET reports = reports + 1 WHERE id = ?',
      [id]
    );

    logger.info(`用户 ${req.user.username} 举报了树洞 #${id}: ${reason}`);

    return success(res, null, '举报成功，我们会尽快处理');

  } catch (err) {
    logger.error('举报错误:', err);
    return error(res, '举报失败', 'REPORT_ERROR', 500);
  }
});

// 删除树洞
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    // 检查权限
    const [posts] = await pool.execute(
      'SELECT user_id FROM tree_holes WHERE id = ?',
      [id]
    );

    if (posts.length === 0) {
      return error(res, '树洞不存在', 'NOT_FOUND', 404);
    }

    if (posts[0].user_id !== req.user.id && req.user.role !== 'admin') {
      return error(res, '无权限删除', 'FORBIDDEN', 403);
    }

    await pool.execute('DELETE FROM tree_holes WHERE id = ?', [id]);

    return success(res, null, '删除成功');

  } catch (err) {
    logger.error('删除树洞错误:', err);
    return error(res, '删除失败', 'DELETE_ERROR', 500);
  }
});

// 获取分类
router.get('/categories/list', async (req, res) => {
  try {
    const categories = [
      { id: 'general', name: '日常倾诉', icon: '💭', count: 0 },
      { id: 'study', name: '学习压力', icon: '📚', count: 0 },
      { id: 'relationship', name: '人际关系', icon: '🤝', count: 0 },
      { id: 'family', name: '家庭关系', icon: '🏠', count: 0 },
      { id: 'emotion', name: '情感困惑', icon: '❤️', count: 0 },
      { id: 'future', name: '未来迷茫', icon: '🌟', count: 0 },
      { id: 'self', name: '自我成长', icon: '🌱', count: 0 },
      { id: 'other', name: '其他', icon: '💬', count: 0 },
    ];

    return success(res, categories);

  } catch (err) {
    logger.error('获取分类错误:', err);
    return error(res, '获取失败', 'GET_CATEGORIES_ERROR', 500);
  }
});

module.exports = router;
