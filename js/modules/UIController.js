import { STORAGE_KEYS, ERROR_MESSAGES, THEMES } from '../utils/constants.js';
import { showToast, maskApiKey, validateApiKey, formatDateTime, isMobile } from '../utils/helpers.js';
import { TASK_STATUS } from '../utils/constants.js';

/**
 * UI控制模块
 */
export class UIController {
    constructor(apiService, vocabularyLibrary, promptGenerator, imagePreview) {
        this.apiService = apiService;
        this.vocabularyLibrary = vocabularyLibrary;
        this.promptGenerator = promptGenerator;
        this.imagePreview = imagePreview;

        // 状态
        this.currentTheme = null;
        this.isGenerating = false;

        // 初始化事件监听
        this.initEventListeners();
    }

    /**
     * 初始化事件监听器
     */
    initEventListeners() {
        // API密钥相关
        document.getElementById('saveApiKey').addEventListener('click', () => this.saveApiKey());
        document.getElementById('changeApiKey').addEventListener('click', () => this.changeApiKey());
        document.getElementById('clearApiKey').addEventListener('click', () => this.clearApiKey());

        // 生成相关
        document.getElementById('generateBtn').addEventListener('click', () => this.handleGenerate());
        document.getElementById('backToGenerate').addEventListener('click', () => this.backToGenerate());
        document.getElementById('regenerateBtn').addEventListener('click', () => this.handleRegenerate());

        // 输入相关
        document.getElementById('titleInput').addEventListener('input', (e) => this.handleTitleInput(e));
        document.getElementById('apiKeyInput').addEventListener('input', (e) => this.handleApiKeyInput(e));

        // 监听重新生成事件
        document.addEventListener('regenerate', (e) => this.handleRegenerate(e.detail));

        // 键盘快捷键
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    /**
     * 初始化应用
     */
    async init() {
        try {
            // 显示加载提示
            this.showLoading(true);

            // 加载词汇库
            await this.vocabularyLibrary.loadAll();

            // 恢复API密钥
            this.restoreApiKey();

            // 恢复选择的主题
            this.restoreSelectedTheme();

            // 渲染主题选择器
            this.renderThemeSelector();

            // 隐藏加载提示
            this.showLoading(false);

            // 显示相应区域
            this.updateViewVisibility();

        } catch (error) {
            console.error('初始化失败:', error);
            showToast('初始化失败，请刷新页面重试', 'error');
            this.showLoading(false);
        }
    }

    /**
     * 保存API密钥
     */
    saveApiKey() {
        const input = document.getElementById('apiKeyInput');
        const apiKey = input.value.trim();

        if (!apiKey) {
            showToast('请输入API密钥', 'warning');
            return;
        }

        if (!validateApiKey(apiKey)) {
            showToast('API密钥格式不正确', 'error');
            return;
        }

        // 保存到LocalStorage和API服务
        localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
        this.apiService.setApiKey(apiKey);

        // 更新UI
        this.showApiKeyDisplay(apiKey);
        showToast('API密钥保存成功', 'success');
    }

    /**
     * 更改API密钥
     */
    changeApiKey() {
        const input = document.getElementById('apiKeyInput');
        const display = document.getElementById('apiKeyDisplay');

        input.value = '';
        display.style.display = 'none';
        input.style.display = 'block';
        input.focus();
    }

    /**
     * 清除API密钥
     */
    clearApiKey() {
        localStorage.removeItem(STORAGE_KEYS.API_KEY);
        this.apiService.setApiKey(null);

        const input = document.getElementById('apiKeyInput');
        const display = document.getElementById('apiKeyDisplay');

        input.value = '';
        display.style.display = 'none';
        input.style.display = 'block';

        this.updateViewVisibility();
        showToast('API密钥已清除', 'success');
    }

    /**
     * 恢复API密钥
     */
    restoreApiKey() {
        const apiKey = localStorage.getItem(STORAGE_KEYS.API_KEY);
        if (apiKey) {
            this.apiService.setApiKey(apiKey);
            this.showApiKeyDisplay(apiKey);
        }
    }

    /**
     * 显示API密钥
     * @param {string} apiKey - API密钥
     */
    showApiKeyDisplay(apiKey) {
        const input = document.getElementById('apiKeyInput');
        const display = document.getElementById('apiKeyDisplay');
        const maskedKey = document.getElementById('maskedKey');

        input.style.display = 'none';
        display.style.display = 'flex';
        maskedKey.textContent = maskApiKey(apiKey);
    }

    /**
     * 恢复选择的主题
     */
    restoreSelectedTheme() {
        const savedTheme = localStorage.getItem(STORAGE_KEYS.SELECTED_THEME);
        if (savedTheme && THEMES[savedTheme]) {
            this.selectTheme(savedTheme);
        }
    }

    /**
     * 渲染主题选择器
     */
    renderThemeSelector() {
        const themeGrid = document.getElementById('themeGrid');
        const themes = this.vocabularyLibrary.getAllThemes();

        themeGrid.innerHTML = themes.map(theme => `
            <div class="theme-card" data-theme="${theme.key}">
                <span class="theme-icon">${theme.icon}</span>
                <p class="theme-title">${theme.title}</p>
            </div>
        `).join('');

        // 添加点击事件
        themeGrid.addEventListener('click', (e) => {
            const card = e.target.closest('.theme-card');
            if (card) {
                const theme = card.dataset.theme;
                this.selectTheme(theme);
            }
        });
    }

    /**
     * 选择主题
     * @param {string} themeKey - 主题键名
     */
    selectTheme(themeKey) {
        // 更新UI
        document.querySelectorAll('.theme-card').forEach(card => {
            card.classList.remove('active');
            if (card.dataset.theme === themeKey) {
                card.classList.add('active');
            }
        });

        // 保存选择
        this.currentTheme = themeKey;
        localStorage.setItem(STORAGE_KEYS.SELECTED_THEME, themeKey);

        // 自动填充标题
        const titleInput = document.getElementById('titleInput');
        if (!titleInput.value) {
            const themeInfo = this.vocabularyLibrary.getThemeInfo(themeKey);
            titleInput.value = themeInfo.title;
            this.updateCharCount();
        }

        // 更新生成按钮状态
        this.updateGenerateButton();
    }

    /**
     * 处理标题输入
     * @param {Event} e - 输入事件
     */
    handleTitleInput(e) {
        this.updateCharCount();
        this.updateGenerateButton();
    }

    /**
     * 处理API密钥输入
     * @param {Event} e - 输入事件
     */
    handleApiKeyInput(e) {
        // 实时验证
        const apiKey = e.target.value.trim();
        if (apiKey.length === 32) {
            if (validateApiKey(apiKey)) {
                e.target.style.borderColor = '#27ae60';
            } else {
                e.target.style.borderColor = '#e74c3c';
            }
        } else {
            e.target.style.borderColor = '#e0e0e0';
        }
    }

    /**
     * 更新字符计数
     */
    updateCharCount() {
        const titleInput = document.getElementById('titleInput');
        const charCount = document.getElementById('titleLength');
        charCount.textContent = titleInput.value.length;
    }

    /**
     * 更新生成按钮状态
     */
    updateGenerateButton() {
        const generateBtn = document.getElementById('generateBtn');
        const titleInput = document.getElementById('titleInput');

        const canGenerate = this.apiService.hasValidApiKey() &&
            this.currentTheme &&
            titleInput.value.trim() &&
            !this.isGenerating;

        generateBtn.disabled = !canGenerate;
    }

    /**
     * 处理生成
     */
    async handleGenerate() {
        if (!this.canGenerate()) {
            return;
        }

        this.isGenerating = true;
        this.updateGenerateButton();

        try {
            // 获取输入
            const title = document.getElementById('titleInput').value.trim();

            // 生成提示词
            const prompt = this.promptGenerator.generatePrompt(this.currentTheme, title);

            // 切换到预览视图
            this.showPreviewView();
            this.imagePreview.reset();
            this.imagePreview.showProgress({ status: TASK_STATUS.PREPARING, progress: 10 });

            // 创建任务
            const task = await this.apiService.createTask(prompt);
            this.imagePreview.setTaskId(task.taskId);

            // 轮询任务状态
            await this.pollTaskWithProgress(task.taskId, {
                title,
                theme: this.currentTheme
            });

        } catch (error) {
            console.error('生成失败:', error);
            showToast(error.message || ERROR_MESSAGES.GENERATION_FAILED, 'error');
            this.imagePreview.showError(error.message);
        } finally {
            this.isGenerating = false;
            this.updateGenerateButton();
        }
    }

    /**
     * 轮询任务进度
     * @param {string} taskId - 任务ID
     * @param {Object} metadata - 元数据
     */
    async pollTaskWithProgress(taskId, metadata) {
        try {
            const result = await this.apiService.pollTask(
                taskId,
                (progress) => {
                    this.imagePreview.showProgress(progress);
                }
            );

            if (result.status === TASK_STATUS.COMPLETED) {
                // 保存到历史记录
                this.saveToHistory({
                    ...metadata,
                    taskId,
                    imageUrl: result.imageUrl,
                    timestamp: new Date()
                });

                // 显示图片
                this.imagePreview.showImage(result.imageUrl, metadata);
                showToast('小报生成成功！', 'success');
            }

        } catch (error) {
            throw error;
        }
    }

    /**
     * 处理重新生成
     * @param {Object} metadata - 元数据
     */
    handleRegenerate(metadata = {}) {
        // 恢复输入
        if (metadata.theme) {
            this.selectTheme(metadata.theme);
        }

        if (metadata.title) {
            document.getElementById('titleInput').value = metadata.title;
            this.updateCharCount();
        }

        // 返回生成页面
        this.backToGenerate();

        // 自动生成
        setTimeout(() => {
            this.handleGenerate();
        }, 500);
    }

    /**
     * 返回生成页面
     */
    backToGenerate() {
        this.showGenerateView();
    }

    /**
     * 显示生成视图
     */
    showGenerateView() {
        document.getElementById('apiKeySection').style.display = 'block';
        document.getElementById('generateSection').style.display = 'block';
        document.getElementById('previewSection').style.display = 'none';
    }

    /**
     * 显示预览视图
     */
    showPreviewView() {
        document.getElementById('apiKeySection').style.display = 'none';
        document.getElementById('generateSection').style.display = 'none';
        document.getElementById('previewSection').style.display = 'block';
    }

    /**
     * 更新视图可见性
     */
    updateViewVisibility() {
        const hasApiKey = this.apiService.hasValidApiKey();
        const apiKeySection = document.getElementById('apiKeySection');
        const generateSection = document.getElementById('generateSection');

        if (hasApiKey) {
            apiKeySection.style.display = 'none';
            generateSection.style.display = 'block';
        } else {
            apiKeySection.style.display = 'block';
            generateSection.style.display = 'none';
        }
    }

    /**
     * 保存到历史记录
     * @param {Object} record - 记录
     */
    saveToHistory(record) {
        const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.GENERATION_HISTORY) || '[]');
        history.unshift(record);

