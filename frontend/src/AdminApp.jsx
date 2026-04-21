import React, { useState } from 'react';
import './styles/index.css';

// 管理后台独立应用
function AdminApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [adminStats, setAdminStats] = useState(null);

  const handleLogin = () => {
    if (username === 'yuqing' && password === 'yuqing123') {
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
          { name: '小张', date: '2026-04-09', status: '正常' },
          { name: '小王', date: '2026-04-08', status: '正常' },
        ],
        recentPosts: [
          { title: '高三真的好累...', author: '匿名', likes: 156, comments: 23, date: '2小时前' },
          { title: '和室友吵架了', author: '匿名', likes: 89, comments: 15, date: '5小时前' },
          { title: '暗恋的人有对象了', author: '匿名', likes: 234, comments: 45, date: '昨天' },
        ],
        categoryStats: [
          { name: '学习压力', count: 156 },
          { name: '人际关系', count: 98 },
          { name: '情感困惑', count: 134 },
          { name: '家庭关系', count: 67 },
          { name: '日常分享', count: 201 },
        ]
      });
    } else {
      alert('用户名或密码错误');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="app">
        <div className="main-content">
          <div className="admin-login-page">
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
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <nav className="navbar" style={{ background: 'linear-gradient(135deg, #1e293b, #334155)' }}>
        <div className="navbar-container">
          <div className="navbar-brand">
            <span className="brand-icon">💚</span>
            <span className="brand-text" style={{ color: 'white' }}>心晴同行</span>
            <span className="brand-sub" style={{ color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.3)' }}>管理后台</span>
          </div>
          <div className="navbar-actions">
            <a href="http://localhost:5173" target="_blank" style={{ color: 'white', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🌐 访问前台
            </a>
            <button className="logout-btn" onClick={() => { setIsLoggedIn(false); setUsername(''); setPassword(''); }}>
              退出登录
            </button>
          </div>
        </div>
      </nav>

      <main className="main-content">
        <div className="page admin-page">
          <div className="page-header">
            <h1>⚙️ 后台管理系统</h1>
            <p>欢迎回来，管理员 · {new Date().toLocaleDateString('zh-CN')}</p>
          </div>

          <div className="admin-tabs">
            <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>📊 数据概览</button>
            <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>👥 用户管理</button>
            <button className={activeTab === 'content' ? 'active' : ''} onClick={() => setActiveTab('content')}>📝 内容管理</button>
            <button className={activeTab === 'analytics' ? 'active' : ''} onClick={() => setActiveTab('analytics')}>📈 数据分析</button>
            <button className={activeTab === 'settings' ? 'active' : ''} onClick={() => setActiveTab('settings')}>⚙️ 系统设置</button>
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
                      <tr><th>用户名</th><th>注册时间</th><th>状态</th><th>操作</th></tr>
                    </thead>
                    <tbody>
                      {adminStats.recentUsers.map((u, i) => (
                        <tr key={i}>
                          <td>{u.name}</td>
                          <td>{u.date}</td>
                          <td><span className="status-badge success">{u.status}</span></td>
                          <td><button style={{ padding: '4px 10px', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}>查看</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="recent-section">
                  <h3>🔥 热门帖子</h3>
                  <table className="data-table">
                    <thead>
                      <tr><th>标题</th><th>作者</th><th>点赞</th><th>评论</th><th>时间</th></tr>
                    </thead>
                    <tbody>
                      {adminStats.recentPosts.map((p, i) => (
                        <tr key={i}>
                          <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.title}</td>
                          <td>{p.author}</td>
                          <td>{p.likes}</td>
                          <td>{p.comments}</td>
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
              <h3>📈 数据分析</h3>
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

              <div className="dashboard-content" style={{ marginTop: '30px' }}>
                <div className="recent-section">
                  <h3>📊 树洞分类统计</h3>
                  <table className="data-table">
                    <thead>
                      <tr><th>分类</th><th>帖子数</th><th>占比</th></tr>
                    </thead>
                    <tbody>
                      {adminStats.categoryStats.map((c, i) => (
                        <tr key={i}>
                          <td>{c.name}</td>
                          <td>{c.count}</td>
                          <td>{Math.round(c.count / 656 * 100)}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="recent-section">
                  <h3>📱 今日数据</h3>
                  <div style={{ padding: '20px', textAlign: 'center' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
                      <div style={{ background: '#f0fdf4', padding: '20px', borderRadius: '12px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{adminStats.todayUsers}</div>
                        <div style={{ color: '#64748b' }}>今日新用户</div>
                      </div>
                      <div style={{ background: '#eff6ff', padding: '20px', borderRadius: '12px' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{adminStats.todayPosts}</div>
                        <div style={{ color: '#64748b' }}>今日新帖</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="management-section">
              <h3>👥 用户管理</h3>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                <input type="text" placeholder="搜索用户名..." style={{ flex: 1, padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: '8px' }} />
                <select style={{ padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: '8px' }}>
                  <option>全部状态</option>
                  <option>正常</option>
                  <option>禁用</option>
                </select>
                <button style={{ padding: '10px 20px', background: '#1e293b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>搜索</button>
              </div>
              <table className="data-table">
                <thead>
                  <tr><th>ID</th><th>用户名</th><th>邮箱</th><th>注册时间</th><th>状态</th><th>操作</th></tr>
                </thead>
                <tbody>
                  <tr><td>1</td><td>admin</td><td>admin@example.com</td><td>2026-01-01</td><td><span className="status-badge success">正常</span></td><td><button style={{ padding: '4px 10px', background: '#e2e8f0', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>编辑</button></td></tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'content' && (
            <div className="management-section">
              <h3>📝 内容管理</h3>
              <p className="coming-soon-text">内容审核功能开发中...</p>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="management-section">
              <h3>⚙️ 系统设置</h3>
              <div style={{ display: 'grid', gap: '20px' }}>
                <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                  <h4 style={{ marginBottom: '16px' }}>基本设置</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" defaultChecked /> 开启用户注册
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" defaultChecked /> 开启AI助手
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input type="checkbox" defaultChecked /> 开启匿名发帖
                    </label>
                  </div>
                </div>
                <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                  <h4 style={{ marginBottom: '16px' }}>敏感词过滤</h4>
                  <textarea rows="4" placeholder="每行一个敏感词..." style={{ width: '100%', padding: '12px', border: '2px solid #e2e8f0', borderRadius: '8px' }}></textarea>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-bottom" style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <p>© 2026 心晴同行 · 后台管理系统</p>
          <p style={{ color: '#64748b' }}>v1.0.0</p>
        </div>
      </footer>
    </div>
  );
}

export default AdminApp;
