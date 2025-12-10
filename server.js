#!/usr/bin/env node

/**
 * Node.js HTTP服务器启动脚本
 * 适用于没有Python环境的用户
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = 8000;
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // 处理CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // 解析URL
    let filePath = '.' + req.url;
    if (filePath === './') {
        filePath = './index.html';
    }

    // 获取文件扩展名
    const extname = String(path.extname(filePath)).toLowerCase();
    const mimeType = MIME_TYPES[extname] || 'application/octet-stream';

    // 读取文件
    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                // 文件不存在
                res.writeHead(404);
                res.end('文件未找到');
            } else {
                // 服务器错误
                res.writeHead(500);
                res.end('服务器错误: ' + error.code);
            }
        } else {
            // 成功响应
            res.writeHead(200, { 'Content-Type': mimeType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log('🚀 服务器已启动');
    console.log(`📍 访问地址: http://localhost:${PORT}`);
    console.log(`📍 访问地址: http://127.0.0.1:${PORT}`);
    console.log('📝 按 Ctrl+C 停止服务器');
    console.log('-'.repeat(50));

    // 尝试自动打开浏览器
    const url = `http://localhost:${PORT}`;
    const start = process.platform === 'darwin' ? 'open' :
                  process.platform === 'win32' ? 'start' : 'xdg-open';

    exec(`${start} ${url}`, (error) => {
        if (error) {
            console.log('⚠️  请手动在浏览器中打开上述地址');
        } else {
            console.log('✅ 已自动打开浏览器');
        }
    });

    console.log('-'.repeat(50));
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`❌ 端口 ${PORT} 已被占用，请尝试其他端口`);
        console.log('💡 提示: 可以修改 server.js 中的 PORT 变量');
    } else {
        console.log(`❌ 启动失败: ${err}`);
    }
});

console.log('正在启动服务器...');