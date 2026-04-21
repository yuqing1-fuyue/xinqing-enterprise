// ============================================
// 心晴 - Socket.IO 配置
// 实时聊天和通知
// ============================================

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const config = require('./index');
const logger = require('../utils/logger');
const { getPool } = require('./database');

const io = new Server({
  cors: {
    origin: config.cors.origin,
    credentials: config.cors.credentials,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

// 在线用户映射
const onlineUsers = new Map(); // userId -> socketId
const userSockets = new Map(); // socketId -> { userId, username, rooms }

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token || socket.handshake.query.token;
    
    if (!token) {
      return next(new Error('未提供认证令牌'));
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    socket.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
    };
    
    next();
  } catch (error) {
    next(new Error('认证失败'));
  }
});

io.on('connection', (socket) => {
  const userId = socket.user.id;
  const username = socket.user.username;

  logger.info(`✓ 用户连接: ${username} (ID: ${userId})`);

  // 记录在线状态
  onlineUsers.set(userId, socket.id);
  userSockets.set(socket.id, {
    userId,
    username,
    rooms: new Set(),
  });

  // 加入聊天室
  socket.on('join:room', async (roomId) => {
    try {
      socket.join(`room:${roomId}`);
      userSockets.get(socket.id).rooms.add(roomId);
      
      // 更新房间成员数
      const room = io.sockets.adapter.rooms.get(`room:${roomId}`);
      const memberCount = room ? room.size : 0;
      
      // 广播成员数更新
      io.to(`room:${roomId}`).emit('room:memberCount', {
        roomId,
        count: memberCount,
      });

      // 发送系统消息
      socket.to(`room:${roomId}`).emit('message:system', {
        type: 'system',
        content: `${username} 加入了聊天室`,
        timestamp: new Date().toISOString(),
      });

      logger.info(`用户 ${username} 加入了房间 ${roomId}`);
    } catch (error) {
      logger.error('加入房间错误:', error);
    }
  });

  // 离开聊天室
  socket.on('leave:room', (roomId) => {
    try {
      socket.leave(`room:${roomId}`);
      userSockets.get(socket.id)?.rooms.delete(roomId);

      // 更新房间成员数
      const room = io.sockets.adapter.rooms.get(`room:${roomId}`);
      const memberCount = room ? room.size : 0;
      
      io.to(`room:${roomId}`).emit('room:memberCount', {
        roomId,
        count: memberCount,
      });

      // 发送系统消息
      socket.to(`room:${roomId}`).emit('message:system', {
        type: 'system',
        content: `${username} 离开了聊天室`,
        timestamp: new Date().toISOString(),
      });

      logger.info(`用户 ${username} 离开了房间 ${roomId}`);
    } catch (error) {
      logger.error('离开房间错误:', error);
    }
  });

  // 发送聊天消息
  socket.on('message:send', async (data) => {
    try {
      const { roomId, content, messageType = 'text', replyTo } = data;

      // 保存消息到数据库
      const pool = getPool();
      const [result] = await pool.execute(
        `INSERT INTO chat_messages (room_id, user_id, content, message_type, reply_to_id) 
         VALUES (?, ?, ?, ?, ?)`,
        [roomId, userId, content, messageType, replyTo || null]
      );

      // 获取完整消息
      const [messages] = await pool.execute(
        `SELECT m.*, u.username, u.nickname, u.avatar, u.role
         FROM chat_messages m
         JOIN users u ON m.user_id = u.id
         WHERE m.id = ?`,
        [result.insertId]
      );

      const message = messages[0];

      // 广播消息
      io.to(`room:${roomId}`).emit('message:new', message);

      // 更新房间消息数
      await pool.execute(
        'UPDATE chat_rooms SET messages_count = messages_count + 1 WHERE id = ?',
        [roomId]
      );

    } catch (error) {
      logger.error('发送消息错误:', error);
      socket.emit('error', { message: '发送消息失败' });
    }
  });

  // 点赞消息
  socket.on('message:like', async (messageId) => {
    try {
      const pool = getPool();
      await pool.execute(
        'UPDATE chat_messages SET likes = likes + 1 WHERE id = ?',
        [messageId]
      );

      io.emit('message:liked', { messageId });
    } catch (error) {
      logger.error('点赞错误:', error);
    }
  });

  // 打字中状态
  socket.on('typing:start', (roomId) => {
    socket.to(`room:${roomId}`).emit('typing:user', {
      userId,
      username,
      isTyping: true,
    });
  });

  socket.on('typing:stop', (roomId) => {
    socket.to(`room:${roomId}`).emit('typing:user', {
      userId,
      username,
      isTyping: false,
    });
  });

  // 私信
  socket.on('dm:send', async (data) => {
    try {
      const { toUserId, content } = data;

      // 保存私信到数据库
      const pool = getPool();
      const [result] = await pool.execute(
        `INSERT INTO chat_messages (room_id, user_id, content, message_type) 
         VALUES (?, ?, ?, 'text')`,
        [0, userId, content] // room_id = 0 表示私信
      );

      // 如果对方在线，实时推送
      const targetSocketId = onlineUsers.get(toUserId);
      if (targetSocketId) {
        io.to(targetSocketId).emit('dm:new', {
          from: { id: userId, username },
          content,
          timestamp: new Date().toISOString(),
        });
      }

      socket.emit('dm:sent', { success: true });
    } catch (error) {
      logger.error('私信错误:', error);
      socket.emit('dm:error', { message: '发送失败' });
    }
  });

  // 在线状态查询
  socket.on('online:check', (userIds, callback) => {
    const online = userIds.filter(id => onlineUsers.has(id));
    callback?.(online);
  });

  // 断开连接
  socket.on('disconnect', () => {
    logger.info(`✗ 用户断开: ${username} (ID: ${userId})`);
    
    // 清理状态
    onlineUsers.delete(userId);
    
    // 通知所有房间
    const userData = userSockets.get(socket.id);
    if (userData?.rooms) {
      for (const roomId of userData.rooms) {
        const room = io.sockets.adapter.rooms.get(`room:${roomId}`);
        const memberCount = room ? room.size - 1 : 0;
        
        io.to(`room:${roomId}`).emit('room:memberCount', {
          roomId,
          count: Math.max(0, memberCount),
        });

        io.to(`room:${roomId}`).emit('message:system', {
          type: 'system',
          content: `${username} 离开了聊天室`,
          timestamp: new Date().toISOString(),
        });
      }
    }
    
    userSockets.delete(socket.id);
  });
});

// 获取在线用户数
function getOnlineCount() {
  return onlineUsers.size;
}

// 获取所有在线用户
function getOnlineUsers() {
  return Array.from(onlineUsers.keys());
}

// 广播系统通知
function broadcastNotification(userIds, notification) {
  for (const userId of userIds) {
    const socketId = onlineUsers.get(userId);
    if (socketId) {
      io.to(socketId).emit('notification', notification);
    }
  }
}

function setupSocketIO(httpServer) {
  io.attach(httpServer);
  logger.info('Socket.IO 已附加到 HTTP 服务器');
}

module.exports = {
  io,
  setupSocketIO,
  getOnlineCount,
  getOnlineUsers,
  broadcastNotification,
};
