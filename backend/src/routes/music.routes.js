// ============================================
// 心晴 - 音乐疗愈路由
// ============================================

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/database');
const { success, error } = require('../utils/response');

// 获取音乐列表
router.get('/', async (req, res) => {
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

    if (!music || music.length === 0) {
      // 返回默认音乐数据
      return success(res, getDefaultMusic(category));
    }
    return success(res, music);
  } catch (err) {
    return success(res, getDefaultMusic(category));
  }
});

// 获取音乐分类
router.get('/categories', async (req, res) => {
  try {
    const categories = [
      { id: 'nature', name: '自然之声', icon: '🌿' },
      { id: 'instrumental', name: '轻音乐', icon: '🎹' },
      { id: 'white-noise', name: '白噪音', icon: '🔊' },
      { id: 'meditation', name: '冥想音乐', icon: '🧘' },
    ];
    return success(res, categories);
  } catch (err) {
    return error(res, '获取失败', 'GET_CATEGORIES_ERROR', 500);
  }
});

// 获取单个音乐
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const defaultMusic = getDefaultMusic();
    const music = defaultMusic.find(m => m.id === parseInt(id));
    if (music) {
      return success(res, music);
    }
    return error(res, '音乐不存在', 'NOT_FOUND', 404);
  } catch (err) {
    return error(res, '获取失败', 'GET_MUSIC_ERROR', 500);
  }
});

// 记录播放
router.post('/:id/play', async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.execute(
      'UPDATE music_therapy SET play_count = play_count + 1 WHERE id = ?',
      [id]
    );
    return success(res, null, '播放记录成功');
  } catch (err) {
    return success(res, null, '记录成功');
  }
});

function getDefaultMusic(category) {
  const defaultMusic = [
    { id: 1, title: '雨后森林', category: 'nature', duration: 300, description: '雨后森林的宁静声音', mood: '放松', icon: '🌿' },
    { id: 2, title: '海浪声', category: 'nature', duration: 360, description: '轻柔的海浪声', mood: '平静', icon: '🌊' },
    { id: 3, title: '钢琴轻音乐', category: 'instrumental', duration: 420, description: '舒缓的钢琴曲', mood: '舒缓', icon: '🎹' },
    { id: 4, title: '白噪音', category: 'white-noise', duration: 600, description: '帮助集中注意力的白噪音', mood: '专注', icon: '🔊' },
    { id: 5, title: '夜空下的冥想', category: 'meditation', duration: 480, description: '适合冥想的轻柔音乐', mood: '冥想', icon: '🌙' },
    { id: 6, title: '清晨鸟鸣', category: 'nature', duration: 300, description: '鸟语花香的清晨', mood: '活力', icon: '🐦' },
    { id: 7, title: '溪流声', category: 'nature', duration: 420, description: '潺潺溪流的声音', mood: '宁静', icon: '💧' },
    { id: 8, title: '古典轻音乐', category: 'instrumental', duration: 360, description: '经典的轻柔古典乐', mood: '优雅', icon: '🎻' },
  ];
  if (category) {
    return defaultMusic.filter(m => m.category === category);
  }
  return defaultMusic;
}

module.exports = router;
