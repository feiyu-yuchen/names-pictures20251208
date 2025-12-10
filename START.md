# 儿童识字小报生成器 - 快速开始

## 项目已创建完成！

这是一个纯前端版本的儿童识字小报生成器，使用HTML + CSS + JavaScript实现。

## 如何使用

### 方法一：直接打开HTML文件
1. 双击打开 `index.html` 文件
2. 在浏览器中输入您的Nano Banana Pro API密钥
3. 开始使用！

### 方法二：使用本地服务器（推荐）
```bash
# 使用Python内置服务器
cd F:\claude code\names-pictures20251208
python -m http.server 8000

# 或使用Node.js
npx http-server . -p 8000

# 然后在浏览器中访问
http://localhost:8000
```

## 功能特点

- ✅ 纯前端实现，无需后端服务器
- ✅ API密钥本地存储，以密文形式显示
- ✅ 预设6个主题（超市、医院、公园、学校、动物园、植物园）
- ✅ 支持自定义标题
- ✅ 实时生成进度显示
- ✅ 图片下载功能
- ✅ 生成历史记录
- ✅ 响应式设计，支持移动端

## 文件结构

```
├── index.html              # 主页面
├── css/
│   ├── main.css            # 主样式
│   └── components.css      # 组件样式
├── js/
│   ├── app.js              # 应用入口
│   ├── modules/            # 功能模块
│   └── utils/              # 工具函数
├── data/vocabularies/      # 词汇库文件
└── assets/                 # 资源文件
```

## 获取API密钥

1. 访问 [Nano Banana Pro 官网](https://kie.ai/)
2. 注册并登录账号
3. 在控制台获取API密钥
4. 在应用中输入密钥即可使用

## 注意事项

- API密钥会存储在浏览器本地，请妥善保管
- 生成的图片来自AI服务，可能需要等待几秒到几十秒
- 建议使用Chrome、Firefox等现代浏览器

## 问题反馈

如遇到问题，请检查：
1. API密钥是否正确
2. 网络连接是否正常
3. 浏览器控制台是否有错误信息