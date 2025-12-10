// API配置
const API_CONFIG = {
    BASE_URL: 'https://api.kie.ai/api/v1',
    MODEL: 'nano-banana-pro',
    TIMEOUT: 30000, // 30秒超时
    MAX_RETRIES: 3,
    RETRY_DELAY: 2000
};

// 主题配置
const THEMES = {
    supermarket: {
        key: 'supermarket',
        title: '超市',
        icon: '🛒',
        description: '学习超市里常见的人和物品'
    },
    hospital: {
        key: 'hospital',
        title: '医院',
        icon: '🏥',
        description: '了解医院里的人和物品，不怕去医院'
    },
    park: {
        key: 'park',
        title: '公园',
        icon: '🌳',
        description: '认识公园里的美丽景色和游乐设施'
    },
    school: {
        key: 'school',
        title: '学校',
        icon: '🏫',
        description: '认识学校里的老师和同学，喜欢上学'
    },
    zoo: {
        key: 'zoo',
        title: '动物园',
        icon: '🦁',
        description: '认识各种可爱的动物朋友'
    },
    botanical: {
        key: 'botanical',
        title: '植物园',
        icon: '🌺',
        description: '认识各种美丽的植物和花卉'
    }
};

// LocalStorage键名
export const STORAGE_KEYS = {
    API_KEY: 'nanobanana_api_key',
    GENERATION_HISTORY: 'generation_history',
    SELECTED_THEME: 'selected_theme'
};

// 图片生成参数
export const GENERATION_PARAMS = {
    ASPECT_RATIO: '2:3', // 竖版A4比例
    RESOLUTION: '1K',
    OUTPUT_FORMAT: 'png'
};

// 状态定义
export const TASK_STATUS = {
    PENDING: 'pending',
    PREPARING: 'preparing',
    GENERATING: 'generating',
    COMPLETED: 'completed',
    FAILED: 'failed'
};

// UI配置
export const UI_CONFIG = {
    TOAST_DURATION: 3000,
    POLLING_INTERVAL: 2000,
    MAX_POLLING_ATTEMPTS: 30
};

// 错误消息
export const ERROR_MESSAGES = {
    NO_API_KEY: '请先设置API密钥',
    INVALID_API_KEY: 'API密钥格式不正确',
    NO_THEME: '请选择一个主题',
    NO_TITLE: '请输入小报标题',
    GENERATION_FAILED: '图片生成失败，请重试',
    NETWORK_ERROR: '网络错误，请检查网络连接',
    TIMEOUT_ERROR: '请求超时，请重试',
    UNKNOWN_ERROR: '发生未知错误，请重试'
};