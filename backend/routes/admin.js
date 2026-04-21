const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');

// 数据库连接池
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'xinqing123',
  database: 'xinqing',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 管理员登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ success: false, message: '请输入用户名和密码' });
    }
    
    const [rows] = await pool.execute(
      'SELECT id, username, nickname, role, email FROM admin_users WHERE username = ? AND password_hash = ? AND status = "active"',
      [username, password]
    );
    
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
    
    // 更新最后登录时间
    await pool.execute('UPDATE admin_users SET last_login = NOW() WHERE id = ?', [rows[0].id]);
    
    res.json({
      success: true,
      message: '登录成功',
      data: {
        id: rows[0].id,
        username: rows[0].username,
        nickname: rows[0].nickname,
        role: rows[0].role
      }
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取统计数据
router.get('/stats', async (req, res) => {
  try {
    // 用户统计
    const [userStats] = await pool.execute('SELECT COUNT(*) as total FROM users');
    const [todayUsers] = await pool.execute("SELECT COUNT(*) as today FROM users WHERE DATE(created_at) = CURDATE()");
    
    // 内容统计
    const [postStats] = await pool.execute('SELECT COUNT(*) as total FROM treehole_posts');
    const [todayPosts] = await pool.execute("SELECT COUNT(*) as today FROM treehole_posts WHERE DATE(created_at) = CURDATE()");
    
    // 心情统计
    const [moodStats] = await pool.execute('SELECT COUNT(*) as total FROM mood_records');
    const [avgMood] = await pool.execute('SELECT AVG(score) as avg FROM mood_records WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)');
    
    // 月度趋势
    const [monthlyTrend] = await pool.execute(`
      SELECT 
        DATE_FORMAT(created_at, '%m月') as month,
        AVG(score) as avg_score
      FROM mood_records 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 4 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY MIN(created_at)
    `);
    
    res.json({
      success: true,
      data: {
        totalUsers: userStats[0].total,
        todayUsers: todayUsers[0].today,
        totalPosts: postStats[0].total,
        todayPosts: todayPosts[0].today,
        totalMood: moodStats[0].total,
        avgMood: Math.round(avgMood[0].avg || 75),
        activeRate: Math.round((userStats[0].total / 200) * 100),
        monthlyTrend
      }
    });
  } catch (error) {
    console.error('统计错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取用户列表
router.get('/users', async (req, res) => {
  try {
    const [users] = await pool.execute(`
      SELECT id, username, email, created_at, status 
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 50
    `);
    
    res.json({ success: true, data: users });
  } catch (error) {
    console.error('用户列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

// 获取帖子列表
router.get('/posts', async (req, res) => {
  try {
    const [posts] = await pool.execute(`
      SELECT p.id, p.title, p.content, p.likes, p.created_at,
             u.username as author
      FROM treehole_posts p
      LEFT JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT 50
    `);
    
    res.json({ success: true, data: posts });
  } catch (error) {
    console.error('帖子列表错误:', error);
    res.status(500).json({ success: false, message: '服务器错误' });
  }
});

module.exports = router;
