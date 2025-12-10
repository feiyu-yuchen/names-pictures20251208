import { THEMES } from '../utils/constants.js';
import { showToast } from '../utils/helpers.js';

/**
 * 词汇库管理模块
 */
export class VocabularyLibrary {
    constructor() {
        this.vocabularies = new Map();
        this.isLoaded = false;
    }

    /**
     * 加载所有词汇库
     * @returns {Promise<boolean>} 是否加载成功
     */
    async loadAll() {
        try {
            for (const [key, theme] of Object.entries(THEMES)) {
                await this.loadTheme(key);
            }
            this.isLoaded = true;
            console.log('词汇库加载完成');
            return true;
        } catch (error) {
            console.error('加载词汇库失败:', error);
            showToast('加载词汇库失败', 'error');
            return false;
        }
    }

    /**
     * 加载指定主题的词汇库
     * @param {string} themeKey - 主题键名
     * @returns {Promise<Object>} 词汇库数据
     */
    async loadTheme(themeKey) {
        try {
            const response = await fetch(`./data/vocabularies/${themeKey}.json`);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const vocabulary = await response.json();
            this.vocabularies.set(themeKey, vocabulary);
            return vocabulary;
        } catch (error) {
            console.error(`加载主题 ${themeKey} 失败:`, error);
            throw error;
        }
    }

    /**
     * 获取指定主题的词汇库
     * @param {string} themeKey - 主题键名
     * @returns {Object|null} 词汇库数据
     */
    getTheme(themeKey) {
        return this.vocabularies.get(themeKey) || null;
    }

    /**
     * 获取所有主题
     * @returns {Array} 主题列表
     */
    getAllThemes() {
        return Object.values(THEMES);
    }

    /**
     * 获取主题信息
     * @param {string} themeKey - 主题键名
     * @returns {Object|null} 主题信息
     */
    getThemeInfo(themeKey) {
        return THEMES[themeKey] || null;
    }

    /**
     * 从词汇库中提取所有词汇
     * @param {string} themeKey - 主题键名
     * @returns {Array} 词汇列表
     */
    extractWords(themeKey) {
        const vocabulary = this.getTheme(themeKey);
        if (!vocabulary || !vocabulary.categories) {
            return [];
        }

        const words = [];
        for (const category of Object.values(vocabulary.categories)) {
            for (const item of category) {
                words.push({
                    word: item.word,
                    pinyin: item.pinyin,
                    category: this.getCategoryName(category),
                    description: item.description,
                    example: item.example
                });
            }
        }

        return words;
    }

    /**
     * 获取分类名称
     * @param {Array} category - 分类数组
     * @returns {string} 分类名称
     */
    getCategoryName(category) {
        const categoryMap = {
            '人物': '人物',
            '物品': '物品',
            '设施': '设施',
            '环境': '环境',
            '动物': '动物',
            '植物': '植物'
        };

        // 如果是数组，获取第一个元素的键
        if (Array.isArray(category) && category.length > 0) {
            const firstKey = Object.keys(category[0])[0];
            return categoryMap[firstKey] || '其他';
        }

        return '其他';
    }

    /**
     * 按分类获取词汇
     * @param {string} themeKey - 主题键名
     * @returns {Object} 分类词汇对象
     */
    getWordsByCategory(themeKey) {
        const vocabulary = this.getTheme(themeKey);
        if (!vocabulary || !vocabulary.categories) {
            return {};
        }

        return vocabulary.categories;
    }

    /**
     * 搜索词汇
     * @param {string} themeKey - 主题键名
     * @param {string} keyword - 关键词
     * @returns {Array} 匹配的词汇列表
     */
    searchWords(themeKey, keyword) {
        const words = this.extractWords(themeKey);
        const lowerKeyword = keyword.toLowerCase();

        return words.filter(word =>
            word.word.toLowerCase().includes(lowerKeyword) ||
            word.pinyin.toLowerCase().includes(lowerKeyword) ||
            word.description.toLowerCase().includes(lowerKeyword)
        );
    }

    /**
     * 获取随机词汇
     * @param {string} themeKey - 主题键名
     * @param {number} count - 返回数量
     * @returns {Array} 随机词汇列表
     */
    getRandomWords(themeKey, count = 5) {
        const words = this.extractWords(themeKey);
        const shuffled = [...words].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }

    /**
     * 检查是否已加载
     * @returns {boolean} 是否已加载
     */
    isDataLoaded() {
        return this.isLoaded;
    }

    /**
     * 重新加载所有词汇库
     * @returns {Promise<boolean>} 是否加载成功
     */
    async reload() {
        this.vocabularies.clear();
        this.isLoaded = false;
        return await this.loadAll();
    }
}