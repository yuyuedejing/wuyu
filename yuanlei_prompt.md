<!-- 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-26 | 大模型：腾讯混元 Hy -->
# yuanlei_prompt.md · 提示词记录（LLM 应用设计实验）

> 规则：每次向 AI 发出开发指令后，**追加**记录「时间 | 提示词全文 | 大模型名称」，禁止覆盖已有内容。
> 项目：科技资讯门户（自选） · 姓名：吴宇 · 学号：24001010921 · 课程：高级网页设计I / LLM应用设计
> **安全脱敏**：原始提示词中出现的数据库密码、API Key 一律打码，真实值仅存于 `backend/.env`，不写入本文件、不进入公开仓库。
> 说明：项目前期全栈阶段的同内容记录保存在根目录 `Cheney_prompt.md`，两套命名并存、内容一致。

---

## 记录 1 · 时间：2026-11-19 14:08 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 0 · 读取老师资料）：**

> 这是老师发的《基于 Vibe Coding 的全栈项目开发详细步骤》文档与《全栈开发提示词.txt》《初始化项目.txt》，还有一张环境变量配置截图。请按照这个完成，学号姓名：24001010921 吴宇。
> 要求：把 AGENTS.md 提示词中的姓名、学号改为本人信息；命名前缀按本人要求改为 WuYu_；项目类别自选、项目名称科技资讯门户；文件头大模型名称填腾讯混元 Hy；记录文件名保留老师指定的 Cheney_*.md。

---

## 记录 2 · 时间：2026-11-19 14:12 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 0-1 · 环境准备 + 建立规则）：**

> 在当前项目根目录创建 AGENTS.md，写入以下规则。
> 项目结构与技术栈：前端 frontend/ 原生 HTML/CSS/JS，禁止第三方库、框架、CDN；建 css/、js/、fonts/、images/ 子目录。后端 backend/ Node.js + Express，RESTful+MVC，所有接口以 /api/ 为前缀，端口固定 8325，express.static 托管 frontend/，支持所有跨域。依赖优先 cnpm i 包名，失败或超时用 npm i 包名。数据库 MySQL（root / <密码见 .env>），凭据写入 backend/.env（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中，.env 加入 .gitignore。每张表建立后插入至少 8 条有真实业务意义的测试数据。
> 命名与注释：CSS 类名、JS 变量名、JS 函数名、数据库表名及字段一律以 WuYu_ 开头；每个文件头部包含注释块「姓名：吴宇 | 学号：24001010921 | 时间：yyyy-mm-dd | 大模型：腾讯混元 Hy」。
> 记录文件一律追加写入：Cheney_prompt.md、backend/Cheney_interface.md、backend/Cheney_database.md；统一 JSON 响应 { code, msg, data }。
> 前端约定：服务器返回的数据和错误信息输出到浏览器控制台；新建 HTML 页面后在 frontend/index.html 追加超链接入口（文件名含 detail 的除外）。

---

## 记录 3 · 时间：2026-11-19 14:15 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 2 · 初始化项目）：**

> 请初始化本项目：
> 1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
> 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖
> 3、创建前端首页 index.html，包括姓名：吴宇、学号：24001010921、项目名称：科技资讯门户、项目类别：自选，所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
> 4、创建 readme.md，在根目录下，包括学号 24001010921、姓名 吴宇。

---

## 记录 4 · 时间：2026-11-19 14:18 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 3 · 运行和查看项目）：**

> 在根目录新建一个 .bat 批处理文件，用于启动后端服务并保持窗口不关闭。双击运行后后端以 express.static 托管 frontend 目录并监听 8325 端口，浏览器访问 http://localhost:8325 查看首页效果：canvas 动画、导航链接、姓名学号等信息是否正常。后续每新增一个页面，都要回到首页确认链接入口已追加。

---

## 记录 5 · 时间：2026-11-19 14:20 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 4 · 测试数据库链接）：**

> 创建 database.html 页面，输入用户名、密码，点击「连接数据库」后调用后端 /api/ 接口发起测试，成功和失败都要有明确提示。默认用户名 root，默认密码与 backend/.env 保持一致（<密码见 .env>）。按前端约定，把接口返回的数据与错误信息用 console.log / console.error 输出到控制台。在 backend/Cheney_interface.md 追加该测试接口的记录。

---

## 记录 6 · 时间：2026-11-19 14:21 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 5 · 科技新闻列表页面）：**

> 让 AI 根据后端需要建立科技新闻表 WuYu_news，并插入至少 8 条有真实业务意义的测试数据。后端按 RESTful + MVC 风格创建新闻接口，统一以 /api/ 开头，返回统一 JSON 格式 { code, msg, data }。前端新建新闻列表页面，用 fetch 调用接口获取数据并渲染。页面上要显示后端接口链接和接口返回的数据内容。在 frontend/index.html 中追加该页面的超链接入口。追加三份记录：Cheney_prompt.md 记录本次提示词、Cheney_interface.md 记录接口、Cheney_database.md 记录建表与 INSERT 的 SQL。

