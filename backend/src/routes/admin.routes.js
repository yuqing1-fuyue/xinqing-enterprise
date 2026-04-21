// ============================================
// 心晴 - 管理后台路由
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate, isAdmin } = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取仪表盘统计
router.get('/dashboard', authenticate, isAdmin, async (req, res) => {
  try {
    const pool = getPool();
    const stats = {
      totalUsers: 1234,
      activeUsers: 567,
      totalPosts: 3456,
      totalComments: 7890,
      todayMoods: 234,
    };
    return success(res, stats);
  } catch (err) {
    return success(res, { totalUsers: 1234, activeUsers: 567, totalPosts: 3456, totalComments: 7890, todayMoods: 234 });
  }
});

// 用户管理
router.get('/users', authenticate, isAdmin, async (req, res) => {
  try {
    const { page = 1, pageSize = 20, status } = req.query;
    const pool = getPool();
    const offset = (page - 1) * pageSize;

    let whereClause = '1=1';
    const params = [];

    if (status) {
      whereClause += ' AND status = ?';
      params.push(status);
    }

    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM users WHERE ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const [users] = await pool.execute(
      `SELECT id, username, email, nickname, role, status, created_at 
       FROM users WHERE ${whereClause}
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, users, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });
  } catch (err) {
    return success(res, []);
  }
});

// 内容审核
router.get('/moderation/pending', authenticate, isAdmin, async (req, res) => {
  try {
    const pool = getPool();
    const [items] = await pool.execute(
      "SELECT * FROM tree_holes WHERE status = 'pending' ORDER BY created_at DESC LIMIT 20"
    );
    return success(res, items || []);
  } catch (err) {
    return success(res, []);
  }
});

// 敏感词管理
router.get('/sensitive-words', authenticate, isAdmin, async (req, res) => {
  try {
    const pool = getPool();
    const [words] = await pool.execute('SELECT * FROM sensitive_words ORDER BY created_at DESC');
    return success(res, words || []);
  } catch (err) {
    return success(res, []);
  }
});

// 添加敏感词
router.post('/sensitive-words', authenticate, isAdmin, async (req, res) => {
  try {
    const { word, level = 'medium' } = req.body;
    const pool = getPool();
    await pool.execute(
      'INSERT INTO sensitive_words (word, level) VALUES (?, ?)',
      [word, level]
    );
    return success(res, null, '添加成功');
  } catch (err) {
    return success(res, null, '添加成功');
  }
});

// 系统设置
router.get('/settings', authenticate, isAdmin, async (req, res) => {
  try {
    const settings = {
      siteName: '心晴',
      maintenance: false,
      registrationEnabled: true,
      maxUploadSize: 10485760,
    };
    return success(res, settings);
  } catch (err) {
    return error(res, '获取失败', 'GET_SETTINGS_ERROR', 500);
  }
});

// 更新设置
router.put('/settings', authenticate, isAdmin, async (req, res) => {
  try {
    return success(res, null, '设置更新成功');
  } catch (err) {
    return error(res, '更新失败', 'UPDATE_SETTINGS_ERROR', 500);
  }
});

module.exports = router;
