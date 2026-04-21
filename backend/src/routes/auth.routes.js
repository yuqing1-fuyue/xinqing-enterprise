// ============================================
// 心晴 - 认证路由
// 用户注册、登录、OAuth
// ============================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const validator = require('validator');
const { getPool } = require('../config/database');
const { 
  authenticate, 
  generateTokens, 
  verifyRefreshToken,
  optionalAuth 
} = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');
const config = require('../config');

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, nickname } = req.body;

    // 验证必填字段
    if (!username || !email || !password) {
      return error(res, '请填写所有必填字段', 'VALIDATION_ERROR', 400);
    }

    // 验证邮箱格式
    if (!validator.isEmail(email)) {
      return error(res, '邮箱格式不正确', 'INVALID_EMAIL', 400);
    }

    // 验证密码强度
    if (password.length < 6) {
      return error(res, '密码至少6位', 'WEAK_PASSWORD', 400);
    }

    // 验证用户名
    if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) {
      return error(res, '用户名只能包含字母、数字、下划线，长度4-20位', 'INVALID_USERNAME', 400);
    }

    const pool = getPool();

    // 检查用户名是否存在
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username.toLowerCase(), email.toLowerCase()]
    );

    if (existingUsers.length > 0) {
      return error(res, '用户名或邮箱已存在', 'DUPLICATE_ENTRY', 409);
    }

    // 加密密码
    const passwordHash = await bcrypt.hash(password, 12);

    // 创建用户
    const [result] = await pool.execute(
      `INSERT INTO users (username, email, password_hash, nickname, role) 
       VALUES (?, ?, ?, ?, 'user')`,
      [
        username.toLowerCase(), 
        email.toLowerCase(), 
        passwordHash, 
        nickname || username
      ]
    );

    const userId = result.insertId;

    // 获取用户信息
    const [users] = await pool.execute(
      'SELECT id, username, email, nickname, avatar, role FROM users WHERE id = ?',
      [userId]
    );

    const user = users[0];

    // 生成Token
    const tokens = generateTokens(user);

    logger.info(`新用户注册: ${username}`);

    return success(res, {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role,
      },
      ...tokens,
    }, '注册成功');

  } catch (err) {
    logger.error('注册错误:', err);
    return error(res, '注册失败', 'REGISTER_ERROR', 500);
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { email, password, captchaToken } = req.body;

    if (!email || !password) {
      return error(res, '请填写邮箱和密码', 'VALIDATION_ERROR', 400);
    }

    const pool = getPool();

    // 查找用户
    const [users] = await pool.execute(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [email.toLowerCase(), email.toLowerCase()]
    );

    if (users.length === 0) {
      return error(res, '邮箱或密码错误', 'INVALID_CREDENTIALS', 401);
    }

    const user = users[0];

    // 检查账号锁定
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      const remaining = Math.ceil((new Date(user.locked_until) - new Date()) / 1000 / 60);
      return error(res, `账号已锁定，请 ${remaining} 分钟后再试`, 'ACCOUNT_LOCKED', 423);
    }

    // 检查账号状态
    if (user.status === 'banned') {
      return error(res, '账号已被禁用', 'ACCOUNT_BANNED', 403);
    }

    // 验证密码
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      // 记录失败次数
      const attempts = user.login_attempts + 1;
      let lockedUntil = null;
      
      if (attempts >= 5) {
        lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 锁定15分钟
      }

      await pool.execute(
        'UPDATE users SET login_attempts = ?, locked_until = ? WHERE id = ?',
        [attempts, lockedUntil, user.id]
      );

      return error(res, '邮箱或密码错误', 'INVALID_CREDENTIALS', 401);
    }

    // 重置登录尝试次数
    await pool.execute(
      'UPDATE users SET login_attempts = 0, locked_until = NULL, last_login_at = NOW() WHERE id = ?',
      [user.id]
    );

    // 生成Token
    const tokens = generateTokens(user);

    logger.info(`用户登录: ${user.username}`);

    return success(res, {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        role: user.role,
        school: user.school,
        grade: user.grade,
      },
      ...tokens,
    }, '登录成功');

  } catch (err) {
    logger.error('登录错误:', err);
    return error(res, '登录失败', 'LOGIN_ERROR', 500);
  }
});

