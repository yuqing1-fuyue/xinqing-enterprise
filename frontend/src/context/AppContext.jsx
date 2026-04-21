import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const API_BASE = 'http://localhost:3000/api/v1'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, setState] = useState({
    // 用户状态
    user: null,
    token: localStorage.getItem('token'),
    theme: localStorage.getItem('theme') || 'dark',
    isLoggedIn: !!localStorage.getItem('token'),
    
    // 页面状态
    currentPage: 'home',
    sidebarOpen: true,
    
    // 心情相关
    moods: [
      { emoji: '😄', label: '很开心', score: 100, color: '#4ade80' },
      { emoji: '😊', label: '开心', score: 80, color: '#86efac' },
      { emoji: '😐', label: '一般', score: 60, color: '#fbbf24' },
      { emoji: '😔', label: '有点低落', score: 40, color: '#fb923c' },
      { emoji: '😢', label: '很难过', score: 20, color: '#f87171' },
    ],
    selectedMood: null,
    moodRecords: [],
    moodTrend: [],
    
    // 树洞
    treeHoles: [],
    
    // 论坛
    forums: [],
    forumCategories: [],
    
    // 聊天室
    chatRooms: [
      { id: 1, name: '心理互助群', members: 256, messages: 1234, type: 'support', icon: '💚' },
      { id: 2, name: '学习交流区', members: 189, messages: 876, type: 'study', icon: '📚' },
      { id: 3, name: '情感驿站', members: 324, messages: 2341, type: 'emotion', icon: '💕' },
      { id: 4, name: '音乐疗愈', members: 145, messages: 543, type: 'music', icon: '🎵' },
      { id: 5, name: '睡眠互助', members: 198, messages: 654, type: 'sleep', icon: '🌙' },
    ],
    
    // 咨询师
    counselors: [],
    
    // 测评
    assessments: [
      { code: 'SDS', name: '抑郁自评量表', description: '评估近期抑郁状态', duration: 10, questions: 20, icon: '📝' },
      { code: 'SAS', name: '焦虑自评量表', description: '评估焦虑程度', duration: 10, questions: 20, icon: '😰' },
      { code: 'PHQ9', name: 'PHQ-9抑郁筛查', description: '国际通用抑郁筛查', duration: 5, questions: 9, icon: '🔍' },
      { code: 'GAD7', name: 'GAD-7焦虑筛查', description: '广泛性焦虑筛查', duration: 5, questions: 7, icon: '🎯' },
      { code: 'SCL90', name: '心理健康测评', description: '全面心理健康评估', duration: 30, questions: 90, icon: '📊' },
    ],
    
    // 冥想
    meditations: [
      { id: 1, title: '呼吸放松', duration: 5, icon: '🌬️', description: '调整呼吸节奏，缓解紧张' },
      { id: 2, title: '身体扫描', duration: 10, icon: '🔍', description: '从头到脚释放身体紧张' },
      { id: 3, title: '正念冥想', duration: 8, icon: '🧘', description: '专注当下，感受此刻' },
      { id: 4, title: '睡前放松', duration: 15, icon: '😴', description: '引导入睡，改善睡眠' },
      { id: 5, title: '情绪释放', duration: 12, icon: '💫', description: '释放负面情绪，找回平静' },
      { id: 6, title: '自我接纳', duration: 10, icon: '🤗', description: '学会接纳自己，建立自信' },
    ],
    
    // 音乐
    musicList: [],
    currentMusic: null,
    isPlaying: false,
    
    // 睡眠
    sleepRecords: [],
    sleepStats: { avgDuration: 0, avgQuality: 0, totalRecords: 0 },
    
    // 学习
    studySessions: [],
    pomodoroActive: false,
    pomodoroTime: 25 * 60,
    pomodoroCount: 0,
    
    // 紧急热线
    hotlines: [
      { name: '全国心理援助热线', phone: '400-161-9995', time: '24小时', color: '#ef4444' },
      { name: '北京心理危机干预中心', phone: '010-82951332', time: '24小时', color: '#f97316' },
      { name: '生命热线', phone: '400-821-1215', time: '24小时', color: '#8b5cf6' },
      { name: '青少年服务热线', phone: '12355', time: '24小时', color: '#06b6d4' },
    ],
    
    // 知识库
    knowledgeArticles: [
      { id: 1, title: '如何应对考试焦虑', category: '考试', views: 2345, icon: '📖' },
      { id: 2, title: '改善睡眠质量的10个技巧', category: '睡眠', views: 1890, icon: '😴' },
      { id: 3, title: '正念冥想入门指南', category: '冥想', views: 1567, icon: '🧘' },
      { id: 4, title: '建立健康的人际关系', category: '人际', views: 1234, icon: '👥' },
    ],
    
    // 通知
    notifications: [],
    unreadCount: 0,
    
    // 统计数据
    stats: {
      totalUsers: 0,
      todayMoodCheckins: 0,
      totalTreeholes: 0,
      totalCounselors: 0,
    },
    
    // 模态框
    showLoginModal: false,
    showPostModal: false,
    showMusicPlayer: false,
    showPomodoro: false,
    
    // 加载状态
    loading: false,
    error: null,
    
    // 辅助功能
    accessibility: {
      fontSize: localStorage.getItem('fontSize') || 'medium',
      highContrast: localStorage.getItem('highContrast') === 'true',
      reduceMotion: localStorage.getItem('reduceMotion') === 'true',
      screenReader: false,
    },
  })

  // API 请求方法
  const api = useCallback(async (endpoint, options = {}) => {
    const token = localStorage.getItem('token')
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    }
    
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      })
      const data = await response.json()
      return data
    } catch (error) {
      console.error('API Error:', error)
      return { success: false, error: error.message }
    }
  }, [])

  // 更新状态
  const update = useCallback((updates) => {
    setState(prev => ({ ...prev, ...updates }))
  }, [])

  // 加载数据
  const loadData = useCallback(async () => {
    update({ loading: true })
    
    // 并行加载多个数据源
    const [moodRes, treeholeRes, forumRes, statsRes] = await Promise.all([
      api('/mood'),
      api('/treehole'),
      api('/forums'),
      api('/stats'),
    ])
    
    if (moodRes.success) update({ moodRecords: moodRes.data || [] })
    if (treeholeRes.success) update({ treeHoles: treeholeRes.data || [] })
    if (forumRes.success) update({ forums: forumRes.data || [], forumCategories: forumRes.categories || [] })
    if (statsRes.success) update({ stats: statsRes.data || state.stats })
    
    update({ loading: false })
  }, [api, update, state.stats])

  // 登录
  const login = useCallback(async (username, password) => {
    const result = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
    
    if (result.success) {
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data.user))
      update({
        user: result.data.user,
        token: result.data.token,
        isLoggedIn: true,
        showLoginModal: false,
      })
    }
    
    return result
  }, [api, update])

  // 注册
  const register = useCallback(async (userData) => {
    const result = await api('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
    
    if (result.success) {
      localStorage.setItem('token', result.data.token)
      localStorage.setItem('user', JSON.stringify(result.data.user))
      update({
        user: result.data.user,
        token: result.data.token,
        isLoggedIn: true,
        showLoginModal: false,
      })
    }
    
    return result
  }, [api, update])

  // 登出
  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    update({
      user: null,
      token: null,
      isLoggedIn: false,
    })
  }, [update])

  // 心情打卡
  const checkinMood = useCallback(async (mood, score, note) => {
    const result = await api('/mood', {
      method: 'POST',
      body: JSON.stringify({ mood, score, note }),
    })
    
    if (result.success) {
      loadData()
    }
    
    return result
  }, [api, loadData])

  // 发布树洞
  const postTreehole = useCallback(async (content, category, isAnonymous = true) => {
    const result = await api('/treehole', {
      method: 'POST',
      body: JSON.stringify({ content, category, isAnonymous }),
    })
    
    if (result.success) {
      loadData()
    }
    
    return result
  }, [api, loadData])

  // 主题切换
  const toggleTheme = useCallback(() => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark'
    localStorage.setItem('theme', newTheme)
    document.documentElement.setAttribute('data-theme', newTheme)
    update({ theme: newTheme })
  }, [state.theme, update])

  // 辅助功能更新
  const updateAccessibility = useCallback((settings) => {
    Object.entries(settings).forEach(([key, value]) => {
      localStorage.setItem(key, String(value))
    })
    update({ accessibility: { ...state.accessibility, ...settings } })
  }, [state.accessibility, update])

  // 初始化
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme)
    if (state.isLoggedIn) {
      loadData()
    }
  }, [])

  const value = {
    state,
    update,
    api,
    login,
    register,
    logout,
    checkinMood,
    postTreehole,
    toggleTheme,
    updateAccessibility,
    loadData,
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within AppProvider')
  }
  return context
}
