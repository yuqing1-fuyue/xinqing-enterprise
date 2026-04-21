// ============================================
// 心晴 - 心情记录路由
// 每日心情打卡
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取心情记录列表
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, pageSize = 30, startDate, endDate } = req.query;
    const offset = (page - 1) * pageSize;
    const pool = getPool();

    let whereClause = 'user_id = ?';
    const params = [req.user.id];

    if (startDate) {
      whereClause += ' AND created_at >= ?';
      params.push(startDate);
    }

    if (endDate) {
      whereClause += ' AND created_at <= ?';
      params.push(endDate);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM mood_records WHERE ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const [records] = await pool.execute(
      `SELECT * FROM mood_records WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, records, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取心情记录错误:', err);
    return error(res, '获取失败', 'GET_MOOD_ERROR', 500);
  }
});

// 记录心情
router.post('/', authenticate, async (req, res) => {
  try {
    const { moodScore, moodEmoji, moodLabel, content, tags, weather, sleepHours, exerciseMinutes } = req.body;

    if (!moodScore || moodScore < 1 || moodScore > 5) {
      return error(res, '请选择心情评分(1-5)', 'VALIDATION_ERROR', 400);
    }

    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO mood_records (user_id, mood_score, mood_emoji, mood_label, content, tags, weather, sleep_hours, exercise_minutes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        moodScore,
        moodEmoji || '😐',
        moodLabel || '一般',
        content || '',
        JSON.stringify(tags || []),
        weather || '',
        sleepHours || 0,
        exerciseMinutes || 0
      ]
    );

    logger.info(`用户 ${req.user.username} 记录心情 #${result.insertId}`);

    return success(res, { id: result.insertId }, '记录成功');

  } catch (err) {
    logger.error('记录心情错误:', err);
    return error(res, '记录失败', 'CREATE_MOOD_ERROR', 500);
  }
});

    // 获取心情统计
router.get('/stats', authenticate, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const pool = getPool();

    let dateCondition = '';
    if (period === 'week') {
      dateCondition = 'created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
    } else if (period === 'month') {
      dateCondition = 'created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
    } else if (period === 'year') {
      dateCondition = 'created_at >= DATE_SUB(NOW(), INTERVAL 365 DAY)';
    }

    // 优化：使用单次查询获取所有统计数据，避免子查询
    const [stats] = await pool.execute(
      `SELECT 
        COUNT(*) as totalRecords,
        AVG(mood_score) as avgScore,
        MAX(mood_score) as maxScore,
        MIN(mood_score) as minScore
       FROM mood_records WHERE user_id = ?`,
      [req.user.id]
    );

    // 获取周期统计
    const [periodStats] = await pool.execute(
      `SELECT 
        COUNT(*) as periodRecords,
        AVG(mood_score) as periodAvgScore
       FROM mood_records 
       WHERE user_id = ? AND ${dateCondition}`,
      [req.user.id]
    );

    // 获取最新心情
    const [latestMood] = await pool.execute(
      `SELECT mood_emoji FROM mood_records WHERE user_id = ? ORDER BY created_at DESC LIMIT 1`,
      [req.user.id]
    );

    // 获取每日趋势（已有优化）
    const [trend] = await pool.execute(
      `SELECT DATE(created_at) as date, AVG(mood_score) as avgScore, COUNT(*) as count
       FROM mood_records
       WHERE user_id = ? AND ${dateCondition}
       GROUP BY DATE(created_at)
       ORDER BY date ASC`,
      [req.user.id]
    );

    return success(res, {
      ...stats[0],
      latestMood: latestMood[0]?.mood_emoji || '😐',
      periodRecords: periodStats[0]?.periodRecords || 0,
      periodAvgScore: periodStats[0]?.periodAvgScore || 0,
      trend,
    });

  } catch (err) {
    logger.error('获取心情统计错误:', err);
    return error(res, '获取失败', 'GET_STATS_ERROR', 500);
  }
});

// 删除心情记录
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [records] = await pool.execute(
      'SELECT user_id FROM mood_records WHERE id = ?',
      [id]
    );

    if (records.length === 0) {
      return error(res, '记录不存在', 'NOT_FOUND', 404);
    }

    if (records[0].user_id !== req.user.id) {
      return error(res, '无权限删除', 'FORBIDDEN', 403);
    }

    await pool.execute('DELETE FROM mood_records WHERE id = ?', [id]);

    return success(res, null, '删除成功');

  } catch (err) {
    logger.error('删除心情记录错误:', err);
    return error(res, '删除失败', 'DELETE_MOOD_ERROR', 500);
  }
});

module.exports = router;
