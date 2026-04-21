// ============================================
// 心晴 - 聊天室路由
// 实时群聊、兴趣聊天室
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取聊天室列表
router.get('/rooms', optionalAuth, async (req, res) => {
  try {
    const { type, keyword } = req.query;
    const pool = getPool();

    let whereClause = 'is_active = TRUE';
    const params = [];

    if (type) {
      whereClause += ' AND type = ?';
      params.push(type);
    }

    if (keyword) {
      whereClause += ' AND name LIKE ?';
      params.push(`%${keyword}%`);
    }

    const [rooms] = await pool.execute(
      `SELECT cr.*, u.username as creator_name
       FROM chat_rooms cr
       JOIN users u ON cr.creator_id = u.id
       WHERE ${whereClause}
       ORDER BY cr.messages_count DESC, cr.member_count DESC`,
      params
    );

    return success(res, rooms);

  } catch (err) {
    logger.error('获取聊天室列表错误:', err);
    return error(res, '获取失败', 'GET_ROOMS_ERROR', 500);
  }
});

// 获取聊天室详情
router.get('/rooms/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [rooms] = await pool.execute(
      `SELECT cr.*, u.username as creator_name
       FROM chat_rooms cr
       JOIN users u ON cr.creator_id = u.id
       WHERE cr.id = ?`,
      [id]
    );

    if (rooms.length === 0) {
      return error(res, '聊天室不存在', 'NOT_FOUND', 404);
    }

    return success(res, rooms[0]);

  } catch (err) {
    logger.error('获取聊天室详情错误:', err);
    return error(res, '获取失败', 'GET_ROOM_ERROR', 500);
  }
});

// 获取聊天室消息
router.get('/rooms/:id/messages', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 50, before } = req.query;
    const pool = getPool();

    let whereClause = 'room_id = ?';
    const params = [id];

    if (before) {
      whereClause += ' AND id < ?';
      params.push(before);
    }

    const [messages] = await pool.execute(
      `SELECT cm.*, u.username, u.nickname, u.avatar, u.role
       FROM chat_messages cm
       JOIN users u ON cm.user_id = u.id
       WHERE ${whereClause}
       ORDER BY cm.id DESC
       LIMIT ?`,
      [...params, parseInt(pageSize)]
    );

    return success(res, messages.reverse());

  } catch (err) {
    logger.error('获取消息错误:', err);
    return error(res, '获取失败', 'GET_MESSAGES_ERROR', 500);
  }
});

// 创建聊天室
router.post('/rooms', authenticate, async (req, res) => {
  try {
    const { name, type = 'public', description, maxMembers = 100 } = req.body;

    if (!name || name.trim().length < 2) {
      return error(res, '房间名称至少2个字符', 'VALIDATION_ERROR', 400);
    }

    const pool = getPool();

    const [result] = await pool.execute(
      `INSERT INTO chat_rooms (name, type, description, creator_id, max_members) 
       VALUES (?, ?, ?, ?, ?)`,
      [name, type, description || '', req.user.id, maxMembers]
    );

    logger.info(`用户 ${req.user.username} 创建了聊天室 #${result.insertId}`);

    return success(res, { id: result.insertId }, '创建成功');

  } catch (err) {
    logger.error('创建聊天室错误:', err);
    return error(res, '创建失败', 'CREATE_ROOM_ERROR', 500);
  }
});

// 加入聊天室
router.post('/rooms/:id/join', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [rooms] = await pool.execute(
      'SELECT * FROM chat_rooms WHERE id = ?',
      [id]
    );

    if (rooms.length === 0) {
      return error(res, '聊天室不存在', 'NOT_FOUND', 404);
    }

    if (rooms[0].member_count >= rooms[0].max_members) {
      return error(res, '聊天室已满', 'ROOM_FULL', 400);
    }

    await pool.execute(
      'UPDATE chat_rooms SET member_count = member_count + 1 WHERE id = ?',
      [id]
    );

    return success(res, null, '加入成功');

  } catch (err) {
    logger.error('加入聊天室错误:', err);
    return error(res, '加入失败', 'JOIN_ROOM_ERROR', 500);
  }
});

// 离开聊天室
router.post('/rooms/:id/leave', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    await pool.execute(
      'UPDATE chat_rooms SET member_count = GREATEST(member_count - 1, 0) WHERE id = ?',
      [id]
    );

    return success(res, null, '已离开聊天室');

  } catch (err) {
    logger.error('离开聊天室错误:', err);
    return error(res, '离开失败', 'LEAVE_ROOM_ERROR', 500);
  }
});

// 获取热门聊天室
router.get('/rooms/popular/list', async (req, res) => {
  try {
    const pool = getPool();

    const [rooms] = await pool.execute(
      `SELECT cr.*, u.username as creator_name
       FROM chat_rooms cr
       JOIN users u ON cr.creator_id = u.id
       WHERE cr.is_active = TRUE
       ORDER BY cr.member_count DESC, cr.messages_count DESC
       LIMIT 10`
    );

    return success(res, rooms);

  } catch (err) {
    logger.error('获取热门聊天室错误:', err);
    return error(res, '获取失败', 'GET_POPULAR_ROOMS_ERROR', 500);
  }
});

module.exports = router;
