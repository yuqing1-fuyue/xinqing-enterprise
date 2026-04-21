// ============================================
// 心晴 - 用户路由
// 用户信息、关注、个人设置
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { authenticate, optionalAuth } = require('../middleware/auth.middleware');
const { success, error, paginated } = require('../utils/response');
const logger = require('../utils/logger');

// 获取用户资料
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    const [users] = await pool.execute(
      `SELECT id, username, nickname, avatar, role, gender, school, grade, major, bio, created_at
       FROM users WHERE id = ? AND status = 'active'`,
      [id]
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
        (SELECT COUNT(*) FROM forum_posts WHERE user_id = ? AND status = 'published') as postCount,
        (SELECT COUNT(*) FROM follows WHERE follower_id = ?) as followingCount,
        (SELECT COUNT(*) FROM follows WHERE following_id = ?) as followerCount`,
      [id, id, id, id, id]
    );

    // 检查是否关注
    let isFollowing = false;
    if (req.user) {
      const [follows] = await pool.execute(
        'SELECT id FROM follows WHERE follower_id = ? AND following_id = ?',
        [req.user.id, id]
      );
      isFollowing = follows.length > 0;
    }

    return success(res, {
      ...user,
      stats: stats[0],
      isFollowing,
    });

  } catch (err) {
    logger.error('获取用户资料错误:', err);
    return error(res, '获取失败', 'GET_USER_ERROR', 500);
  }
});

// 更新个人资料
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { nickname, avatar, gender, birthday, school, grade, major, bio } = req.body;
    const pool = getPool();

    const updates = [];
    const params = [];

    if (nickname !== undefined) {
      updates.push('nickname = ?');
      params.push(nickname);
    }
    if (avatar !== undefined) {
      updates.push('avatar = ?');
      params.push(avatar);
    }
    if (gender !== undefined) {
      updates.push('gender = ?');
      params.push(gender);
    }
    if (birthday !== undefined) {
      updates.push('birthday = ?');
      params.push(birthday);
    }
    if (school !== undefined) {
      updates.push('school = ?');
      params.push(school);
    }
    if (grade !== undefined) {
      updates.push('grade = ?');
      params.push(grade);
    }
    if (major !== undefined) {
      updates.push('major = ?');
      params.push(major);
    }
    if (bio !== undefined) {
      updates.push('bio = ?');
      params.push(bio);
    }

    if (updates.length === 0) {
      return error(res, '没有需要更新的内容', 'VALIDATION_ERROR', 400);
    }

    params.push(req.user.id);
    await pool.execute(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return success(res, null, '更新成功');

  } catch (err) {
    logger.error('更新资料错误:', err);
    return error(res, '更新失败', 'UPDATE_PROFILE_ERROR', 500);
  }
});

// 上传头像
router.post('/avatar', authenticate, async (req, res) => {
  try {
    const { avatar } = req.body;

    if (!avatar) {
      return error(res, '请提供头像图片', 'VALIDATION_ERROR', 400);
    }

    const pool = getPool();
    await pool.execute(
      'UPDATE users SET avatar = ? WHERE id = ?',
      [avatar, req.user.id]
    );

    return success(res, { avatar }, '上传成功');

  } catch (err) {
    logger.error('上传头像错误:', err);
    return error(res, '上传失败', 'UPLOAD_AVATAR_ERROR', 500);
  }
});

// 关注用户
router.post('/:id/follow', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.user.id) {
      return error(res, '不能关注自己', 'INVALID_OPERATION', 400);
    }

    const pool = getPool();

    // 检查目标用户是否存在
    const [users] = await pool.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (users.length === 0) {
      return error(res, '用户不存在', 'USER_NOT_FOUND', 404);
    }

    await pool.execute(
      'INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)',
      [req.user.id, id]
    );

    return success(res, null, '关注成功');

  } catch (err) {
    logger.error('关注错误:', err);
    return error(res, '关注失败', 'FOLLOW_ERROR', 500);
  }
});

// 取消关注
router.delete('/:id/follow', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    await pool.execute(
      'DELETE FROM follows WHERE follower_id = ? AND following_id = ?',
      [req.user.id, id]
    );

    return success(res, null, '已取消关注');

  } catch (err) {
    logger.error('取消关注错误:', err);
    return error(res, '操作失败', 'UNFOLLOW_ERROR', 500);
  }
});

// 获取关注列表
router.get('/:id/following', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 20 } = req.query;
    const offset = (page - 1) * pageSize;
    const pool = getPool();

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM follows WHERE follower_id = ?',
      [id]
    );
    const total = countResult[0].total;

    const [follows] = await pool.execute(
      `SELECT u.id, u.username, u.nickname, u.avatar, u.bio
       FROM follows f
       JOIN users u ON f.following_id = u.id
       WHERE f.follower_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [id, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, follows, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取关注列表错误:', err);
    return error(res, '获取失败', 'GET_FOLLOWING_ERROR', 500);
  }
});

// 获取粉丝列表
router.get('/:id/followers', async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, pageSize = 20 } = req.query;
    const offset = (page - 1) * pageSize;
    const pool = getPool();

    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM follows WHERE following_id = ?',
      [id]
    );
    const total = countResult[0].total;

    const [followers] = await pool.execute(
      `SELECT u.id, u.username, u.nickname, u.avatar, u.bio
       FROM follows f
       JOIN users u ON f.follower_id = u.id
       WHERE f.following_id = ?
       ORDER BY f.created_at DESC
       LIMIT ? OFFSET ?`,
      [id, parseInt(pageSize), parseInt(offset)]
    );

    return paginated(res, followers, {
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      total,
    });

  } catch (err) {
    logger.error('获取粉丝列表错误:', err);
    return error(res, '获取失败', 'GET_FOLLOWERS_ERROR', 500);
  }
});

module.exports = router;
