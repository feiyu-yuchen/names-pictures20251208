import { API_CONFIG, TASK_STATUS, UI_CONFIG } from '../utils/constants.js';
import { sleep, retry } from '../utils/helpers.js';

/**
 * API服务模块 - 处理与Nano Banana Pro API的交互
 */
export class APIService {
    constructor() {
        this.apiKey = null;
        this.taskCallbacks = new Map(); // 存储任务回调函数
    }

    /**
     * 设置API密钥
     * @param {string} apiKey - API密钥
     */
    setApiKey(apiKey) {
        this.apiKey = apiKey;
    }

    /**
     * 获取API密钥
     * @returns {string} API密钥
     */
    getApiKey() {
        return this.apiKey;
    }

    /**
     * 验证API密钥是否已设置
     * @returns {boolean} 是否有效
     */
    hasValidApiKey() {
        return this.apiKey && this.apiKey.length > 0;
    }

    /**
     * 创建图片生成任务
     * @param {string} prompt - 提示词
     * @param {Object} options - 生成选项
     * @returns {Promise<Object>} 任务信息
     */
    async createTask(prompt, options = {}) {
        if (!this.hasValidApiKey()) {
            throw new Error('API密钥未设置');
        }

        const requestData = {
            model: API_CONFIG.MODEL,
            input: {
                prompt,
                aspect_ratio: options.aspectRatio || '2:3',
                resolution: options.resolution || '1K',
                output_format: options.outputFormat || 'png'
            }
        };

        // 添加可选参数
        if (options.callBackUrl) {
            requestData.callBackUrl = options.callBackUrl;
        }

        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/jobs/createTask`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestData)
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            // 返回任务ID
            return {
                taskId: data.data?.taskId || data.taskId,
                status: TASK_STATUS.PENDING
            };
        } catch (error) {
            console.error('创建任务失败:', error);
            throw error;
        }
    }

    /**
     * 查询任务状态
     * @param {string} taskId - 任务ID
     * @returns {Promise<Object>} 任务状态信息
     */
    async queryTaskStatus(taskId) {
        if (!this.hasValidApiKey()) {
            throw new Error('API密钥未设置');
        }

        try {
            const response = await fetch(`${API_CONFIG.BASE_URL}/jobs/recordInfo?taskId=${taskId}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();

            return {
                taskId: data.taskId,
                status: data.state,
                progress: this.calculateProgress(data.state),
                imageUrl: data.resultUrls?.[0],
                error: data.failMsg,
                createdAt: data.createdAt,
                updatedAt: data.updatedAt
            };
        } catch (error) {
            console.error('查询任务状态失败:', error);
            throw error;
        }
    }

    /**
     * 轮询任务状态直到完成
     * @param {string} taskId - 任务ID
     * @param {Function} onProgress - 进度回调函数
     * @param {Object} options - 轮询选项
     * @returns {Promise<Object>} 最终结果
     */
    async pollTask(taskId, onProgress, options = {}) {
        const {
            maxAttempts = UI_CONFIG.MAX_POLLING_ATTEMPTS,
            interval = UI_CONFIG.POLLING_INTERVAL
        } = options;

        let attempts = 0;

        while (attempts < maxAttempts) {
            try {
                const result = await this.queryTaskStatus(taskId);

                // 调用进度回调
                if (onProgress) {
                    onProgress(result);
                }

                // 检查任务状态
                if (result.status === 'success') {
                    return {
                        ...result,
                        status: TASK_STATUS.COMPLETED
                    };
                } else if (result.status === 'fail') {
                    throw new Error(result.error || '图片生成失败');
                }

                // 更新进度
                attempts++;

                // 使用指数退避策略
                const delay = Math.min(interval * Math.pow(1.5, attempts), 10000);
                await sleep(delay);

            } catch (error) {
                // 如果是最后一次尝试，抛出错误
                if (attempts >= maxAttempts - 1) {
                    throw error;
                }

                attempts++;
                await sleep(interval);
            }
        }

        throw new Error('任务超时，请重试');
    }

    /**
     * 计算任务进度
     * @param {string} status - 任务状态
     * @returns {number} 进度百分比
     */
    calculateProgress(status) {
        const progressMap = {
            'waiting': 10,
            'preparing': 30,
            'generating': 60,
            'success': 100,
            'fail': 0
        };

        return progressMap[status] || 0;
    }

    /**
     * 测试API连接
     * @returns {Promise<boolean>} 是否连接成功
     */
    async testConnection() {
        if (!this.hasValidApiKey()) {
            throw new Error('API密钥未设置');
        }

        try {
            // 创建一个简单的测试任务
            const testPrompt = 'Test image generation';
            const result = await retry(() => this.createTask(testPrompt), 1);
            return !!(result && result.taskId);
        } catch (error) {
            console.error('API连接测试失败:', error);
            throw error;
        }
    }

    /**
     * 批量创建任务
     * @param {Array} prompts - 提示词数组
     * @param {Object} options - 生成选项
     * @returns {Promise<Array>} 任务列表
     */
    async createBatchTasks(prompts, options = {}) {
        const tasks = [];

        for (const prompt of prompts) {
            try {
                const task = await this.createTask(prompt, options);
                tasks.push(task);

                // 添加延迟以避免频率限制
                if (options.delay && options.delay > 0) {
                    await sleep(options.delay);
                }
            } catch (error) {
                console.error('创建批量任务失败:', error);
                tasks.push({ error: error.message });
            }
        }

        return tasks;
    }

    /**
     * 取消任务（如果API支持）
     * @param {string} taskId - 任务ID
     * @returns {Promise<boolean>} 是否取消成功
     */
    async cancelTask(taskId) {
        // 注意：Nano Banana Pro API可能不支持取消任务
        // 这里仅作为示例
        console.warn('任务取消功能暂未实现');
        return false;
    }
}