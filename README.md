# 儿童识字小报生成器

一个专为5-9岁儿童设计的识字小报AI生成工具，使用纯前端技术实现，通过输入主题和标题，自动生成包含汉字拼音标注的精美识字小报。

## 🎯 功能特点

- 🎨 **AI智能生成**：基于Nano Banana Pro AI模型生成精美图片
- 📚 **预定义词汇库**：内置超市、医院、公园、学校、动物园、植物园等主题词汇
- 🔑 **安全的API密钥管理**：密钥本地存储，以密文形式显示
- 💾 **一键下载**：生成的高清图片可直接下载
- 📱 **响应式设计**：完美适配桌面和移动设备
- 📖 **历史记录**：自动保存生成历史，方便查看和下载
- 🚀 **纯前端实现**：无需后端服务器，可部署到任何静态托管

## 🚀 快速开始

### 方法一：使用启动脚本（推荐）

**Windows用户：**
```bash
双击运行 start.bat
```

**Mac/Linux用户：**
```bash
python3 start.py
```

### 方法二：使用Python

```bash
cd F:\claude code\names-pictures20251208
python -m http.server 8000
```

### 方法三：使用Node.js

```bash
cd F:\claude code\names-pictures20251208
node server.js
```

### 方法四：使用VS Code

1. 用VS Code打开项目文件夹
2. 安装 `Live Server` 扩展
3. 右键点击 `index.html`，选择 `Open with Live Server`

## 📖 使用说明

1. **获取API密钥**
   - 访问 [Nano Banana Pro 官网](https://kie.ai/)
   - 注册并登录账号
   - 在控制台获取API密钥（32位十六进制字符串）

2. **输入API密钥**
   - 在应用中输入您的API密钥
   - 密钥将安全存储在浏览器本地

3. **选择主题**
   - 从6个预设主题中选择一个
   - 每个主题包含相关的词汇库

4. **自定义标题**
   - 输入您想要的小报标题
   - 或使用默认标题

5. **生成小报**
   - 点击"生成小报"按钮
   - 等待AI生成图片（通常需要10-30秒）

6. **下载图片**
   - 生成完成后点击"下载图片"
   - 图片将以PNG格式保存到本地

## 🎨 主题列表

| 主题 | 图标 | 描述 |
|------|------|------|
| 超市 | 🛒 | 学习超市里常见的人和物品 |
| 医院 | 🏥 | 了解医院里的人和物品，不怕去医院 |
| 公园 | 🌳 | 认识公园里的美丽景色和游乐设施 |
| 学校 | 🏫 | 认识学校里的老师和同学，喜欢上学 |
| 动物园 | 🦁 | 认识各种可爱的动物朋友 |
| 植物园 | 🌺 | 认识各种美丽的植物和花卉 |

## 📁 项目结构

```
├── index.html              # 主页面
├── css/
│   ├── main.css            # 主样式文件
│   └── components.css      # 组件样式
├── js/
│   ├── app.js              # 应用入口
│   ├── modules/            # 功能模块
│   │   ├── VocabularyLibrary.js    # 词汇库管理
│   │   ├── PromptGenerator.js      # 提示词生成
│   │   ├── APIService.js           # API调用
│   │   ├── ImagePreview.js         # 图片预览
│   │   └── UIController.js         # UI控制
│   └── utils/              # 工具函数
│       ├── constants.js      # 常量定义
│       └── helpers.js        # 辅助函数
├── data/vocabularies/      # 词汇库JSON文件
│   ├── supermarket.json    # 超市主题
│   ├── hospital.json       # 医院主题
│   ├── park.json           # 公园主题
│   ├── school.json         # 学校主题
│   ├── zoo.json            # 动物园主题
│   └── botanical.json      # 植物园主题
├── start.py                # Python服务器启动脚本
├── start.bat               # Windows批处理启动脚本
├── server.js               # Node.js服务器启动脚本
└── README.md               # 项目说明
```

## 🔧 技术栈

- **前端**：HTML5 + CSS3 + JavaScript (ES6+)
- **API**：Nano Banana Pro AI
- **特性**：ES6模块、Fetch API、LocalStorage
- **兼容性**：支持所有现代浏览器

## ❓ 常见问题

**Q: 为什么不能直接打开HTML文件？**
A: 由于浏览器安全策略，ES6模块需要通过HTTP协议加载。请使用提供的启动脚本。

**Q: API密钥安全吗？**
A: API密钥仅存储在您的浏览器本地，不会上传到任何服务器。密钥会以密文形式显示。

**Q: 生成失败怎么办？**
A: 1. 检查API密钥是否正确 2. 确保网络连接正常 3. 稍后重试

**Q: 可以离线使用吗？**
A: 词汇库已本地存储，但生成图片需要网络连接。

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📞 联系

- 项目主页：https://github.com/your-username/children-literacy-newspaper
- 问题反馈：https://github.com/your-username/children-literacy-newspaper/issues

---

**享受创作的乐趣！** 🎉