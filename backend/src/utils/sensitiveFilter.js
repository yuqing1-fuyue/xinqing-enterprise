// ============================================
// 心晴 - 敏感词过滤工具
// 企业级内容安全过滤
// ============================================

const logger = require('./logger');

class SensitiveWordFilter {
  constructor() {
    this.words = new Set();
    this.tree = {}; // 字典树结构
    this.levels = {
      low: 1,
      medium: 2,
      high: 3,
    };
    this.defaultReplacement = '***';
    this.isInitialized = false;
    // 预置敏感词库（数据库未连接时使用）
    this.fallbackWords = [
      '自杀', '自残', '杀人', '暴力', '毒品', '赌博',
      '色情', '诈骗', '恐怖', '分裂', '反动'
    ];
  }

  // 初始化敏感词库
  async initialize(pool) {
    try {
      const [rows] = await pool.execute('SELECT word, level, replacement FROM sensitive_words');
      
      if (rows.length > 0) {
        for (const row of rows) {
          this.addWord(row.word, row.level, row.replacement);
        }
        logger.info(`敏感词库已加载: ${this.words.size} 个词`);
      } else {
        // 数据库无词库时使用备用词库
        logger.warn('数据库敏感词库为空，使用内置备用词库');
        this.fallbackWords.forEach(word => this.addWord(word, 'medium'));
      }
      
      this.isInitialized = true;
    } catch (error) {
      logger.error('敏感词库加载失败，使用内置备用词库:', error.message);
      // 使用内置备用词库
      this.fallbackWords.forEach(word => this.addWord(word, 'medium'));
      this.isInitialized = true;
    }
  }

  // 添加敏感词
  addWord(word, level = 'medium', replacement = null) {
    const normalized = word.toLowerCase().trim();
    if (!normalized) return;
    
    this.words.add(normalized);
    
    // 构建字典树
    let node = this.tree;
    for (const char of normalized) {
      if (!node[char]) {
        node[char] = {};
      }
      node = node[char];
    }
    node['isEnd'] = true;
    node['level'] = this.levels[level] || 2;
    node['replacement'] = replacement || this.defaultReplacement;
  }

  // 检查文本
  check(text) {
    if (!text || typeof text !== 'string') {
      return { hasSensitive: false, words: [], level: 0 };
    }

    const foundWords = [];
    let maxLevel = 0;
    const normalizedText = text.toLowerCase();

    // 使用字典树快速匹配
    for (let i = 0; i < normalizedText.length; i++) {
      let node = this.tree;
      let j = i;
      
      while (node && j < normalizedText.length && node[normalizedText[j]]) {
        node = node[normalizedText[j]];
        
        if (node['isEnd']) {
          const word = normalizedText.substring(i, j + 1);
          const level = node['level'];
          
          foundWords.push({
            word,
            level,
            start: i,
            end: j,
          });
          
          maxLevel = Math.max(maxLevel, level);
        }
        j++;
      }
    }

    return {
      hasSensitive: foundWords.length > 0,
      words: foundWords,
      level: maxLevel,
    };
  }

  // 过滤文本
  filter(text) {
    if (!text || typeof text !== 'string') {
      return text;
    }

    let result = text;
    const checkResult = this.check(text);

    // 按长度降序替换，避免部分匹配问题
    const sortedWords = checkResult.words
      .sort((a, b) => b.word.length - a.word.length);

    for (const item of sortedWords) {
      const replacement = this.getReplacement(item.level);
      result = result.replace(new RegExp(this.escapeRegExp(item.word), 'gi'), replacement);
    }

    return result;
  }

  // 获取替换字符
  getReplacement(level) {
    const length = Math.min(3 + level, 10);
    return '*'.repeat(length);
  }

  // 转义正则特殊字符
  escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  // 添加敏感词到数据库
  async addToDatabase(pool, word, level = 'medium') {
    try {
      await pool.execute(
        'INSERT IGNORE INTO sensitive_words (word, level) VALUES (?, ?)',
        [word, level]
      );
      this.addWord(word, level);
      return true;
    } catch (error) {
      logger.error('添加敏感词失败:', error);
      return false;
    }
  }

  // 从数据库删除敏感词
  async removeFromDatabase(pool, word) {
    try {
      await pool.execute('DELETE FROM sensitive_words WHERE word = ?', [word]);
      this.words.delete(word.toLowerCase());
      return true;
    } catch (error) {
      logger.error('删除敏感词失败:', error);
      return false;
    }
  }
}

// 单例
const filterInstance = new SensitiveWordFilter();

module.exports = {
  sensitiveWordFilter: filterInstance,
  SensitiveWordFilter,
};
