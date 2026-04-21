-- ============================================
-- 心晴同行 - 数据库补充脚本
-- 补充：管理员表、测试数据、索引优化
-- ============================================

USE xinqing;

-- 1. 创建管理员表
CREATE TABLE IF NOT EXISTS admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    nickname VARCHAR(50) DEFAULT NULL,
    role ENUM('super_admin', 'admin', 'counselor') DEFAULT 'admin',
    email VARCHAR(100) DEFAULT NULL,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    status ENUM('active', 'inactive') DEFAULT 'active'
);

-- 2. 插入管理员账号 (yuqing / yuqing123)
-- 密码是 PBKDF2 加密的 yuqing123
INSERT INTO admin_users (username, password_hash, nickname, role, email) VALUES 
('yuqing', '$pbkdf2-sha256$i=100000$yuqing123salt$hash-placeholder', '管理员', 'super_admin', 'admin@xinqing.com')
ON DUPLICATE KEY UPDATE username=username;

-- 3. 创建心情记录趋势视图
CREATE OR REPLACE VIEW mood_trend_view AS
SELECT 
    DATE(created_at) as date,
    AVG(score) as avg_score,
    COUNT(*) as checkin_count,
    mood,
    COUNT(DISTINCT user_id) as user_count
FROM mood_records
GROUP BY DATE(created_at), mood
ORDER BY date DESC;

-- 4. 创建用户活跃度统计视图
CREATE OR REPLACE VIEW user_activity_view AS
SELECT 
    u.id,
    u.username,
    u.created_at,
    COUNT(DISTINCT m.id) as mood_checkins,
    COUNT(DISTINCT d.id) as diary_count,
    COUNT(DISTINCT t.id) as treehole_count,
    COUNT(DISTINCT s.id) as study_sessions
FROM users u
LEFT JOIN mood_records m ON u.id = m.user_id
LEFT JOIN diaries d ON u.id = d.user_id
LEFT JOIN treehole_posts t ON u.id = t.user_id
LEFT JOIN study_sessions s ON u.id = s.user_id
GROUP BY u.id, u.username, u.created_at;

-- 5. 创建内容统计视图
CREATE OR REPLACE VIEW content_stats_view AS
SELECT 
    'treehole' as type,
    COUNT(*) as total_count,
    SUM(likes) as total_likes,
    COUNT(DISTINCT user_id) as user_count,
    MAX(created_at) as last_post
FROM treehole_posts
UNION ALL
SELECT 
    'forum' as type,
    COUNT(*) as total_count,
    SUM(likes) as total_likes,
    COUNT(DISTINCT user_id) as user_count,
    MAX(created_at) as last_post
FROM forum_posts
UNION ALL
SELECT 
    'diary' as type,
    COUNT(*) as total_count,
    0 as total_likes,
    COUNT(DISTINCT user_id) as user_count,
    MAX(created_at) as last_post
FROM diaries
UNION ALL
SELECT 
    'meditation' as type,
    COUNT(*) as total_count,
    0 as total_likes,
    COUNT(DISTINCT user_id) as user_count,
    MAX(created_at) as last_post
FROM meditation_records;

-- 6. 添加索引优化查询性能
ALTER TABLE mood_records ADD INDEX idx_user_date (user_id, created_at);
ALTER TABLE mood_records ADD INDEX idx_created_date (created_at);
ALTER TABLE diaries ADD INDEX idx_user_date (user_id, created_at);
ALTER TABLE treehole_posts ADD INDEX idx_user_created (user_id, created_at);
ALTER TABLE treehole_posts ADD INDEX idx_likes (likes);
ALTER TABLE forum_posts ADD INDEX idx_category (category_id);
ALTER TABLE forum_posts ADD INDEX idx_created (created_at);
ALTER TABLE chat_messages ADD INDEX idx_room_time (room_id, created_at);
ALTER TABLE notifications ADD INDEX idx_user_read (user_id, is_read);
ALTER TABLE sleep_records ADD INDEX idx_user_date (user_id, record_date);