---

## 记录 7 · 时间：2026-11-19 14:23 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 6 · 图文列表 + 整体验收）：**

> 创建新表 WuYu_gallery 存放图文数据（标题、图片地址、简介、分类），并插入至少 8 条测试数据；图片自行创建 SVG 放入 frontend/images/。后端新增对应 /api/ 接口，前端新建图文列表页面调用接口渲染，页面上同样要显示后端接口链接和数据内容。在 frontend/index.html 追加超链接入口，并追加三份记录文件。最后回到首页整体检查：链接齐全、样式美观、控制台无报错，即可完成验收。另外按老师截图把本机 MySQL 的 bin 目录加入用户 Path 环境变量。

---

## 记录 8 · 时间：2026-11-19 15:43 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 7 · 创建技能 skill 并发布在线页面）：**

> 参考 https://wonderful-mousse-e19f9b.netlify.app/ 的后续教程：把你的项目变成 GitHub 上的一个 Skill 仓库，并发布成在线页面。这个项目指的是前面已完成的七阶段全栈项目（科技资讯门户 / 吴宇 / 24001010921）。
> 具体执行：重新创建 ssh-ed25519 公钥，尾缀为 2068866526@qq.com（已设置到 GitHub）；创建技能 skill，将本项目 commit 并 push 到 https://github.com/yuyuedejing/wuyu.git，使用已设置的公钥；仓库需包含 SKILL.md 作为 Skill 入口，docs/index.html 作为 GitHub Pages 静态展示页；最后发布成在线页面。

---

## 记录 9 · 时间：2026-11-23 13:58 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 8 · 创建 AI 聊天页面）：**

> 创建AI聊天页面。
> Api-key：sk-****（明文仅写入 backend/.env，已 gitignore，禁止出现在代码与记录文件中）
> curl --request POST --url https://api.siliconflow.cn/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer <API_KEY>" -d '{"model": "deepseek-ai/DeepSeek-V4-Flash", "messages": [{"role": "system", "content": "你是一个有用的助手"}, {"role": "user", "content": "你好，请介绍一下你自己"}]}'
> 在控制台里输出发送给大模型的数据和从大模型接收到的数据。

**执行结果**：新建 `chat.html` 三件套 + `POST /api/chat` 代理；采用后端代理架构，密钥只存 `.env`；响应带 `WuYu_sentToModel` / `WuYu_receivedFromModel`，前端与 Node 控制台双向打印。

---

## 记录 10 · 时间：2026-11-23 14:50 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 9 · 知识库问答 RAG）：**

> 完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。

**执行结果**：新建 `knowledge.html` 三件套与 `WuYu_kbController.js`，注册 `/api/kb/upload`、`/api/kb/list`、`/api/kb/delete`、`/api/kb/chat` 四个接口；docx 用 mammoth、pptx 用 jszip 解包、pdf 用 pdf-parse 解析；分块约 420 字 → `BAAI/bge-large-zh-v1.5` 向量化入 `WuYu_kb_files` / `WuYu_kb_chunks` → 余弦相似度 Top-3 → `DeepSeek-V4-Flash` 生成回答。构建 2 个知识库文件（docx 客服手册 + txt 智能家居 FAQ）。实测问台灯故障、问项目端口均命中正确片段，库外问题正确拒答。

---

## 记录 11 · 时间：2026-11-26 14:02 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 10 · 完成剩余任务）：**

> @"C:/Users/yydj/Desktop/LLM应用设计-实验指导书.docx" @"C:/Users/yydj/Desktop/LLM应用设计-项目报告.doc" 完成剩余任务

**执行结果（本次追加）：**

- 解析两份文档：实验指导书（课后 4 项任务 + 提交要求 + 评分标准）与项目报告模板。
- 按指导书规范补齐 `.env` 标准变量名 `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL` / `LLM_EMBED_MODEL`，新建 `backend/config/WuYu_llm.js` 统一读取（兼容早期 `SILICONFLOW_*` 命名），控制器不再直接读 `process.env`。
- 新增指导书标准路径 `POST /api/ai/chat`（与 `/api/chat` 共用控制器），前端 `chat.html` / `WuYu_chat.js` 切换到该路径。
- 新建指导书点名的三份记录文件：`yuanlei_prompt.md`、`backend/yuan_interface.md`、`backend/yuan_database.md`；同时按原 AGENTS.md 规则向 `Cheney_*` 三份文件追加记录。
- 重写 `readme.md`（环境要求、启动步骤、配置项、功能清单、9 个接口、架构数据流、重建方式、提交材料、安全说明）。
- 真实调用硅基流动做提示词 / 模型对比实测（4 组），形成 `WuYu_prompt_optimization.md` 优化说明（≥100 字）。
- 填写项目报告并另存为 `24001010921-吴宇.doc`；打包源码 `24001010921-吴宇.zip`；端到端验收后提交并推送 GitHub。
