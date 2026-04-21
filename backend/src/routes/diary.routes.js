// ============================================
// 心晴 - 日记路由
// 情绪日记
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { sensitiveWordFilter } = require('../utils/sensitiveFilter');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取日记列表
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, isPublic } = req.query;
    const offset = (page - 1) * pageSize;
    const pool = getPool();

    let whereClause = 'user_id = ?';
    const params = [req.user.id];

    if (isPublic !== undefined) {
      whereClause += ' AND is_public = ?';
      params.push(isPublic === 'true');
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM diaries WHERE ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const [diaries] = await pool.execute(
      `SELECT id, title, excerpt, mood_score, is_public, tags, word_count, created_at
       FROM diaries WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, diaries, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取日记列表错误:', err);
    return error(res, '获取失败', 'GET_DIARIES_ERROR', 500);
  }
});

// 获取日记详情
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [diaries] = await pool.execute(
      'SELECT * FROM diaries WHERE id = ?',
      [id]
    );

    if (diaries.length === 0) {
      return error(res, '日记不存在', 'NOT_FOUND', 404);
    }

    const diary = diaries[0];

    if (diary.user_id !== req.user.id && !diary.is_public) {
      return error(res, '无权限查看', 'FORBIDDEN', 403);
    }

    return success(res, diary);

  } catch (err) {
    logger.error('获取日记详情错误:', err);
    return error(res, '获取失败', 'GET_DIARY_ERROR', 500);
  }
});

// 创建日记
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, moodScore, isPublic = false, tags } = req.body;

    if (!title || title.trim().length < 1) {
      return error(res, '请输入标题', 'VALIDATION_ERROR', 400);
    }

    if (!content || content.trim().length < 10) {
      return error(res, '内容至少10个字符', 'VALIDATION_ERROR', 400);
    }

    // 敏感词过滤
    const filteredContent = sensitiveWordFilter.filter(content);
    const wordCount = filteredContent.replace(/\s/g, '').length;

    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO diaries (user_id, title, content, mood_score, is_public, tags, word_count)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title,
        filteredContent,
        moodScore || null,
        isPublic,
        JSON.stringify(tags || []),
        wordCount
      ]
    );

    logger.info(`用户 ${req.user.username} 创建日记 #${result.insertId}`);

    return success(res, { id: result.insertId }, '创建成功');

  } catch (err) {
    logger.error('创建日记错误:', err);
    return error(res, '创建失败', 'CREATE_DIARY_ERROR', 500);
  }
});

// 更新日记
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, moodScore, isPublic, tags } = req.body;
    const pool = getPool();

    const [diaries] = await pool.execute(
      'SELECT user_id FROM diaries WHERE id = ?',
      [id]
    );

    if (diaries.length === 0) {
      return error(res, '日记不存在', 'NOT_FOUND', 404);
    }

    if (diaries[0].user_id !== req.user.id) {
      return error(res, '无权限修改', 'FORBIDDEN', 403);
    }

    const updates = [];
    const params = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }

    if (content !== undefined) {
      const filteredContent = sensitiveWordFilter.filter(content);
      updates.push('content = ?');
      params.push(filteredContent);
      updates.push('word_count = ?');
      params.push(filteredContent.replace(/\s/g, '').length);
    }

    if (moodScore !== undefined) {
      updates.push('mood_score = ?');
      params.push(moodScore);
    }

    if (isPublic !== undefined) {
      updates.push('is_public = ?');
      params.push(isPublic);
    }

    if (tags !== undefined) {
      updates.push('tags = ?');
      params.push(JSON.stringify(tags));
    }

    if (updates.length === 0) {
      return error(res, '没有需要更新的内容', 'VALIDATION_ERROR', 400);
    }

    params.push(id);
    await pool.execute(
      `UPDATE diaries SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return success(res, null, '更新成功');

  } catch (err) {
    logger.error('更新日记错误:', err);
    return error(res, '更新失败', 'UPDATE_DIARY_ERROR', 500);
  }
});

// 删除日记
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [diaries] = await pool.execute(
      'SELECT user_id FROM diaries WHERE id = ?',
      [id]
    );

    if (diaries.length === 0) {
      return error(res, '日记不存在', 'NOT_FOUND', 404);
    }

    if (diaries[0].user_id !== req.user.id) {
      return error(res, '无权限删除', 'FORBIDDEN', 403);
    }

    await pool.execute('DELETE FROM diaries WHERE id = ?', [id]);

    return success(res, null, '删除成功');

  } catch (err) {
    logger.error('删除日记错误:', err);
    return error(res, '删除失败', 'DELETE_DIARY_ERROR', 500);
  }
});

// 获取日记统计
router.get('/stats/overview', authenticate, async (req, res) => {
  try {
    const pool = getPool();

    const [stats] = await pool.execute(
      `SELECT 
        COUNT(*) as totalDiaries,
        SUM(word_count) as totalWords,
        AVG(word_count) as avgWords,
        COUNT(CASE WHEN mood_score >= 4 THEN 1 END) as goodMoodDays,
        COUNT(CASE WHEN mood_score <= 2 THEN 1 END) as badMoodDays,
        COUNT(CASE WHEN is_public = TRUE THEN 1 END) as publicDiaries
       FROM diaries WHERE user_id = ?`,
      [req.user.id]
    );

    return success(res, stats[0]);

  } catch (err) {
    logger.error('获取日记统计错误:', err);
    return error(res, '获取失败', 'GET_DIARY_STATS_ERROR', 500);
  }
});

module.exports = router;
