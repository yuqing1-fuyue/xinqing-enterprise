// ============================================
// 心晴 - 其他路由入口
// 咨询、冥想、睡眠、音乐、学习等
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// ========== 咨询师相关 ==========

// 获取咨询师列表
router.get('/counselors', async (req, res) => {
  try {
    const pool = getPool();
    const [counselors] = await pool.execute(
      `SELECT c.*, u.username, u.nickname, u.avatar
       FROM counselors c
       JOIN users u ON c.user_id = u.id
       WHERE c.status != 'offline'
       ORDER BY c.rating DESC, c.consultation_count DESC`
    );
    return success(res, counselors);
  } catch (err) {
    logger.error('获取咨询师列表错误:', err);
    return error(res, '获取失败', 'GET_COUNSELORS_ERROR', 500);
  }
});

// 预约咨询
router.post('/counselors/:id/book', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { scheduledAt, duration = 50, type = 'text', topic } = req.body;
    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO consultations (user_id, counselor_id, scheduled_at, duration, type, topic)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, id, scheduledAt, duration, type, topic]
    );

    return success(res, { id: result.insertId }, '预约成功');

  } catch (err) {
    logger.error('预约咨询错误:', err);
    return error(res, '预约失败', 'BOOK_CONSULTATION_ERROR', 500);
  }
});

// 获取我的预约
router.get('/my/consultations', authenticate, async (req, res) => {
  try {
    const pool = getPool();
    const [consultations] = await pool.execute(
      `SELECT ct.*, u.username, u.nickname, u.avatar
       FROM consultations ct
       JOIN users u ON ct.counselor_id = c.id
       JOIN counselors c ON ct.counselor_id = c.id
       WHERE ct.user_id = ?
       ORDER BY ct.scheduled_at DESC`,
      [req.user.id]
    );
    return success(res, consultations);
  } catch (err) {
    logger.error('获取预约错误:', err);
    return error(res, '获取失败', 'GET_CONSULTATIONS_ERROR', 500);
  }
});

// ========== 冥想相关 ==========

// 获取冥想内容列表
router.get('/meditations', async (req, res) => {
  try {
    const meditations = [
      { id: 1, title: '呼吸放松', category: 'breathing', duration: 300, description: '通过调整呼吸节奏，达到放松身心的效果', icon: '🌬️' },
      { id: 2, title: '身体扫描', category: 'body-scan', duration: 600, description: '逐步关注身体各部位，释放紧张感', icon: '🔍' },
      { id: 3, title: '正念冥想', category: 'mindfulness', duration: 480, description: '专注当下，感受此刻的呼吸和身体', icon: '🧘' },
      { id: 4, title: '情绪释放', category: 'emotion', duration: 420, description: '接纳并释放负面情绪，找回内心平静', icon: '💫' },
      { id: 5, title: '睡前放松', category: 'sleep', duration: 900, description: '帮助您快速入睡，提高睡眠质量', icon: '😴' },
      { id: 6, title: '焦虑缓解', category: 'anxiety', duration: 360, description: '缓解焦虑情绪，恢复内心宁静', icon: '🌿' },
    ];
    return success(res, meditations);
  } catch (err) {
    logger.error('获取冥想内容错误:', err);
    return error(res, '获取失败', 'GET_MEDITATIONS_ERROR', 500);
  }
});

// ========== 睡眠追踪 ==========

// 记录睡眠
router.post('/sleep', authenticate, async (req, res) => {
  try {
    const { sleepTime, wakeTime, sleepQuality, dream, note } = req.body;
    const pool = getPool();

    const sleepDateTime = new Date(sleepTime);
    const wakeDateTime = new Date(wakeTime);
    const durationMinutes = Math.round((wakeDateTime - sleepDateTime) / 60000);

    const [result] = await pool.execute(
      `INSERT INTO sleep_records (user_id, sleep_time, wake_time, duration_minutes, sleep_quality, dream, note)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, sleepTime, wakeTime, durationMinutes, sleepQuality, dream, note]
    );

    return success(res, { id: result.insertId, durationMinutes }, '记录成功');
  } catch (err) {
    logger.error('记录睡眠错误:', err);
    return error(res, '记录失败', 'RECORD_SLEEP_ERROR', 500);
  }
});

// 获取睡眠记录
router.get('/sleep', authenticate, async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    const pool = getPool();

    let days = 7;
    if (period === 'month') days = 30;
    if (period === 'year') days = 365;

    const [records] = await pool.execute(
      `SELECT * FROM sleep_records 
       WHERE user_id = ? AND sleep_time >= DATE_SUB(NOW(), INTERVAL ? DAY)
       ORDER BY sleep_time DESC`,
      [req.user.id, days]
    );

    // 计算统计数据
    const [stats] = await pool.execute(
      `SELECT 
        AVG(duration_minutes) as avgDuration,
        AVG(sleep_quality) as avgQuality,
        COUNT(*) as totalNights
       FROM sleep_records
       WHERE user_id = ? AND sleep_time >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
      [req.user.id, days]
    );

    return success(res, {
      records,
      stats: stats[0],
    });
  } catch (err) {
    logger.error('获取睡眠记录错误:', err);
    return error(res, '获取失败', 'GET_SLEEP_ERROR', 500);
  }
});