        // 最多保存20条记录
        if (history.length > 20) {
            history.splice(20);
        }

        localStorage.setItem(STORAGE_KEYS.GENERATION_HISTORY, JSON.stringify(history));
        this.renderHistory();
    }

    /**
     * 渲染历史记录
     */
    renderHistory() {
        const history = JSON.parse(localStorage.getItem(STORAGE_KEYS.GENERATION_HISTORY) || '[]');
        const historySection = document.getElementById('historySection');
        const historyGrid = document.getElementById('historyGrid');

        if (history.length === 0) {
            historySection.style.display = 'none';
            return;
        }

        historySection.style.display = 'block';
        historyGrid.innerHTML = history.map((record, index) => `
            <div class="history-item" data-index="${index}">
                <img class="history-image" src="${record.imageUrl}" alt="${record.title}">
                <div class="history-info">
                    <div class="history-title">${record.title}</div>
                    <div class="history-date">${formatDateTime(new Date(record.timestamp))}</div>
                </div>
            </div>
        `).join('');

        // 添加点击事件
        historyGrid.addEventListener('click', (e) => {
            const item = e.target.closest('.history-item');
            if (item) {
                const index = parseInt(item.dataset.index);
                this.loadFromHistory(history[index]);
            }
        });
    }

    /**
     * 从历史记录加载
     * @param {Object} record - 历史记录
     */
    loadFromHistory(record) {
        this.selectTheme(record.theme);
        document.getElementById('titleInput').value = record.title;
        this.updateCharCount();

        // 显示图片
        this.showPreviewView();
        this.imagePreview.showImage(record.imageUrl, record);
    }

    /**
     * 检查是否可以生成
     * @returns {boolean} 是否可以生成
     */
    canGenerate() {
        const titleInput = document.getElementById('titleInput');
        return this.apiService.hasValidApiKey() &&
            this.currentTheme &&
            titleInput.value.trim() &&
            !this.isGenerating;
    }

    /**
     * 显示加载提示
     * @param {boolean} show - 是否显示
     */
    showLoading(show) {
        const loadingOverlay = document.getElementById('loadingOverlay');
        loadingOverlay.style.display = show ? 'flex' : 'none';
    }

    /**
     * 处理键盘快捷键
     * @param {Event} e - 键盘事件
     */
    handleKeyboard(e) {
        // Ctrl/Cmd + Enter 生成
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            if (this.canGenerate()) {
                e.preventDefault();
                this.handleGenerate();
            }
        }

        // ESC 返回
        if (e.key === 'Escape') {
            const previewSection = document.getElementById('previewSection');
            if (previewSection.style.display === 'block') {
                this.backToGenerate();
            }
        }
    }
}