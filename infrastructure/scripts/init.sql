-- 心晴数据库初始化脚本
-- 创建基础数据

USE xinqing;

-- 插入管理员账号 (密码: admin123)
INSERT INTO users (username, email, password_hash, nickname, role, status, email_verified) VALUES
('admin', 'admin@xinqing.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyDAj0tVBwfVFe', '管理员', 'admin', 'active', true);

-- 插入论坛分类
INSERT INTO forum_categories (name, slug, description, icon, color, sort_order) VALUES
('考试焦虑', 'exam-anxiety', '考试相关的压力与焦虑讨论', '📝', '#f85149', 1),
('人际关系', 'relationships', '人际交往与沟通技巧', '🤝', '#58a6ff', 2),
('情感困惑', 'emotions', '恋爱与情感问题', '❤️', '#a371f7', 3),
('学业压力', 'study-stress', '学习方法和压力管理', '📚', '#3fb950', 4),
('睡眠问题', 'sleep-issues', '睡眠质量改善讨论', '😴', '#d29922', 5),
('自我成长', 'self-growth', '个人成长与自我提升', '🌱', '#3fb950', 6);

-- 插入示例音乐
INSERT INTO music_therapy (title, description, category, mood_tags, duration_seconds, audio_url, is_active) VALUES
('雨后森林', '雨后森林的宁静声音', 'nature', '["放松", "平静"]', 300, '/music/forest-rain.mp3', true),
('海浪声', '轻柔的海浪声', 'nature', '["平静", "冥想"]', 360, '/music/ocean-waves.mp3', true),
('钢琴轻音乐', '舒缓的钢琴曲', 'instrumental', '["舒缓", "阅读"]', 420, '/music/piano-light.mp3', true),
('白噪音', '帮助集中注意力的白噪音', 'white-noise', '["专注", "学习"]', 600, '/music/white-noise.mp3', true);

-- 插入敏感词
INSERT INTO sensitive_words (word, level) VALUES
('毒品', 'high'),
('赌博', 'high'),
('自杀', 'medium'),
('杀人', 'high'),
('暴力', 'medium');

SELECT '数据库初始化完成!' AS status;
