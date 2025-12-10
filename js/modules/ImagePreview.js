import { downloadImage, createTimestampedFilename } from '../utils/helpers.js';
import { TASK_STATUS } from '../utils/constants.js';

/**
 * 图片预览模块
 */
export class ImagePreview {
    constructor() {
        this.currentImage = null;
        this.currentTaskId = null;
    }

    /**
     * 显示图片预览
     * @param {string} imageUrl - 图片URL
     * @param {Object} metadata - 图片元数据
     */
    showImage(imageUrl, metadata = {}) {
        this.currentImage = imageUrl;

        // 隐藏进度容器，显示图片
        const progressContainer = document.getElementById('progressContainer');
        const imagePreview = document.getElementById('imagePreview');
        const generatedImage = document.getElementById('generatedImage');

        progressContainer.style.display = 'none';
        imagePreview.style.display = 'block';

        // 设置图片源
        generatedImage.src = imageUrl;

        // 添加加载事件
        generatedImage.onload = () => {
            this.setupImageActions(metadata);
        };

        generatedImage.onerror = () => {
            console.error('图片加载失败');
            this.showError('图片加载失败');
        };
    }

    /**
     * 显示生成进度
     * @param {Object} taskInfo - 任务信息
     */
    showProgress(taskInfo) {
        const progressContainer = document.getElementById('progressContainer');
        const imagePreview = document.getElementById('imagePreview');

        progressContainer.style.display = 'block';
        imagePreview.style.display = 'none';

        // 更新步骤状态
        this.updateProgressSteps(taskInfo.status);

        // 更新进度条
        this.updateProgressBar(taskInfo.progress);

        // 更新进度文字
        this.updateProgressText(taskInfo.status);
    }

    /**
     * 更新进度步骤
     * @param {string} status - 任务状态
     */
    updateProgressSteps(status) {
        const steps = {
            [TASK_STATUS.PREPARING]: { active: 1, current: 1 },
            [TASK_STATUS.GENERATING]: { active: 2, current: 2 },
            [TASK_STATUS.COMPLETED]: { active: 3, current: 3 },
            [TASK_STATUS.FAILED]: { active: 0, current: 0 }
        };

        const stepConfig = steps[status] || { active: 0, current: 0 };

        for (let i = 1; i <= 3; i++) {
            const step = document.getElementById(`step${i}`);
            if (i <= stepConfig.active) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        }
    }

    /**
     * 更新进度条
     * @param {number} progress - 进度百分比
     */
    updateProgressBar(progress) {
        const progressFill = document.getElementById('progressFill');
        progressFill.style.width = `${progress}%`;
    }

    /**
     * 更新进度文字
     * @param {string} status - 任务状态
     */
    updateProgressText(status) {
        const progressText = document.getElementById('progressText');
        const textMap = {
            [TASK_STATUS.PREPARING]: '正在准备生成任务...',
            [TASK_STATUS.GENERATING]: 'AI正在绘制图片，请稍候...',
            [TASK_STATUS.COMPLETED]: '图片生成完成！',
            [TASK_STATUS.FAILED]: '生成失败，请重试'
        };

        progressText.textContent = textMap[status] || '处理中...';
    }

    /**
     * 设置图片操作按钮
     * @param {Object} metadata - 图片元数据
     */
    setupImageActions(metadata = {}) {
        const downloadBtn = document.getElementById('downloadBtn');
        const regenerateBtn = document.getElementById('regenerateBtn');

        // 下载按钮
        downloadBtn.onclick = () => {
            this.downloadImage(metadata);
        };

        // 重新生成按钮
        regenerateBtn.onclick = () => {
            this.regenerate(metadata);
        };
    }

    /**
     * 下载图片
     * @param {Object} metadata - 图片元数据
     */
    downloadImage(metadata = {}) {
        if (!this.currentImage) {
            console.error('没有可下载的图片');
            return;
        }

        const filename = createTimestampedFilename(
            metadata.title || '识字小报',
            metadata.format || 'png'
        );

        downloadImage(this.currentImage, filename);
    }

    /**
     * 重新生成
     * @param {Object} metadata - 图片元数据
     */
    regenerate(metadata = {}) {
        // 触发重新生成事件
        const event = new CustomEvent('regenerate', {
            detail: metadata
        });
        document.dispatchEvent(event);
    }

    /**
     * 显示错误
     * @param {string} message - 错误消息
     */
    showError(message) {
        const progressContainer = document.getElementById('progressContainer');
        const progressText = document.getElementById('progressText');

        progressText.textContent = message;
        progressText.style.color = '#e74c3c';

        // 隐藏所有步骤
        for (let i = 1; i <= 3; i++) {
            const step = document.getElementById(`step${i}`);
            step.classList.remove('active');
        }
    }

    /**
     * 隐藏预览区域
     */
    hide() {
        const previewSection = document.getElementById('previewSection');
        previewSection.style.display = 'none';
    }

    /**
     * 显示预览区域
     */
    show() {
        const previewSection = document.getElementById('previewSection');
        previewSection.style.display = 'block';
    }

    /**
     * 重置预览状态
     */
    reset() {
        this.currentImage = null;
        this.currentTaskId = null;

        // 重置UI
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');

        progressFill.style.width = '0%';
        progressText.textContent = '正在准备生成任务...';
        progressText.style.color = '';

        // 清除所有步骤状态
        for (let i = 1; i <= 3; i++) {
            const step = document.getElementById(`step${i}`);
            step.classList.remove('active');
        }
    }

    /**
     * 获取当前图片URL
     * @returns {string|null} 图片URL
     */
    getCurrentImage() {
        return this.currentImage;
    }

    /**
     * 获取当前任务ID
     * @returns {string|null} 任务ID
     */
    getCurrentTaskId() {
        return this.currentTaskId;
    }

    /**
     * 设置当前任务ID
     * @param {string} taskId - 任务ID
     */
    setTaskId(taskId) {
        this.currentTaskId = taskId;
    }
}