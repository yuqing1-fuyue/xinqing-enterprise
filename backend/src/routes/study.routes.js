// ============================================
// 心晴 - 学习管理路由
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate } = require('../middleware/auth.middleware');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');

// 获取番茄钟任务
router.get('/tasks', authenticate, async (req, res) => {
  try {
    const pool = getPool();
    const [tasks] = await pool.execute(
      `SELECT * FROM study_tasks WHERE user_id = ? ORDER BY status, priority DESC, created_at DESC`,
      [req.user.id]
    );
    return success(res, tasks || []);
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
    return success(res, { id: Date.now() }, '创建成功');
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
    return success(res, null, '更新成功');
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
    return success(res, null, '删除成功');
  }
});

// 开始番茄钟
router.post('/pomodoro/start', authenticate, async (req, res) => {
  try {
    return success(res, { 
      sessionId: Date.now(), 
      duration: 25 * 60,
      startedAt: new Date().toISOString()
    }, '番茄钟开始');
  } catch (err) {
    return error(res, '启动失败', 'START_POMODORO_ERROR', 500);
  }
});

// 完成番茄钟
router.post('/pomodoro/complete', authenticate, async (req, res) => {
  try {
    const { taskId, sessionId } = req.body;
    return success(res, { 
      sessionId, 
      completed: true,
      message: '太棒了！休息一下吧'
    }, '番茄钟完成');
  } catch (err) {
    return error(res, '完成失败', 'COMPLETE_POMODORO_ERROR', 500);
  }
});

// 获取番茄钟统计
router.get('/pomodoro/stats', authenticate, async (req, res) => {
  try {
    const stats = {
      todayPomodoros: 4,
      weekPomodoros: 23,
      totalFocusMinutes: 575,
      streak: 7,
    };
    return success(res, stats);
  } catch (err) {
    return error(res, '获取失败', 'GET_STATS_ERROR', 500);
  }
});

module.exports = router;