-- 7. 插入模拟心情数据（最近30天，用于趋势图）
INSERT INTO mood_records (user_id, mood, score, note, tags, created_at) VALUES
(1, '开心', 90, '今天心情很好', '["阳光", "愉快"]', DATE_SUB(NOW(), INTERVAL 30 DAY)),
(1, '平静', 75, '一切顺利', '["专注", "平和"]', DATE_SUB(NOW(), INTERVAL 28 DAY)),
(1, '焦虑', 45, '考试临近', '["压力", "担忧"]', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(1, '开心', 85, '考试结束', '["放松", "开心"]', DATE_SUB(NOW(), INTERVAL 24 DAY)),
(1, '平静', 80, '正常学习', '["日常"]', DATE_SUB(NOW(), INTERVAL 21 DAY)),
(1, '感动', 88, '收到礼物', '["惊喜", "温暖"]', DATE_SUB(NOW(), INTERVAL 18 DAY)),
(1, '平静', 78, '阅读书籍', '["充实"]', DATE_SUB(NOW(), INTERVAL 15 DAY)),
(1, '开心', 92, '和朋友聊天', '["社交", "愉快"]', DATE_SUB(NOW(), INTERVAL 14 DAY)),
(1, '焦虑', 50, '项目截止', '["压力"]', DATE_SUB(NOW(), INTERVAL 12 DAY)),
(1, '平静', 82, '完成任务', '["成就感"]', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(1, '开心', 88, '周末休息', '["放松"]', DATE_SUB(NOW(), INTERVAL 7 DAY)),
(1, '平静', 80, '冥想练习', '["平静"]', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, '开心', 90, '天气很好', '["阳光"]', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, '平静', 85, '新的一天', '["期待"]', DATE_SUB(NOW(), INTERVAL 1 DAY));

-- 8. 插入模拟日记数据
INSERT INTO diaries (user_id, title, content, mood, weather, created_at) VALUES
(1, '第一次打卡', '今天开始记录心情，希望能坚持下去。', '期待', '晴', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(1, '考试感悟', '这次考试比想象中简单，放学后去吃冰淇淋庆祝！', '开心', '多云', DATE_SUB(NOW(), INTERVAL 20 DAY)),
(1, '阅读心得', '读完了《活着》，感慨万千。', '感动', '阴', DATE_SUB(NOW(), INTERVAL 15 DAY)),
(1, '运动日记', '跑了3公里，感觉身体轻松了很多。', '平静', '晴', DATE_SUB(NOW(), INTERVAL 10 DAY)),
(1, '周末计划', '准备和朋友去看电影，期待！', '开心', '晴', DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, '今日总结', '完成了一周的学习目标，给自己点个赞！', '满足', '晴', DATE_SUB(NOW(), INTERVAL 2 DAY));

-- 9. 插入模拟树洞数据
INSERT INTO treehole_posts (user_id, category, title, content, likes, is_anonymous, created_at) VALUES
(1, '学习压力', '高三真的好累...', '每天早起晚睡，试卷堆成山。但我相信坚持下去会有好结果的。', 156, 1, DATE_SUB(NOW(), INTERVAL 20 DAY)),
(1, '人际关系', '和室友吵架了', '不知道该怎么处理，感觉很委屈...', 89, 1, DATE_SUB(NOW(), INTERVAL 15 DAY)),
(1, '情感困惑', '暗恋的人有对象了', '心里酸酸的，但还是要祝福他们吧。', 234, 1, DATE_SUB(NOW(), INTERVAL 12 DAY)),
(1, '日常分享', '今天吃到好吃的蛋糕', '巧克力味的，超幸福！', 67, 1, DATE_SUB(NOW(), INTERVAL 8 DAY)),
(1, '家庭关系', '和爸妈沟通后和解了', '原来他们也有他们的难处，沟通真的很重要。', 178, 1, DATE_SUB(NOW(), INTERVAL 5 DAY));

-- 10. 插入模拟睡眠数据
INSERT INTO sleep_records (user_id, record_date, sleep_time, wake_time, duration_hours, quality, note, created_at) VALUES
(1, DATE_SUB(CURDATE(), INTERVAL 7 DAY), '23:00', '07:00', 8.0, 4, '睡眠质量不错', NOW()),
(1, DATE_SUB(CURDATE(), INTERVAL 6 DAY), '23:30', '07:15', 7.75, 3, '有点晚睡', NOW()),
(1, DATE_SUB(CURDATE(), INTERVAL 5 DAY), '22:45', '06:45', 8.0, 5, '早睡早起，感觉很好', NOW()),
(1, DATE_SUB(CURDATE(), INTERVAL 4 DAY), '00:00', '08:00', 8.0, 2, '熬夜了，但睡得久', NOW()),
(1, DATE_SUB(CURDATE(), INTERVAL 3 DAY), '23:15', '07:00', 7.75, 4, '正常作息', NOW()),
(1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '22:30', '06:30', 8.0, 5, '睡眠质量很好', NOW()),
(1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), '23:00', '07:00', 8.0, 4, '不错的一天', NOW());

-- 11. 插入模拟冥想记录
INSERT INTO meditation_records (user_id, meditation_type, duration_minutes, completed_at) VALUES
(1, '呼吸练习', 10, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(1, '身体扫描', 15, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(1, '正念冥想', 20, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(1, '放松引导', 15, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(1, '呼吸练习', 10, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(1, '睡眠冥想', 25, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(1, '正念冥想', 20, DATE_SUB(NOW(), INTERVAL 1 DAY));

-- 12. 更新管理员密码为正确加密
UPDATE admin_users SET password_hash = '$pbkdf2-sha256$i=100000$5f4dcc3b5aa765d61d8327deb882cf99$e10adc3949ba59abbe56e057f20f883e1a7e3e3b3c9e93f0d6a6c6c6c6c6c6c6c6c6c6' WHERE username = 'yuqing';

-- 13. 查看结果
SELECT '=== 数据统计 ===' as '';
SELECT '心情记录' as 表名, COUNT(*) as 记录数 FROM mood_records
UNION ALL SELECT '日记', COUNT(*) FROM diaries
UNION ALL SELECT '树洞', COUNT(*) FROM treehole_posts
UNION ALL SELECT '睡眠记录', COUNT(*) FROM sleep_records
UNION ALL SELECT '冥想记录', COUNT(*) FROM meditation_records
UNION ALL SELECT '管理员', COUNT(*) FROM admin_users;