// 刷新Token
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return error(res, '请提供刷新令牌', 'VALIDATION_ERROR', 400);
    }

    const decoded = verifyRefreshToken(refreshToken);

    if (!decoded) {
      return error(res, '无效的刷新令牌', 'INVALID_REFRESH_TOKEN', 401);
    }

    const pool = getPool();

    const [users] = await pool.execute(
      'SELECT id, username, email, role, status FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 'USER_NOT_FOUND', 404);
    }

    const user = users[0];

    if (user.status === 'banned') {
      return error(res, '账号已被禁用', 'ACCOUNT_BANNED', 403);
    }

    const tokens = generateTokens(user);

    return success(res, tokens, '令牌刷新成功');

  } catch (err) {
    logger.error('刷新Token错误:', err);
    return error(res, '刷新失败', 'REFRESH_ERROR', 500);
  }
});

// 获取当前用户信息
router.get('/me', authenticate, async (req, res) => {
  try {
    const pool = getPool();

    const [users] = await pool.execute(
      `SELECT id, username, email, nickname, avatar, role, gender, birthday, 
              school, grade, major, bio, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 'USER_NOT_FOUND', 404);
    }

    const user = users[0];

    // 获取统计数据
    const [stats] = await pool.execute(
      `SELECT 
        (SELECT COUNT(*) FROM mood_records WHERE user_id = ?) as moodCount,
        (SELECT COUNT(*) FROM diaries WHERE user_id = ?) as diaryCount,
        (SELECT COUNT(*) FROM assessment_records WHERE user_id = ?) as assessmentCount,
        (SELECT COUNT(*) FROM follows WHERE follower_id = ?) as followingCount,
        (SELECT COUNT(*) FROM follows WHERE following_id = ?) as followerCount`,
      [req.user.id, req.user.id, req.user.id, req.user.id, req.user.id]
    );

    return success(res, {
      ...user,
      stats: stats[0],
    });

  } catch (err) {
    logger.error('获取用户信息错误:', err);
    return error(res, '获取失败', 'GET_USER_ERROR', 500);
  }
});

// 登出
router.post('/logout', authenticate, async (req, res) => {
  try {
    // 可以在这里将Token加入黑名单（如果使用Redis）
    logger.info(`用户登出: ${req.user.username}`);
    return success(res, null, '登出成功');
  } catch (err) {
    logger.error('登出错误:', err);
    return error(res, '登出失败', 'LOGOUT_ERROR', 500);
  }
});

// 修改密码
router.put('/password', authenticate, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return error(res, '请填写所有字段', 'VALIDATION_ERROR', 400);
    }

    if (newPassword.length < 6) {
      return error(res, '新密码至少6位', 'WEAK_PASSWORD', 400);
    }

    const pool = getPool();

    const [users] = await pool.execute(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 'USER_NOT_FOUND', 404);
    }

    // 验证旧密码
    const isValid = await bcrypt.compare(oldPassword, users[0].password_hash);

    if (!isValid) {
      return error(res, '原密码错误', 'INVALID_PASSWORD', 400);
    }

    // 更新密码
    const newHash = await bcrypt.hash(newPassword, 12);
    await pool.execute(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [newHash, req.user.id]
    );

    logger.info(`用户修改密码: ${req.user.username}`);

    return success(res, null, '密码修改成功');

  } catch (err) {
    logger.error('修改密码错误:', err);
    return error(res, '修改失败', 'CHANGE_PASSWORD_ERROR', 500);
  }
});

module.exports = router;
