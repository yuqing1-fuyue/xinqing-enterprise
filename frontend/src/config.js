// API配置文件
const API_BASE_URL = 'http://localhost:3000/api/v1';

// 暖阳色调颜色方案：琥珀金 + 森林绿
export const theme = {
  colors: {
    primary: '#F59E0B',       // 主色 - 琥珀金
    secondary: '#D97706',     // 辅助色 - 深琥珀
    accent: '#22C55E',        // 强调色 - 森林绿
    success: '#16A34A',       // 成功 - 深森林绿
    warning: '#FB923C',       // 警告 - 暖橙
    danger: '#EF4444',        // 危险 - 红色
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #F97316 50%, #22C55E 100%)',
    warmGradient: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #D1FAE5 100%)',
    darkGradient: 'linear-gradient(135deg, #78350F 0%, #92400E 50%, #14532D 100%)',
  },
  shadows: {
    soft: '0 4px 20px rgba(245, 158, 11, 0.15)',
    medium: '0 8px 30px rgba(245, 158, 11, 0.2)',
    strong: '0 12px 40px rgba(245, 158, 11, 0.25)',
    green: '0 4px 20px rgba(34, 197, 94, 0.15)',
  }
};

export default API_BASE_URL;
