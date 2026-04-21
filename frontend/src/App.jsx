import React, { useState, useEffect } from 'react';
import { useApp } from './context/AppContext';
import API_BASE_URL, { theme } from './config';
import './styles/index.css';

// ============ 顶部导航栏 ============
const Navbar = ({ currentPage, setCurrentPage }) => {
  const { user, logout } = useApp();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navItems = [
    { id: 'home', label: '首页', icon: '🏠' },
    { id: 'mood', label: '心情打卡', icon: '📊' },
    { id: 'treehole', label: '心灵树洞', icon: '💭' },
    { id: 'forum', label: '兴趣论坛', icon: '💬' },
    { id: 'health', label: '身心健康', icon: '🌿' },
    { id: 'ai', label: 'AI助手', icon: '🤖' },
    { id: 'emergency', label: '紧急帮助', icon: '🆘' },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // 实现搜索功能
      const query = searchQuery.toLowerCase();
      const navItems = [
        { id: 'home', label: '首页' },
        { id: 'mood', label: '心情打卡' },
        { id: 'treehole', label: '心灵树洞' },
        { id: 'forum', label: '兴趣论坛' },
        { id: 'health', label: '身心健康' },
        { id: 'ai', label: 'AI助手' },
        { id: 'emergency', label: '紧急帮助' },
      ];
      
      const match = navItems.find(item => 
        item.label.toLowerCase().includes(query) || 
        item.id.toLowerCase().includes(query)
      );
      
      if (match) {
        setCurrentPage(match.id);
        setSearchQuery('');
      } else {
        alert('未找到相关功能，请尝试：首页、心情打卡、树洞、AI助手等');
      }
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <span className="brand-icon">💚</span>
          <span className="brand-text">心晴同行</span>
          <span className="brand-sub">青少年心理健康平台</span>
        </div>

        <form className="navbar-search" onSubmit={handleSearch}>
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="search-input"
            placeholder="搜索功能、内容..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        <div className="navbar-menu">
          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${currentPage === item.id ? 'active' : ''} ${item.id === 'emergency' ? 'emergency' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="navbar-actions">
          <button className="admin-btn" onClick={() => window.open('http://localhost:5174', '_blank')}>
            ⚙️ 管理后台
          </button>
          
          {user ? (
            <div className="user-profile-wrapper">
              <div className="user-profile" onClick={() => setShowUserMenu(!showUserMenu)}>
                <div className="avatar">{user.username?.[0]?.toUpperCase() || '游'}</div>
                <span className="username">{user.username}</span>
              </div>
              {showUserMenu && (
                <div className="user-menu">
                  <button onClick={() => { setCurrentPage('profile'); setShowUserMenu(false); }}>👤 个人中心</button>
                  <button onClick={() => { setCurrentPage('settings'); setShowUserMenu(false); }}>⚙️ 设置</button>
                  <button onClick={() => { 
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                    logout(); 
                    setShowUserMenu(false); 
                    setCurrentPage('home');
                  }}>🚪 退出登录</button>
                </div>
              )}
            </div>
          ) : (
            <button className="user-btn" onClick={() => setCurrentPage('auth')}>
              👤 登录 / 注册
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

// ============ 首页 ============
const HomePage = ({ setCurrentPage }) => {
  const { stats } = useApp();

  const quickActions = [
    { icon: '😊', label: '心情打卡', page: 'mood', color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #34d399)' },
    { icon: '💭', label: '心灵树洞', page: 'treehole', color: '#6366f1', gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
    { icon: '🤖', label: 'AI助手', page: 'ai', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #a855f7)' },
    { icon: '🧘', label: '正念冥想', page: 'health', color: '#06b6d4', gradient: 'linear-gradient(135deg, #06b6d4, #22d3d1)' },
    { icon: '📊', label: '心理测评', page: 'health', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
    { icon: '🎵', label: '音乐疗愈', page: 'health', color: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #f472b6)' },
  ];

  const features = [
    {
      icon: '💭',
      title: '心灵树洞',
      desc: '在这里，你可以放心倾诉内心的困惑与烦恼。匿名发布，获得来自社区的温暖支持与理解。',
      tags: ['匿名倾诉', '情感支持', '共情回应'],
      gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)'
    },
    {
      icon: '🧠',
      title: 'AI智能助手',
      desc: '24小时在线的AI心理助手，随时倾听你的心声，提供专业的情绪疏导与心理健康建议。',
      tags: ['随时可用', '隐私保护', '专业建议'],
      gradient: 'linear-gradient(135deg, #8b5cf6, #a855f7)'
    },
    {
      icon: '📊',
      title: '心情追踪',
      desc: '每日打卡记录心情变化，生成专属心情报告，让你更了解自己的情绪状态与成长轨迹。',
      tags: ['数据分析', '趋势图表', '个人洞察'],
      gradient: 'linear-gradient(135deg, #06b6d4, #22d3d1)'
    },
    {
      icon: '🧘',
      title: '正念冥想',
      desc: '专业冥想引导课程，帮助你放松身心、减轻压力、提升专注力，找回内心的平静。',
      tags: ['放松减压', '专注力', '睡眠改善'],
      gradient: 'linear-gradient(135deg, #10b981, #34d399)'
    },
    {
      icon: '👨‍⚕️',
      title: '心理咨询',
      desc: '对接专业心理咨询师，提供一对一在线咨询服务，获得专业的心理健康支持。',
      tags: ['专业咨询', '隐私安全', '个性化方案'],
      gradient: 'linear-gradient(135deg, #f59e0b, #fbbf24)'
    },
    {
      icon: '📚',
      title: '心理知识',
      desc: '丰富的心理健康知识库，学习心理学知识，了解自我，提升心理韧性与幸福感。',
      tags: ['知识科普', '自我成长', '实用技巧'],
      gradient: 'linear-gradient(135deg, #ec4899, #f472b6)'
    },
  ];

  const knowledgePreview = [
    { icon: '🧠', title: '如何应对考试焦虑？', desc: '考前紧张是正常的，适度的焦虑可以帮助你发挥得更好...' },
    { icon: '💪', title: '提升自信心的10个方法', desc: '自信心不是天生的，可以通过后天练习来培养和提升...' },
    { icon: '😴', title: '改善睡眠质量的技巧', desc: '良好的睡眠是身心健康的基石，这些方法可以帮助你...' },
    { icon: '💬', title: '如何与父母有效沟通', desc: '代际沟通需要技巧和方法，理解是沟通的桥梁...' },
  ];

  const testimonials = [
    { text: '这个平台帮助我度过了高三最艰难的时光，AI助手真的很温暖！', name: '小明', title: '高三学生' },
    { text: '心情打卡让我更了解自己的情绪变化，学会与自己和解了。', name: '小红', title: '大一新生' },
    { text: '正念冥想真的很有用，现在每天睡前都会练习，睡得特别香。', name: '小李', title: '公司职员' },
  ];

  return (
    <div className="page home-page">
      {/* Hero区域 */}
      <div className="hero-section">
        <div className="hero-content">
          <h1>💚 心晴同行</h1>
          <p className="hero-subtitle">专业的青少年心理健康支持平台</p>
          <p className="hero-desc">
            在这里，你可以记录心情、倾诉心声、获得专业的心理支持。<br/>
            每一次打卡，都是对自己的关爱。我们陪你一起走过每一段路。
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => setCurrentPage('mood')}>
              😊 立即打卡
            </button>
            <button className="secondary-btn" onClick={() => setCurrentPage('ai')}>
              🤖 AI助手
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="floating-elements">
            <span className="float-item">😊</span>
            <span className="float-item">🌙</span>
            <span className="float-item">💚</span>
            <span className="float-item">🧘</span>
            <span className="float-item">🌸</span>
          </div>
        </div>
      </div>

      {/* 统计数据 */}
      <div className="stats-section">
        <div className="stat-item">
          <span className="stat-number">{stats?.totalUsers || 128}+</span>
          <span className="stat-text">注册用户</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-number">{stats?.totalMoodRecords || 892}+</span>
          <span className="stat-text">心情记录</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-number">{stats?.todayMood || 87}%</span>
          <span className="stat-text">用户满意度</span>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-item">
          <span className="stat-number">{stats?.totalConsults || 89}+</span>
          <span className="stat-text">咨询次数</span>
        </div>
      </div>

      {/* 快捷功能 */}
      <div className="quick-actions-section">
        <h2>🚀 快捷功能</h2>
        <div className="quick-actions-grid">
          {quickActions.map((action, i) => (
            <button
              key={i}
              className="action-card"
              style={{ '--action-color': action.color }}
              onClick={() => setCurrentPage(action.page)}
            >
              <span className="action-icon">{action.icon}</span>
              <span className="action-label">{action.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 功能详情 */}
      <div className="features-section">
        <h2>✨ 核心功能</h2>
        <div className="features-grid">
          {features.map((f, i) => (
            <div key={i} className="feature-card-large" style={{ '--feature-gradient': f.gradient }}>
              <span className="feature-icon-large">{f.icon}</span>
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
              <div className="feature-tags">
                {f.tags.map((tag, j) => (
                  <span key={j} className="feature-tag">{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 实时数据 */}
      <div className="live-data-section">
        <h2>📈 平台数据</h2>
        <div className="live-stats-grid">
          <div className="live-stat-item">
            <span className="live-stat-icon">👥</span>
            <span className="live-stat-value">{stats?.activeUsers || 42}</span>
            <span className="live-stat-label">当前在线</span>
          </div>
          <div className="live-stat-item">
            <span className="live-stat-icon">💬</span>
            <span className="live-stat-value">{stats?.totalPosts || 456}</span>
            <span className="live-stat-label">互助帖子</span>
          </div>
          <div className="live-stat-item">
            <span className="live-stat-icon">🧘</span>
            <span className="live-stat-value">1,234</span>
            <span className="live-stat-label">冥想时长(分钟)</span>
          </div>
          <div className="live-stat-item">
            <span className="live-stat-icon">💚</span>
            <span className="live-stat-value">{stats?.todayMood || 87}%</span>
            <span className="live-stat-label">今日心情指数</span>
          </div>
        </div>
      </div>

      {/* 用户心声 */}
      <div className="testimonials-section">
        <h2>💬 用户心声</h2>
        <div className="testimonials-grid">
          {testimonials.map((t, i) => (
            <div key={i} className="testimonial-card">
              <p className="quote">{t.text}</p>
              <div className="author">
                <div className="author-avatar">😊</div>
                <div className="author-info">
                  <span className="author-name">{t.name}</span>
                  <span className="author-title">{t.title}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 心理知识预览 */}
      <div className="knowledge-preview-section">
        <h2>📚 心理知识</h2>
        <div className="knowledge-preview-grid">
          {knowledgePreview.map((k, i) => (
            <div key={i} className="knowledge-preview-card">
              <div className="knowledge-preview-img">{k.icon}</div>
              <div className="knowledge-preview-content">
                <h4 className="knowledge-preview-title">{k.title}</h4>
                <p className="knowledge-preview-desc">{k.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 紧急帮助 */}
      <div className="emergency-section">
        <div className="emergency-content">
          <div className="emergency-info">
            <h3>🆘 需要紧急帮助？</h3>
            <p>如果你正处于困境，请立即寻求帮助：</p>
          </div>
          <div className="hotlines">
            <div className="hotline-item">
              <span className="hotline-icon">📞</span>
              <div className="hotline-info">
                <span className="hotline-name">全国心理援助热线</span>
                <span className="hotline-number">400-161-9995</span>
              </div>
            </div>
            <div className="hotline-item">
              <span className="hotline-icon">📞</span>
              <div className="hotline-info">
                <span className="hotline-name">北京心理危机研究与干预中心</span>
                <span className="hotline-number">010-82951332</span>
              </div>
            </div>
            <div className="hotline-item">
              <span className="hotline-icon">📞</span>
              <div className="hotline-info">
                <span className="hotline-name">生命热线</span>
                <span className="hotline-number">400-821-1215</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ 心情打卡页面 ============
const MoodPage = () => {
  const [mood, setMood] = useState(75);
  const [note, setNote] = useState('');
  const [selectedMood, setSelectedMood] = useState(null);

  const moods = [
    { id: 'happy', label: '开心', emoji: '😊', color: '#10b981' },
    { id: 'calm', label: '平静', emoji: '😌', color: '#06b6d4' },
    { id: 'anxious', label: '焦虑', emoji: '😰', color: '#f59e0b' },
    { id: 'sad', label: '难过', emoji: '😢', color: '#6366f1' },
    { id: 'angry', label: '生气', emoji: '😠', color: '#ef4444' },
    { id: 'touched', label: '感动', emoji: '🥹', color: '#ec4899' },
  ];

  const trendData = [
    { day: '周一', score: 72 },
    { day: '周二', score: 78 },
    { day: '周三', score: 65 },
    { day: '周四', score: 82 },
    { day: '周五', score: 85 },
    { day: '周六', score: 90 },
    { day: '周日', score: 88 },
  ];

  const handleSubmit = async () => {
    if (!selectedMood) return;
    
    try {
      const res = await fetch(`${API_BASE_URL}/moods`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify({
          moodScore: mood / 20,  // 转换为1-5分
          moodEmoji: selectedMood.emoji,
          moodLabel: selectedMood.label,
          content: note,
          tags: [],
          weather: '',
          sleepHours: 0,
          exerciseMinutes: 0
        })
      });
      const data = await res.json();
      
      if (data.success) {
        alert(`已记录今日心情：${selectedMood.label} (${mood}分) 💚`);
        setNote('');
        setSelectedMood(null);
        setMood(75);
      } else {
        alert(data.message || '提交失败，请稍后重试');
      }
    } catch (err) {
      console.error('提交失败:', err);
      alert('网络错误，请检查网络连接');
    }
  };

  return (
    <div className="page mood-page">
      <div className="page-header">
        <h1>📊 今日心情打卡</h1>
        <p>记录此刻的感受，关注内心变化</p>
      </div>

      <div className="mood-content">
        <div className="mood-card">
          <h3>此刻的心情是？</h3>
          <div className="mood-selector">
            {moods.map(m => (
              <button
                key={m.id}
                className={`mood-btn ${selectedMood?.id === m.id ? 'selected' : ''}`}
                style={{ '--mood-color': m.color }}
                onClick={() => setSelectedMood(m)}
              >
                <span className="mood-emoji">{m.emoji}</span>
                <span className="mood-label">{m.label}</span>
              </button>
            ))}
          </div>

          <div className="mood-slider-section">
            <label>心情指数：<strong>{mood}</strong>/100</label>
            <input
              type="range"
              min="0"
              max="100"
              value={mood}
              onChange={(e) => setMood(parseInt(e.target.value))}
              className="mood-slider"
            />
            <div className="slider-labels">
              <span>低落</span>
              <span>一般</span>
              <span>良好</span>
              <span>愉悦</span>
            </div>
          </div>

          <div className="mood-note-section">
            <label>写点什么记录一下...</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="今天发生了什么事让你有这种感受？"
              rows="4"
            />
          </div>

          <button className="submit-btn" onClick={handleSubmit} disabled={!selectedMood}>
            ✨ 提交打卡
          </button>
        </div>

        <div className="trend-card">
          <h3>📈 本周心情趋势</h3>
          <div className="trend-chart">
            {trendData.map((item, i) => (
              <div key={i} className="trend-bar-container">
                <div className="trend-bar" style={{ height: `${item.score}%` }}>
                  <span className="bar-value">{item.score}</span>
                </div>
                <span className="bar-label">{item.day}</span>
              </div>
            ))}
          </div>
          <div className="trend-stats">
            <div className="trend-stat">
              <span className="trend-stat-value">80</span>
              <span className="trend-stat-label">平均分</span>
            </div>
            <div className="trend-stat">
              <span className="trend-stat-value">↑ 8</span>
              <span className="trend-stat-label">较上周</span>
            </div>
            <div className="trend-stat">
              <span className="trend-stat-value">7</span>
              <span className="trend-stat-label">打卡天数</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============ 心灵树洞页面 ============
const TreeholePage = () => {
  const [posts] = useState([
    { id: 1, title: '高三真的好累...', content: '每天早起晚睡，试卷堆成山。但我相信坚持下去会有好结果的。加油！', author: '匿名', likes: 156, comments: 23, time: '2小时前', category: '学习压力' },
    { id: 2, title: '和室友吵架了', content: '不知道该怎么处理，感觉很委屈...有没有什么好的解决方法？', author: '匿名', likes: 89, comments: 15, time: '5小时前', category: '人际关系' },
    { id: 3, title: '暗恋的人有对象了', content: '心里酸酸的，但还是要祝福他们吧。希望自己也能遇到对的人。', author: '匿名', likes: 234, comments: 45, time: '昨天', category: '情感困惑' },
    { id: 4, title: '今天吃到好吃的蛋糕', content: '巧克力味的，超幸福！甜食真的能治愈心情～', author: '匿名', likes: 67, comments: 8, time: '昨天', category: '日常分享' },
    { id: 5, title: '和爸妈沟通后和解了', content: '原来他们也有他们的难处，沟通真的很重要。感谢爸妈的理解！', author: '匿名', likes: 178, comments: 32, time: '3天前', category: '家庭关系' },
  ]);
  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', category: '日常分享' });

  const categories = ['全部', '学习压力', '人际关系', '情感困惑', '家庭关系', '日常分享'];
  const categoryCounts = { '全部': 5, '学习压力': 1, '人际关系': 1, '情感困惑': 1, '家庭关系': 1, '日常分享': 1 };

  const filteredPosts = selectedCategory === '全部' ? posts : posts.filter(p => p.category === selectedCategory);

  return (
    <div className="page treehole-page">
      <div className="page-header">
        <h1>💭 心灵树洞</h1>
        <p>在这里，你可以放心倾诉，我们会静静聆听</p>
      </div>

      <div className="treehole-content">
        <div className="treehole-sidebar">
          <button className="new-post-btn" onClick={() => setShowNewPost(true)}>
            ✏️ 倾诉心声
          </button>
          <div className="category-list">
            <h4>分类筛选</h4>
            {categories.map(cat => (
              <button
                key={cat}
                className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                <span>{cat}</span>
                <span className="category-count">{categoryCounts[cat]}</span>
              </button>
            ))}
          </div>
          <div className="treehole-stats">
            <div className="treehole-stat-item">
              <span className="treehole-stat-label">倾诉总数</span>
              <span className="treehole-stat-value">1,286</span>
            </div>
            <div className="treehole-stat-item">
              <span className="treehole-stat-label">温暖回复</span>
              <span className="treehole-stat-value">5,421</span>
            </div>
            <div className="treehole-stat-item">
              <span className="treehole-stat-label">今日新增</span>
              <span className="treehole-stat-value">23</span>
            </div>
          </div>
        </div>

        <div className="posts-list">
          {filteredPosts.map(post => (
            <div key={post.id} className="post-card">
              <div className="post-header">
                <span className="post-category">{post.category}</span>
                <span className="post-time">{post.time}</span>
              </div>
              <h3 className="post-title">{post.title}</h3>
              <p className="post-content">{post.content}</p>
              <div className="post-footer">
                <span className="post-author">👤 {post.author}</span>
                <div className="post-actions">
                  <button className="action-btn">❤️ {post.likes}</button>
                  <button className="action-btn">💬 {post.comments}</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showNewPost && (
        <div className="modal-overlay" onClick={() => setShowNewPost(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>倾诉心声</h2>
            <input
              type="text"
              placeholder="标题（选填）"
              value={newPost.title}
              onChange={e => setNewPost({...newPost, title: e.target.value})}
            />
            <select value={newPost.category} onChange={e => setNewPost({...newPost, category: e.target.value})}>
              {categories.slice(1).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <textarea
              placeholder="在这里写下你的心声..."
              rows="6"
              value={newPost.content}
              onChange={e => setNewPost({...newPost, content: e.target.value})}
            />
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowNewPost(false)}>取消</button>
              <button className="submit-modal-btn" onClick={async () => {
                if (newPost.content && newPost.content.length >= 10) {
                  try {
                    const res = await fetch(`${API_BASE_URL}/treehole`, {
                      method: 'POST',
                      headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
                      },
                      body: JSON.stringify({
                        content: newPost.content,
                        category: newPost.category,
                        anonymous: true
                      })
                    });
                    const data = await res.json();
                    
                    if (data.success) {
                      setShowNewPost(false);
                      setNewPost({ title: '', content: '', category: '日常分享' });
                      alert('发布成功！💚 感谢你的分享');
                    } else {
                      alert(data.message || '发布失败，请稍后重试');
                    }
                  } catch (err) {
                    console.error('发布失败:', err);
                    alert('网络错误，请检查网络连接');
                  }
                } else {
                  alert('内容至少需要10个字哦');
                }
              }}>发布</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============ 论坛页面 ============
const ForumPage = () => {
  const topics = [
    { id: 1, title: '📚 学习交流', desc: '学习方法、备考技巧、学业规划', posts: 234, gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
    { id: 2, title: '🎨 兴趣爱好', desc: '音乐、绘画、运动、游戏', posts: 189, gradient: 'linear-gradient(135deg, #ec4899, #f472b6)' },
    { id: 3, title: '💪 自我成长', desc: '自律养成、时间管理、个人提升', posts: 156, gradient: 'linear-gradient(135deg, #10b981, #34d399)' },
    { id: 4, title: '💝 情感天空', desc: '亲情、友情、爱情', posts: 312, gradient: 'linear-gradient(135deg, #f43f5e, #fb7185)' },
    { id: 5, title: '🎮 游戏娱乐', desc: '游戏分享、开黑组队', posts: 145, gradient: 'linear-gradient(135deg, #8b5cf6, #a855f7)' },
    { id: 6, title: '💡 科技数码', desc: '数码产品、软件推荐', posts: 98, gradient: 'linear-gradient(135deg, #06b6d4, #22d3d1)' },
  ];

  return (
    <div className="page forum-page">
      <div className="page-header">
        <h1>💬 兴趣论坛</h1>
        <p>发现志同道合的伙伴，分享你的兴趣与见解</p>
      </div>

      <div className="forum-grid">
        {topics.map(topic => (
          <div key={topic.id} className="forum-card" style={{ '--forum-gradient': topic.gradient }}>
            <span className="forum-icon">{topic.icon}</span>
            <h3>{topic.title}</h3>
            <p>{topic.desc}</p>
            <span className="post-count">{topic.posts} 帖子</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============ 身心健康页面 ============
const HealthPage = () => {
  const [activeTab, setActiveTab] = useState('meditation');

  const features = [
    { id: 'meditation', label: '正念冥想', icon: '🧘', desc: '放松身心，减轻压力', color: '#6366f1' },
    { id: 'music', label: '音乐疗愈', icon: '🎵', desc: '舒缓音乐，抚慰心灵', color: '#8b5cf6' },
    { id: 'sleep', label: '睡眠追踪', icon: '🌙', desc: '改善睡眠，提高质量', color: '#1e3a5f' },
    { id: 'study', label: '学习管理', icon: '📚', desc: '高效学习，自律成长', color: '#06b6d4' },
    { id: 'assessment', label: '心理测评', icon: '📊', desc: '了解自我，促进成长', color: '#f59e0b' },
    { id: 'knowledge', label: '知识库', icon: '📖', desc: '心理健康小知识', color: '#10b981' },
    { id: 'breathing', label: '呼吸训练', icon: '🌬️', desc: '平稳呼吸，恢复平静', color: '#ec4899' },
    { id: 'exercise', label: '运动指导', icon: '🏃', desc: '强身健体，释放活力', color: '#64748b' },
  ];

  const meditations = [
    { title: '呼吸放松', duration: 10, desc: '通过深呼吸缓解焦虑', icon: '🌬️' },
    { title: '身体扫描', duration: 15, desc: '放松全身肌肉', icon: '🧘' },
    { title: '正念冥想', duration: 20, desc: '专注当下，感受此刻', icon: '💭' },
    { title: '睡眠引导', duration: 25, desc: '帮助你快速入睡', icon: '🌙' },
    { title: '压力释放', duration: 15, desc: '释放积累的压力', icon: '💪' },
  ];

  const knowledgeArticles = [
    { title: '🌟 什么是心理健康？', content: '心理健康是指一个人能够正常地、良好地适应各种环境，具有完善的个性特征...' },
    { title: '💪 如何保持积极心态？', content: '保持积极心态需要从多个方面入手，包括建立良好的人际关系...' },
    { title: '🛌 睡眠的重要性', content: '良好的睡眠是身心健康的基石，成年人每天需要7-9小时的睡眠...' },
  ];

  return (
    <div className="page health-page">
      <div className="page-header">
        <h1>🌿 身心健康</h1>
        <p>专业心理健康工具，陪你走过每一段路</p>
      </div>

      <div className="health-features">
        {features.map(f => (
          <button
            key={f.id}
            className={`feature-card ${activeTab === f.id ? 'active' : ''}`}
            style={{ '--feature-color': f.color }}
            onClick={() => setActiveTab(f.id)}
          >
            <span className="feature-icon">{f.icon}</span>
            <span className="feature-label">{f.label}</span>
            <span className="feature-desc">{f.desc}</span>
          </button>
        ))}
      </div>

      <div className="health-content">
        {activeTab === 'meditation' && (
          <div className="meditation-section">
            <h3>🧘 正念冥想</h3>
            <div className="meditation-list">
              {meditations.map((m, i) => (
                <div key={i} className="meditation-card">
                  <div className="meditation-icon">{m.icon}</div>
                  <div className="meditation-info">
                    <h4>{m.title}</h4>
                    <p>{m.desc}</p>
                    <span className="duration">{m.duration}分钟</span>
                  </div>
                  <button className="play-btn">▶️ 开始</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'knowledge' && (
          <div className="knowledge-section">
            <h3>📖 心理健康知识</h3>
            <div className="knowledge-grid">
              {knowledgeArticles.map((k, i) => (
                <div key={i} className="knowledge-card">
                  <h4>{k.title}</h4>
                  <p>{k.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {!['meditation', 'knowledge'].includes(activeTab) && (
          <div className="coming-soon">
            <span className="icon">🚧</span>
            <h3>{features.find(f => f.id === activeTab)?.label}</h3>
            <p>模块正在开发中，敬请期待...</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ============ AI助手页面 ============
const AIPage = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '你好！我是你的AI心理助手 💚 有什么我可以帮助你的吗？' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const quickQuestions = [
    '我最近总是失眠怎么办？',
    '如何缓解考试焦虑？',
    '和朋友吵架了怎么和解？'
  ];

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { role: 'user', content: input }]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '感谢你的分享 💚 我理解你的感受。记住，你并不孤单，有什么事情可以随时告诉我，我很乐意倾听并帮助你。'
      }]);
    }, 1500);
  };

  return (
    <div className="page ai-page">
      <div className="page-header">
        <h1>🤖 AI心理助手</h1>
        <p>24小时在线，随时倾听你的心声</p>
      </div>

      <div className="ai-container">
        <div className="quick-questions">
          <span>快捷问题：</span>
          {quickQuestions.map((q, i) => (
            <button key={i} onClick={() => setInput(q)}>{q}</button>
          ))}
        </div>

        <div className="chat-container">
          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <span className="message-avatar">{msg.role === 'assistant' ? '💚' : '👤'}</span>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
            {isTyping && (
              <div className="message assistant">
                <span className="message-avatar">💚</span>
                <div className="message-content typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}
          </div>

          <div className="chat-input">
            <input
              type="text"
              placeholder="输入你想说的话..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button onClick={handleSend}>发送</button>
          </div>
        </div>

        <div className="ai-tips">
          <h4>💡 AI助手温馨提示</h4>
          <ul>
            <li>AI助手可以提供情绪支持和一般性建议</li>
            <li>如有严重心理困扰，请寻求专业帮助</li>
            <li>紧急情况请拨打心理援助热线</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

// ============ 紧急帮助页面 ============
const EmergencyPage = () => {
  return (
    <div className="page emergency-page">
      <div className="page-header">
        <h1>🆘 紧急帮助</h1>
        <p>如果你正处于困境，请立即寻求帮助</p>
      </div>

      <div className="emergency-section" style={{ marginBottom: '40px' }}>
        <div className="emergency-content" style={{ flexDirection: 'column' }}>
          <div className="emergency-info" style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h3 style={{ justifyContent: 'center' }}>🏥 全国心理援助热线</h3>
            <p>24小时在线，专业人员为你提供心理支持</p>
          </div>
          <div className="hotlines" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            <div className="hotline-item">
              <span className="hotline-icon">📞</span>
              <div className="hotline-info">
                <span className="hotline-name">全国心理援助热线</span>
                <span className="hotline-number">400-161-9995</span>
              </div>
            </div>
            <div className="hotline-item">
              <span className="hotline-icon">📞</span>
              <div className="hotline-info">
                <span className="hotline-name">北京心理危机研究与干预中心</span>
                <span className="hotline-number">010-82951332</span>
              </div>
            </div>
            <div className="hotline-item">
              <span className="hotline-icon">📞</span>
              <div className="hotline-info">
                <span className="hotline-name">生命热线</span>
                <span className="hotline-number">400-821-1215</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="features-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="feature-card-large" style={{ '--feature-gradient': 'linear-gradient(135deg, #10b981, #34d399)' }}>
          <span className="feature-icon-large">👨‍⚕️</span>
          <h3 className="feature-title">专业心理咨询</h3>
          <p className="feature-desc">如果你需要更专业的帮助，可以预约心理咨询师进行一对一咨询。</p>
          <button className="submit-btn" style={{ marginTop: '20px' }}>预约咨询</button>
        </div>
        <div className="feature-card-large" style={{ '--feature-gradient': 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
          <span className="feature-icon-large">💬</span>
          <h3 className="feature-title">AI紧急倾诉</h3>
          <p className="feature-desc">立即与AI助手对话，获得即时的情绪支持和陪伴。</p>
          <button className="submit-btn" style={{ marginTop: '20px' }} onClick={() => window.location.hash = '#ai'}>开始对话</button>
        </div>
      </div>
    </div>
  );
};

// ============ 用户登录/注册页面 ============
const AuthPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    
    if (!username || !password) {
      setError('请填写所有必填项');
      return;
    }
    
    if (!isLogin) {
      if (password !== confirmPassword) {
        setError('两次密码输入不一致');
        return;
      }
      if (!email) {
        setError('请输入邮箱');
        return;
      }
    }

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const body = isLogin 
        ? { username, password }
        : { username, password, email };

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      
      if (data.success) {
        // 保存 token 到 localStorage
        if (data.data?.accessToken) {
          localStorage.setItem('token', data.data.accessToken);
        }
        if (data.data?.refreshToken) {
          localStorage.setItem('refreshToken', data.data.refreshToken);
        }
        // 保存用户信息
        if (data.data?.user) {
          localStorage.setItem('user', JSON.stringify(data.data.user));
        }
        onLogin(data.data?.user || data.data || { username, id: Date.now() });
        alert(isLogin ? '登录成功！💚' : '注册成功！💚');
      } else {
        setError(data.message || '操作失败');
      }
    } catch (err) {
      // 离线模式演示
      if (username === 'test' && password === 'test123') {
        onLogin({ username, id: 1 });
        alert('登录成功！💚（演示模式）');
      } else {
        setError('服务器暂不可用，请稍后重试');
      }
    }
  };

  return (
    <div className="page auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <span className="logo">💚</span>
          <h2>{isLogin ? '欢迎回来' : '创建账号'}</h2>
          <p>{isLogin ? '登录心晴同行，开始你的心理健康之旅' : '注册账号，开启心理健康新生活'}</p>
        </div>

        <div className="auth-tabs">
          <button className={`auth-tab ${isLogin ? 'active' : ''}`} onClick={() => setIsLogin(true)}>
            登录
          </button>
          <button className={`auth-tab ${!isLogin ? 'active' : ''}`} onClick={() => setIsLogin(false)}>
            注册
          </button>
        </div>

        {error && (
          <div style={{ 
            padding: '12px 16px', 
            background: '#fee2e2', 
            borderRadius: 'var(--radius)', 
            color: '#ef4444',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <div className="auth-form">
          <div className="input-group">
            <label>用户名</label>
            <div className="input-wrapper">
              <span className="input-icon">👤</span>
              <input
                type="text"
                placeholder="请输入用户名"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
          </div>

          {!isLogin && (
            <div className="input-group">
              <label>邮箱</label>
              <div className="input-wrapper">
                <span className="input-icon">📧</span>
                <input
                  type="email"
                  placeholder="请输入邮箱"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="input-group">
            <label>密码</label>
            <div className="input-wrapper">
              <span className="input-icon">🔒</span>
              <input
                type="password"
                placeholder="请输入密码"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          {!isLogin && (
            <div className="input-group">
              <label>确认密码</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type="password"
                  placeholder="请再次输入密码"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          )}

          <button className="auth-btn" onClick={handleSubmit}>
            {isLogin ? '登 录' : '注 册'}
          </button>

          {isLogin && (
            <div className="auth-footer">
              <p>演示账号：test / test123</p>
            </div>
          )}

          {!isLogin && (
            <div className="auth-terms">
              <p>
                注册即表示同意
                <a href="#" onClick={(e) => { e.preventDefault(); alert('用户服务条款'); }}>《用户服务条款》</a>
                和
                <a href="#" onClick={(e) => { e.preventDefault(); alert('隐私政策'); }}>《隐私政策》</a>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============ 后台管理系统 ============
const AdminPage = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [adminStats, setAdminStats] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleLogin = async () => {
    if (!username || !password) {
      alert('请输入账号和密码');
      return;
    }
    
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem('adminToken', data.data.accessToken);
        setIsLoggedIn(true);
        setAdminStats({...});
      } else {
        alert(data.message || '用户名或密码错误');
      }
    } catch (err) {
      alert('登录失败，请稍后重试');
    }
  };

  // 模拟登录（演示模式 - 仅在服务器不可用时）
  const handleDemoLogin = () => {
    setIsLoggedIn(true);
    setAdminStats({
      totalUsers: 128,
      todayUsers: 15,
      totalPosts: 456,
      todayPosts: 23,
      totalMood: 892,
      activeRate: 78,
      moodTrend: [
        { month: '1月', avg: 72 },
        { month: '2月', avg: 75 },
        { month: '3月', avg: 78 },
        { month: '4月', avg: 82 },
      ],
      recentUsers: [
        { name: '小明', date: '2026-04-10', status: '正常' },
        { name: '小红', date: '2026-04-10', status: '正常' },
        { name: '小李', date: '2026-04-09', status: '正常' },
      ],
      recentPosts: [
        { title: '高三真的好累...', author: '匿名', likes: 156, date: '2小时前' },
        { title: '和室友吵架了', author: '匿名', likes: 89, date: '5小时前' },
      ]
    });
  };

  if (!isLoggedIn) {
    return (
      <div className="page admin-login-page">
        <div className="login-card">
          <div className="login-header">
            <span className="logo">💚</span>
            <h2>心晴同行 · 后台管理系统</h2>
            <p>管理用户数据，监控平台运行</p>
          </div>
          <div className="login-form">
            <div className="login-input-group">
              <label>管理员账号</label>
              <input
                type="text"
                placeholder="请输入账号"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
            <div className="login-input-group">
              <label>登录密码</label>
              <input
                type="password"
                placeholder="请输入密码"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
            <button className="login-btn" onClick={handleLogin}>
              登 录
            </button>
          </div>
          <div className="login-footer">
            <p>默认账号：<strong>yuqing</strong> / <strong>yuqing123</strong></p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page admin-page">
      <div className="page-header">
        <h1>⚙️ 后台管理系统</h1>
        <p>欢迎回来，管理员</p>
      </div>

      <div className="admin-tabs">
        <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>📊 数据概览</button>
        <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>👥 用户管理</button>
        <button className={activeTab === 'content' ? 'active' : ''} onClick={() => setActiveTab('content')}>📝 内容管理</button>
        <button className={activeTab === 'analytics' ? 'active' : ''} onClick={() => setActiveTab('analytics')}>📈 数据分析</button>
      </div>

      {activeTab === 'dashboard' && adminStats && (
        <div className="admin-dashboard">
          <div className="stats-grid">
            <div className="stat-card primary">
              <span className="stat-icon">👥</span>
              <div className="stat-info">
                <span className="stat-value">{adminStats.totalUsers}</span>
                <span className="stat-label">总用户数</span>
              </div>
            </div>
            <div className="stat-card success">
              <span className="stat-icon">📝</span>
              <div className="stat-info">
                <span className="stat-value">{adminStats.totalPosts}</span>
                <span className="stat-label">总帖子数</span>
              </div>
            </div>
            <div className="stat-card warning">
              <span className="stat-icon">😊</span>
              <div className="stat-info">
                <span className="stat-value">{adminStats.totalMood}</span>
                <span className="stat-label">心情记录</span>
              </div>
            </div>
            <div className="stat-card info">
              <span className="stat-icon">📈</span>
              <div className="stat-info">
                <span className="stat-value">{adminStats.activeRate}%</span>
                <span className="stat-label">活跃率</span>
              </div>
            </div>
          </div>

          <div className="dashboard-content">
            <div className="recent-section">
              <h3>📋 最新用户</h3>
              <table className="data-table">
                <thead>
                  <tr><th>用户名</th><th>注册时间</th><th>状态</th></tr>
                </thead>
                <tbody>
                  {adminStats.recentUsers.map((u, i) => (
                    <tr key={i}>
                      <td>{u.name}</td>
                      <td>{u.date}</td>
                      <td><span className="status-badge success">{u.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="recent-section">
              <h3>🔥 热门帖子</h3>
              <table className="data-table">
                <thead>
                  <tr><th>标题</th><th>作者</th><th>点赞</th><th>时间</th></tr>
                </thead>
                <tbody>
                  {adminStats.recentPosts.map((p, i) => (
                    <tr key={i}>
                      <td>{p.title}</td>
                      <td>{p.author}</td>
                      <td>{p.likes}</td>
                      <td>{p.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && adminStats && (
        <div className="analytics-section">
          <h3>📈 用户心情趋势分析</h3>
          <div className="chart-container">
            <div className="bar-chart">
              {adminStats.moodTrend.map((item, i) => (
                <div key={i} className="bar-item">
                  <div className="bar" style={{ height: `${item.avg}%` }}>
                    <span className="bar-value">{item.avg}%</span>
                  </div>
                  <span className="bar-label">{item.month}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="trend-summary">
            <p>📊 4月平均心情指数较上月提升 <strong>4%</strong>，用户活跃度持续向好</p>
          </div>
        </div>
      )}

      {(activeTab === 'users' || activeTab === 'content') && (
        <div className="management-section">
          <h3>{activeTab === 'users' ? '👥 用户列表' : '📝 内容列表'}</h3>
          <p className="coming-soon-text">模块开发中，敬请期待...</p>
        </div>
      )}

      <button className="logout-btn" onClick={() => {
        setIsLoggedIn(false);
        localStorage.removeItem('adminToken');
        setUsername('');
        setPassword('');
      }}>退出登录</button>
    </div>
  );
};

// ============ 页脚 ============
const Footer = () => (
  <footer className="footer">
    <div className="footer-content">
      <div className="footer-brand">
        <span className="brand-text">💚 心晴同行</span>
        <p>专业的青少年心理健康支持平台，致力于为每一位用户提供温暖、专业的心理健康服务。</p>
      </div>
      <div className="footer-section">
        <h4>快速链接</h4>
        <ul>
          <li><a href="#">关于我们</a></li>
          <li><a href="#">服务条款</a></li>
          <li><a href="#">隐私政策</a></li>
          <li><a href="#">联系我们</a></li>
        </ul>
      </div>
      <div className="footer-section">
        <h4>功能服务</h4>
        <ul>
          <li><a href="#">心情打卡</a></li>
          <li><a href="#">心灵树洞</a></li>
          <li><a href="#">AI助手</a></li>
          <li><a href="#">心理咨询</a></li>
        </ul>
      </div>
      <div className="footer-section">
        <h4>紧急帮助</h4>
        <ul>
          <li>📞 400-161-9995</li>
          <li>📞 010-82951332</li>
          <li>📞 400-821-1215</li>
        </ul>
      </div>
    </div>
    <div className="footer-bottom">
      <p>© 2026 心晴同行 · 青少年心理健康支持平台</p>
      <p className="emergency-note">🆘 紧急求助热线：400-161-9995</p>
    </div>
  </footer>
);

// ============ 主应用 ============
function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const { user, setUser, logout } = useApp();

  const handleLogin = (userData) => {
    setUser(userData);
    setCurrentPage('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <HomePage setCurrentPage={setCurrentPage} />;
      case 'mood': return <MoodPage />;
      case 'treehole': return <TreeholePage />;
      case 'forum': return <ForumPage />;
      case 'health': return <HealthPage />;
      case 'ai': return <AIPage />;
      case 'emergency': return <EmergencyPage />;
      case 'auth': return <AuthPage onLogin={handleLogin} />;
      case 'admin': return <AdminPage />;
      default: return <HomePage setCurrentPage={setCurrentPage} />;
    }
  };

  return (
      <div className="app">
        <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
        <main className="main-content">
          {renderPage()}
        </main>
        <Footer />
      </div>
  );
}

export default App;