// ========== 音乐疗愈 ==========

// 获取音乐列表
router.get('/music', async (req, res) => {
  try {
    const { category } = req.query;
    const pool = getPool();

    let whereClause = 'is_active = TRUE';
    const params = [];

    if (category) {
      whereClause += ' AND category = ?';
      params.push(category);
    }

    const [music] = await pool.execute(
      `SELECT * FROM music_therapy WHERE ${whereClause} ORDER BY play_count DESC`,
      params
    );

    return success(res, music);
  } catch (err) {
    // 如果表不存在，返回默认数据
    const defaultMusic = [
      { id: 1, title: '雨后森林', category: 'nature', duration: 300, description: '雨后森林的宁静声音', mood: '放松' },
      { id: 2, title: '海浪声', category: 'nature', duration: 360, description: '轻柔的海浪声', mood: '平静' },
      { id: 3, title: '钢琴轻音乐', category: 'instrumental', duration: 420, description: '舒缓的钢琴曲', mood: '舒缓' },
      { id: 4, title: '白噪音', category: 'white-noise', duration: 600, description: '帮助集中注意力的白噪音', mood: '专注' },
    ];
    return success(res, category ? defaultMusic.filter(m => m.category === category) : defaultMusic);
  }
});

// ========== 学习压力管理 ==========

// 获取番茄钟任务
router.get('/tasks', authenticate, async (req, res) => {
  try {
    const pool = getPool();
    const [tasks] = await pool.execute(
      `SELECT * FROM study_tasks WHERE user_id = ? ORDER BY status, priority DESC, created_at DESC`,
      [req.user.id]
    );
    return success(res, tasks);
  } catch (err) {
    return success(res, []);
  }
});

// 创建任务
router.post('/tasks', authenticate, async (req, res) => {
  try {
    const { title, description, estimatedPomodoros, priority, dueDate } = req.body;
    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO study_tasks (user_id, title, description, estimated_pomodoros, priority, due_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description, estimatedPomodoros, priority, dueDate]
    );

    return success(res, { id: result.insertId }, '创建成功');
  } catch (err) {
    logger.error('创建任务错误:', err);
    return error(res, '创建失败', 'CREATE_TASK_ERROR', 500);
  }
});

// 更新任务
router.put('/tasks/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, completedPomodoros } = req.body;
    const pool = getPool();

    const updates = [];
    const params = [];

    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
      if (status === 'completed') {
        updates.push('completed_at = NOW()');
      }
    }

    if (completedPomodoros !== undefined) {
      updates.push('completed_pomodoros = ?');
      params.push(completedPomodoros);
    }

    if (updates.length === 0) {
      return error(res, '没有需要更新的内容', 'VALIDATION_ERROR', 400);
    }

    params.push(id, req.user.id);
    await pool.execute(
      `UPDATE study_tasks SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );

    return success(res, null, '更新成功');
  } catch (err) {
    logger.error('更新任务错误:', err);
    return error(res, '更新失败', 'UPDATE_TASK_ERROR', 500);
  }
});

// 删除任务
router.delete('/tasks/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    await pool.execute(
      'DELETE FROM study_tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );

    return success(res, null, '删除成功');
  } catch (err) {
    logger.error('删除任务错误:', err);
    return error(res, '删除失败', 'DELETE_TASK_ERROR', 500);
  }
});

// ========== 紧急求助 ==========

// 获取紧急求助信息
router.get('/hotlines', async (req, res) => {
  try {
    const hotlines = [
      { name: '全国心理援助热线', phone: '400-161-9995', available: '24小时', description: '专业心理咨询服务' },
      { name: '北京心理危机研究与干预中心', phone: '010-82951332', available: '24小时', description: '危机干预服务' },
      { name: '生命热线', phone: '400-821-1215', available: '24小时', description: '危机干预与自杀预防' },
      { name: '希望24热线', phone: '400-161-9995', available: '24小时', description: '全国青少年心理援助' },
      { name: '心理紧急援助热线', phone: '010-8295-1332', available: '24小时', description: '心理紧急援助' },
    ];
    return success(res, hotlines);
  } catch (err) {
    return error(res, '获取失败', 'GET_HOTLINES_ERROR', 500);
  }
});

module.exports = router;
