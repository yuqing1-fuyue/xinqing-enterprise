-- ============================================
-- 心晴 - 数据库修复脚本
-- 修复表结构与后端代码不匹配的问题
-- ============================================

USE xinqing;

-- 1. 修复 users 表：添加缺失字段
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS email VARCHAR(100) UNIQUE AFTER username,
  ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255) NOT NULL AFTER email,
  ADD COLUMN IF NOT EXISTS status ENUM('active', 'inactive', 'banned') DEFAULT 'active' AFTER role,
  ADD COLUMN IF NOT EXISTS gender ENUM('male', 'female', 'other') DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS birthday DATE DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS email_verified TINYINT(1) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_login TIMESTAMP NULL,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- 把 password 字段内容迁移到 password_hash
UPDATE users SET password_hash = password WHERE password_hash IS NULL OR password_hash = '';

-- 2. 修复 music_therapy 表：重建为音乐内容表
DROP TABLE IF EXISTS music_therapy;

CREATE TABLE music_therapy (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL COMMENT '音乐标题',
  description TEXT COMMENT '音乐描述',
  category VARCHAR(50) NOT NULL COMMENT '分类: nature/instrumental/white-noise/meditation',
  mood_tags JSON COMMENT '情绪标签',
  duration_seconds INT DEFAULT 300 COMMENT '时长(秒)',
  audio_url VARCHAR(500) COMMENT '音频URL',
  cover_url VARCHAR(500) COMMENT '封面图URL',
  is_active TINYINT(1) DEFAULT 1,
  play_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入音乐数据
INSERT INTO music_therapy (title, description, category, mood_tags, duration_seconds, audio_url, is_active) VALUES
('雨后森林', '雨后森林的宁静声音，适合放松和冥想', 'nature', '["放松", "平静", "自然"]', 300, '/music/forest-rain.mp3', 1),
('海浪声', '轻柔的海浪声，帮助入眠和放松', 'nature', '["平静", "冥想", "睡眠"]', 360, '/music/ocean-waves.mp3', 1),
('钢琴轻音乐', '舒缓的钢琴曲，适合阅读和写作', 'instrumental', '["舒缓", "阅读", "专注"]', 420, '/music/piano-light.mp3', 1),
('白噪音', '帮助集中注意力的白噪音', 'white-noise', '["专注", "学习", "工作"]', 600, '/music/white-noise.mp3', 1),
('夜空下的冥想', '适合冥想的轻柔音乐', 'meditation', '["冥想", "放松", "平静"]', 480, '/music/night-meditation.mp3', 1),
('清晨鸟鸣', '鸟语花香的清晨', 'nature', '["活力", "清晨", "愉悦"]', 300, '/music/morning-birds.mp3', 1),
('溪流声', '潺潺溪流的声音', 'nature', '["宁静", "自然", "放松"]', 420, '/music/stream.mp3', 1),
('古典轻音乐', '经典的轻柔古典乐', 'instrumental', '["优雅", "舒缓", "专注"]', 360, '/music/classical-light.mp3', 1);

-- 3. 创建 forum_categories 表
CREATE TABLE IF NOT EXISTS forum_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  slug VARCHAR(50) NOT NULL UNIQUE,
  description VARCHAR(200),
  icon VARCHAR(10) DEFAULT '📝',
  color VARCHAR(20) DEFAULT '#3fb950',
  sort_order INT DEFAULT 0,
  status ENUM('active', 'inactive') DEFAULT 'active',
  post_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO forum_categories (name, slug, description, icon, color, sort_order) VALUES
('考试焦虑', 'exam-anxiety', '考试相关的压力与焦虑讨论', '📝', '#f85149', 1),
('人际关系', 'relationships', '人际交往与沟通技巧', '🤝', '#58a6ff', 2),
('情感困惑', 'emotions', '恋爱与情感问题', '❤️', '#a371f7', 3),
('学业压力', 'study-stress', '学习方法和压力管理', '📚', '#3fb950', 4),
('睡眠问题', 'sleep-issues', '睡眠质量改善讨论', '😴', '#d29922', 5),
('自我成长', 'self-growth', '个人成长与自我提升', '🌱', '#3fb950', 6);

-- 4. 创建 forum_posts 表
CREATE TABLE IF NOT EXISTS forum_posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  excerpt VARCHAR(200),
  cover_image VARCHAR(500),
  likes INT DEFAULT 0,
  views INT DEFAULT 0,
  collects INT DEFAULT 0,
  is_pinned TINYINT(1) DEFAULT 0,
  is_essence TINYINT(1) DEFAULT 0,
  status ENUM('published', 'draft', 'deleted') DEFAULT 'published',
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES forum_categories(id) ON DELETE CASCADE,
  INDEX idx_category (category_id),
  INDEX idx_status (status),
  INDEX idx_published (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入示例帖子
INSERT INTO forum_posts (user_id, category_id, title, content, excerpt, likes, views, is_essence, published_at) VALUES
(1, 1, '如何缓解考试焦虑？', '每次考试前都特别紧张，感觉心跳加速，手心出汗，甚至会失眠。大家有什么好的缓解方法吗？我尝试过深呼吸但是效果不太好...', '每次考试前都特别紧张，感觉心跳加速...', 45, 1234, 1, NOW()),
(1, 4, '高效学习的方法分享', '作为一个曾经的学习困难户，这学期终于找到了适合自己的学习方法。不需要熬夜，每天保证7小时睡眠，成绩反而提高了20名。今天分享给大家...', '作为一个曾经的学习困难户，这学期终于找到了适合自己的学习方法...', 89, 876, 0, NOW()),
(1, 5, '睡眠质量差怎么办？', '最近总是失眠，躺在床上翻来覆去睡不着，就算睡着了也很容易醒。每天白天都很困，但是晚上就是睡不着...', '最近总是失眠，躺在床上翻来覆去睡不着...', 56, 1543, 1, NOW());

-- 5. 创建 comments 表
CREATE TABLE IF NOT EXISTS comments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  post_id INT NOT NULL,
  parent_id INT DEFAULT NULL COMMENT '回复的评论ID',
  content TEXT NOT NULL,
  likes INT DEFAULT 0,
  status ENUM('active', 'hidden', 'deleted') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
  FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE SET NULL,
  INDEX idx_post (post_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. 创建 collections 表
CREATE TABLE IF NOT EXISTS collections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('post', 'treehole', 'knowledge') NOT NULL,
  target_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_collection (user_id, type, target_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. 创建 psychological_tests 表结构（如果不存在）
CREATE TABLE IF NOT EXISTS psychological_tests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  name_en VARCHAR(100),
  description TEXT,
  instruction TEXT,
  question_count INT DEFAULT 0,
  duration_minutes INT DEFAULT 10,
  category VARCHAR(50),
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO psychological_tests (code, name, description, question_count, duration_minutes, category) VALUES
('SDS', '抑郁自评量表(SDS)', '评估抑郁状态的经典量表，包含20个问题', 20, 10, 'depression'),
('SAS', '焦虑自评量表(SAS)', '评估焦虑状态的常用量表，包含20个问题', 20, 10, 'anxiety'),
('PHQ9', 'PHQ-9抑郁筛查量表', '国际通用的9题抑郁筛查量表', 9, 5, 'depression'),
('GAD7', 'GAD-7焦虑筛查量表', '广泛性焦虑障碍筛查量表', 7, 5, 'anxiety'),
('SCL90', '症状自评量表SCL-90', '全面的心理健康评估量表，包含90个问题', 90, 30, 'general'),
('EHQ', '情绪智力问卷', '评估情绪智力和情商水平', 16, 8, 'emotional'),
('PSQI', '匹兹堡睡眠质量指数', '评估睡眠质量的国际标准量表', 18, 5, 'sleep'),
('SES', '自尊量表', '评估自我价值和自尊水平', 10, 5, 'self');

-- 8. 插入演示管理员账号（密码: admin123）
INSERT INTO users (username, email, password_hash, nickname, role, status, email_verified) VALUES
('admin', 'admin@xinqing.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyDAj0tVBwfVFe', '管理员', 'admin', 'active', 1),
('testuser', 'test@xinqing.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewKyDAj0tVBwfVFe', '测试用户', 'student', 'active', 1)
ON DUPLICATE KEY UPDATE 
  password_hash = VALUES(password_hash),
  nickname = VALUES(nickname),
  role = VALUES(role);

SELECT '✅ 数据库修复完成!' AS status;
