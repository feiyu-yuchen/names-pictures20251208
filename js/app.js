/**
 * 应用入口文件
 */
import { VocabularyLibrary } from './modules/VocabularyLibrary.js';
import { PromptGenerator } from './modules/PromptGenerator.js';
import { APIService } from './modules/APIService.js';
import { ImagePreview } from './modules/ImagePreview.js';
import { UIController } from './modules/UIController.js';
import { showToast } from './utils/helpers.js';

/**
 * 应用主类
 */
class App {
    constructor() {
        this.modules = {};
        this.isInitialized = false;
    }

    /**
     * 初始化应用
     */
    async init() {
        try {
            // 初始化各模块
            this.modules.vocabularyLibrary = new VocabularyLibrary();
            this.modules.promptGenerator = new PromptGenerator(this.modules.vocabularyLibrary);
            this.modules.apiService = new APIService();
            this.modules.imagePreview = new ImagePreview();
            this.modules.uiController = new UIController(
                this.modules.apiService,
                this.modules.vocabularyLibrary,
                this.modules.promptGenerator,
                this.modules.imagePreview
            );

            // 初始化UI控制器
            await this.modules.uiController.init();

            // 设置全局错误处理
            this.setupErrorHandling();

            this.isInitialized = true;
            console.log('应用初始化成功');

        } catch (error) {
            console.error('应用初始化失败:', error);
            showToast('应用初始化失败，请刷新页面重试', 'error');
        }
    }

    /**
     * 设置错误处理
     */
    setupErrorHandling() {
        // 捕获未处理的Promise错误
        window.addEventListener('unhandledrejection', (event) => {
            console.error('未处理的Promise错误:', event.reason);
            showToast('发生未知错误，请重试', 'error');
            event.preventDefault();
        });

        // 捕获全局错误
        window.addEventListener('error', (event) => {
            console.error('全局错误:', event.error);
            // 不显示错误提示，避免干扰用户体验
        });
    }

    /**
     * 获取模块实例
     * @param {string} name - 模块名称
     * @returns {Object|null} 模块实例
     */
    getModule(name) {
        return this.modules[name] || null;
    }

    /**
     * 检查应用是否已初始化
     * @returns {boolean} 是否已初始化
     */
    isReady() {
        return this.isInitialized;
    }
}

// 创建应用实例
const app = new App();

// DOM加载完成后初始化应用
document.addEventListener('DOMContentLoaded', async () => {
    await app.init();
});

// 将应用实例暴露到全局，方便调试
window.app = app;