/**
 * 提示词生成模块
 */
export class PromptGenerator {
    constructor(vocabularyLibrary) {
        this.vocabularyLibrary = vocabularyLibrary;
    }

    /**
     * 生成完整的AI绘图提示词
     * @param {string} themeKey - 主题键名
     * @param {string} title - 自定义标题
     * @returns {string} 完整的提示词
     */
    generatePrompt(themeKey, title) {
        const themeInfo = this.vocabularyLibrary.getThemeInfo(themeKey);
        const vocabulary = this.vocabularyLibrary.getTheme(themeKey);

        if (!themeInfo || !vocabulary) {
            throw new Error('主题不存在或词汇库未加载');
        }

        // 获取主题词汇
        const wordsByCategory = this.vocabularyLibrary.getWordsByCategory(themeKey);

        // 构建提示词
        const prompt = this.buildPrompt(title || themeInfo.title, wordsByCategory);

        return prompt;
    }

    /**
     * 构建提示词内容
     * @param {string} title - 标题
     * @param {Object} wordsByCategory - 按分类的词汇
     * @returns {string} 提示词
     */
    buildPrompt(title, wordsByCategory) {
        // 提取词汇列表
        const vocabularyList = this.extractVocabularyList(wordsByCategory);

        // 构建基础提示词
        let prompt = `请生成一张儿童识字小报《${title}》，竖版 A4，学习小报版式，适合 5–9 岁孩子认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与场景相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1.  **核心区域 A（主要对象）**：表现场景的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与场景匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**`;

        // 添加词汇列表
        prompt += this.formatVocabularyList(vocabularyList);

        // 添加结尾部分
        prompt += `

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;

        return prompt;
    }

    /**
     * 提取词汇列表
     * @param {Object} wordsByCategory - 按分类的词汇
     * @returns {Object} 分类词汇列表
     */
    extractVocabularyList(wordsByCategory) {
        const vocabularyList = {
            人物: [],
            物品: [],
            设施: [],
            环境: []
        };

        for (const [categoryName, items] of Object.entries(wordsByCategory)) {
            // 将词汇转换为字符串格式
            const formattedItems = items.map(item => {
                if (typeof item === 'object' && item.word && item.pinyin) {
                    return `${item.pinyin} ${item.word}`;
                }
                return item;
            });

            // 根据分类名称归类
            if (categoryName.includes('人物')) {
                vocabularyList['人物'].push(...formattedItems);
            } else if (categoryName.includes('物品') || categoryName.includes('动物') || categoryName.includes('植物')) {
                vocabularyList['物品'].push(...formattedItems);
            } else if (categoryName.includes('设施')) {
                vocabularyList['设施'].push(...formattedItems);
            } else {
                vocabularyList['环境'].push(...formattedItems);
            }
        }

        return vocabularyList;
    }

    /**
     * 格式化词汇列表为提示词格式
     * @param {Object} vocabularyList - 词汇列表
     * @returns {string} 格式化后的词汇列表
     */
    formatVocabularyList(vocabularyList) {
        let formatted = '';

        // 1. 核心角色与设施
        if (vocabularyList['人物'].length > 0) {
            formatted += `\n\n**1. 核心角色与设施：**\n${vocabularyList['人物'].slice(0, 5).join(', ')}`;
        }

        // 2. 常见物品/工具
        if (vocabularyList['物品'].length > 0) {
            formatted += `\n\n**2. 常见物品/工具：**\n${vocabularyList['物品'].slice(0, 8).join(', ')}`;
        }

        // 3. 环境与装饰
        if (vocabularyList['设施'].length > 0 || vocabularyList['环境'].length > 0) {
            const environment = [...vocabularyList['设施'], ...vocabularyList['环境']];
            formatted += `\n\n**3. 环境与装饰：**\n${environment.slice(0, 5).join(', ')}`;
        }

        formatted += `\n\n*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*`;

        return formatted;
    }

    /**
     * 生成简短提示词（用于快速预览）
     * @param {string} themeKey - 主题键名
     * @param {string} title - 标题
     * @returns {string} 简短提示词
     */
    generateShortPrompt(themeKey, title) {
        const themeInfo = this.vocabularyLibrary.getThemeInfo(themeKey);
        const words = this.vocabularyLibrary.extractWords(themeKey).slice(0, 10);
        const wordList = words.map(w => w.word).join('、');

        return `儿童识字小报《${title}》，${themeInfo.title}主题，包含词汇：${wordList}。卡通插画风格，色彩鲜艳，适合儿童学习。`;
    }

    /**
     * 验证提示词长度
     * @param {string} prompt - 提示词
     * @returns {boolean} 是否在限制范围内
     */
    validatePromptLength(prompt) {
        const maxLength = 10000; // Nano Banana Pro API限制
        return prompt.length <= maxLength;
    }

    /**
     * 截断过长的提示词
     * @param {string} prompt - 提示词
     * @param {number} maxLength - 最大长度
     * @returns {string} 截断后的提示词
     */
    truncatePrompt(prompt, maxLength = 10000) {
        if (prompt.length <= maxLength) {
            return prompt;
        }

        // 保留重要部分，截断末尾
        const truncated = prompt.substring(0, maxLength - 100) + '...\n（提示词已截断以适应长度限制）';
        return truncated;
    }
}