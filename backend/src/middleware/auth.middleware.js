// ============================================
// 心晴 - 认证中间件
// JWT验证和权限控制
// ============================================

const jwt = require('jsonwebtoken');
const config = require('../config');
const { ErrorResponse } = require('../utils/response');
const logger = require('../utils/logger');

// 验证Token
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(
        new ErrorResponse('未提供认证令牌', 'UNAUTHORIZED')
      );
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      
      req.user = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email,
        role: decoded.role,
      };
      
      next();
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json(
          new ErrorResponse('令牌已过期，请重新登录', 'TOKEN_EXPIRED')
        );
      }
      return res.status(401).json(
        new ErrorResponse('无效的认证令牌', 'INVALID_TOKEN')
      );
    }
  } catch (error) {
    logger.error('认证中间件错误:', error);
    return res.status(500).json(
      new ErrorResponse('认证服务错误', 'AUTH_ERROR')
    );
  }
};

// 可选认证（不强制）
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      
      try {
        const decoded = jwt.verify(token, config.jwt.secret);
        req.user = {
          id: decoded.id,
          username: decoded.username,
          email: decoded.email,
          role: decoded.role,
        };
      } catch (e) {
        // 忽略无效token
      }
    }
    
    next();
  } catch (error) {
    next();
  }
};

// 角色检查
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json(
        new ErrorResponse('需要登录', 'UNAUTHORIZED')
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json(
        new ErrorResponse('权限不足', 'FORBIDDEN')
      );
    }

    next();
  };
};

// 检查用户状态
const checkUserStatus = async (req, res, next) => {
  try {
    const { getPool } = require('../config/database');
    const pool = getPool();
    
    const [users] = await pool.execute(
      'SELECT status, locked_until FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json(
        new ErrorResponse('用户不存在', 'USER_NOT_FOUND')
      );
    }

    const user = users[0];

    if (user.status === 'banned') {
      return res.status(403).json(
        new ErrorResponse('账号已被禁用', 'ACCOUNT_BANNED')
      );
    }

    if (user.locked_until && new Date(user.locked_until) > new Date()) {
      const remaining = Math.ceil((new Date(user.locked_until) - new Date()) / 1000 / 60);
      return res.status(423).json(
        new ErrorResponse(`账号已锁定，请 ${remaining} 分钟后再试`, 'ACCOUNT_LOCKED')
      );
    }

    next();
  } catch (error) {
    logger.error('用户状态检查错误:', error);
    next();
  }
};

// 检查咨询师身份
const isCounselor = (req, res, next) => {
  if (req.user.role !== 'counselor' && req.user.role !== 'admin') {
    return res.status(403).json(
      new ErrorResponse('需要咨询师权限', 'COUNSELOR_REQUIRED')
    );
  }
  next();
};

// 检查管理员身份
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json(
      new ErrorResponse('需要管理员权限', 'ADMIN_REQUIRED')
    );
  }
  next();
};

// 生成Token
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  const refreshToken = jwt.sign(
    { id: user.id, type: 'refresh' },
    config.jwt.secret,
    { expiresIn: config.jwt.refreshExpiresIn }
  );

  return { accessToken, refreshToken };
};

// 验证RefreshToken
const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    if (decoded.type !== 'refresh') {
      return null;
    }
    return decoded;
  } catch (error) {
    return null;
  }
};

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
  checkUserStatus,
  isCounselor,
  isAdmin,
  generateTokens,
  verifyRefreshToken,
};
