// 1. 引入我们安装的库
const express = require('express');
const axios = require('axios');
const cors = require('cors');

// 2. 初始化Express应用
const app = express();
app.use(cors()); // 允许所有来源的跨域请求
app.use(express.json()); // 让我们的服务器能理解JSON格式的数据

// ------------------- !! 重要安全警告 !! -------------------
// 你的API Key非常敏感，绝不能暴露给前端或上传到公共代码库。
// 在真实项目中，应该使用环境变量来存储。
// 这里为了教学方便，我们暂时写在这里。
// 请替换成你自己的DeepSeek API Key。
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY; 
// -----------------------------------------------------------

// 3. 创建一个API接口，前端将通过这个接口与我们通信
app.post('/api/chat', async (req, res) => {
    try {
        // 从前端发来的请求中获取游戏状态和玩家选择
        const { gameState, playerChoice } = req.body;

        // 4. 设计并组装我们的Prompt
        const prompt = `
            你是一个世界级的文游叙事引擎。你的任务是根据我提供的当前游戏状态和玩家的选择，生成富有沉浸感的下一段剧情。
            你必须并且只能返回一个JSON对象，格式如下：
            {
              "description": "【这里是生成的下一段剧情/场景描述】",
              "choices": [
                {"id": "A", "text": "【选项A的文本描述】"},
                {"id": "B", "text": "【选项B的文本描述】"},
                {"id": "C", "text": "【选项C的文本描述】"}
              ],
              "stat_changes": {
                "hp": 【HP变化值，可以是正数、负数或0】,
                "san": 【SAN值变化值，可以是正数、负数或0】
              }
            }

            ---
            当前游戏状态:
            生命值: ${gameState.hp}
            SAN值: ${gameState.san}
            当前剧情: ${gameState.description}

            玩家做出的选择是: "${playerChoice}"
            ---

            现在，请根据玩家的选择，生成下一步的剧情，并严格按照上面的JSON格式返回。
        `;

        console.log("正在向AI发送请求...");

        // 5. 使用axios调用DeepSeek API
        const response = await axios.post(
            'https://api.deepseek.com/chat/completions',
            {
                model: 'deepseek-chat', // 或者其他你偏好的模型
                messages: [
                    {
                        role: 'system',
                        content: '你是一个世界级的文游叙事引擎，总是以严格的JSON格式输出。'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                stream: false,
                response_format: { type: "json_object" } // 强制要求返回JSON
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
                }
            }
        );

        console.log("成功接收到AI的响应!");

        // 6. 将AI返回的JSON字符串解析成真正的JSON对象，然后发回给前端
        const aiResponseData = JSON.parse(response.data.choices[0].message.content);
        res.json(aiResponseData);

    } catch (error) {
        console.error('调用AI API时出错:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: '与AI通信时发生错误' });
    }
});

// 7. 启动服务器，并让它在3000端口监听请求
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`后端服务器已启动，正在监听 http://localhost:${PORT}`);
});