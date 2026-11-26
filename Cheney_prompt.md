<!-- 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-19 | 大模型：腾讯混元 Hy -->
# Cheney_prompt.md · 提示词记录

> 规则：每次向 AI 发出开发指令后，**追加**记录「时间 | 提示词全文 | 大模型名称」，禁止覆盖已有内容。
> 项目：科技资讯门户（自选） · 姓名：吴宇 · 学号：24001010921

---

## 记录 1 · 时间：2026-11-19 14:08 | 大模型名称：腾讯混元 Hy

**提示词全文：**

> 这是老师发的《基于 Vibe Coding 的全栈项目开发详细步骤》文档与《全栈开发提示词.txt》《初始化项目.txt》，还有一张环境变量配置截图。请按照这个完成，学号姓名：24001010921 吴宇。
> 要求：把 AGENTS.md 提示词中的姓名、学号改为本人信息；命名前缀按本人要求改为 WuYu_；项目类别自选、项目名称科技资讯门户；文件头大模型名称填腾讯混元 Hy；记录文件名保留老师指定的 Cheney_*.md。

---

## 记录 2 · 时间：2026-11-19 14:12 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 0-1 · 环境准备 + 建立规则）：**

> 在当前项目根目录创建 AGENTS.md，写入以下规则。
> 项目结构与技术栈：前端 frontend/ 原生 HTML/CSS/JS，禁止第三方库、框架、CDN；建 css/、js/、fonts/、images/ 子目录。后端 backend/ Node.js + Express，RESTful+MVC，所有接口以 /api/ 为前缀，端口固定 8325，express.static 托管 frontend/，支持所有跨域。依赖优先 cnpm i 包名，失败或超时用 npm i 包名。数据库 MySQL（root / 123456），凭据写入 backend/.env（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中，.env 加入 .gitignore。每张表建立后插入至少 8 条有真实业务意义的测试数据。
> 命名与注释：CSS 类名、JS 变量名、JS 函数名、数据库表名及字段一律以 WuYu_ 开头；每个文件头部包含注释块「姓名：吴宇 | 学号：24001010921 | 时间：yyyy-mm-dd | 大模型：腾讯混元 Hy」。
> 记录文件一律追加写入：Cheney_prompt.md、backend/Cheney_interface.md、backend/Cheney_database.md；统一 JSON 响应 { code, msg, data }。
> 前端约定：服务器返回的数据和错误信息输出到浏览器控制台；新建 HTML 页面后在 frontend/index.html 追加超链接入口（文件名含 detail 的除外）。

---

## 记录 3 · 时间：2026-11-19 14:15 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 2 · 初始化项目，姓名学号已替换为本人）：**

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

> 创建 database.html 页面，输入用户名、密码，点击「连接数据库」后调用后端 /api/ 接口发起测试，成功和失败都要有明确提示。默认用户名 root，默认密码与 backend/.env 保持一致（123456）。按前端约定，把接口返回的数据与错误信息用 console.log / console.error 输出到控制台。在 backend/Cheney_interface.md 追加该测试接口的记录。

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

**执行结果（追加记录）：**

- 远端 `yuyuedejing/wuyu` 原为空仓库，无冲突；本机 `github.com:22` 被拒，改用 `ssh.github.com:443` + SSH 公钥认证，返回 `Hi yuyuedejing! You've successfully authenticated`。
- 在 `~/.ssh/config` 增加 `Host github.com` 段（HostName `ssh.github.com`、Port 443），使标准 `git@github.com:...` 地址自动走 443 通道。
- 新增根目录 `SKILL.md`（YAML frontmatter：name / description + 项目结构、接口、启动方式、Pages 说明）；`readme.md` 追加「GitHub Skill 仓库与在线页面」章节。
- 恢复 `.gitignore` 中 `.workbuddy/` 排除行与 `docs/index.html`，确保含数据库密码的本地日志不会推到公开仓库。
- 提交并推送到 `main` 分支；GitHub Pages 由仓库 Settings → Pages 开启（Branch `main`、Folder `/docs`）。

---

## 记录 9 · 时间：2026-11-23 13:58 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 8 · 创建 AI 聊天页面）：**

> 创建AI聊天页面。
> Api-key：sk-****（明文仅写入 `backend/.env`，已 gitignore，禁止出现在代码与记录文件中）
> curl --request POST --url https://api.siliconflow.cn/v1/chat/completions -H "Content-Type: application/json" -H "Authorization: Bearer <API_KEY>" -d '{"model": "deepseek-ai/DeepSeek-V4-Flash", "messages": [{"role": "system", "content": "你是一个有用的助手"}, {"role": "user", "content": "你好，请介绍一下你自己"}]}'
> 在控制台里输出发送给大模型的数据和从大模型接收到的数据。

**执行结果（追加记录）：**

- 新建 `frontend/chat.html` + `frontend/css/WuYu_chat.css` + `frontend/js/WuYu_chat.js`，支持多轮对话、Enter 发送、清空会话；首页 `frontend/index.html` 追加第 04 个导航入口。
- 新建 `backend/controllers/WuYu_chatController.js`，在 `backend/routes/WuYu_api.js` 注册 `POST /api/chat`；遵循 RESTful + MVC、统一响应 `{ code, msg, data }`、`WuYu_` 命名前缀、文件头注释块。
- **架构选择**：前端不直连大模型，改由后端代理。API Key 存 `backend/.env`（`SILICONFLOW_API_KEY` / `SILICONFLOW_BASE_URL` / `SILICONFLOW_MODEL`），不进入代码、不进入公开仓库，避免密钥泄露。
- 响应 `data` 中带 `WuYu_sentToModel`（实际发给大模型的请求体）与 `WuYu_receivedFromModel`（大模型原始返回），前端用 `console.log` 打印到浏览器控制台，页面同时以 JSON 框展示；后端 Node 控制台也同步打印这两份数据。
- 追加 `backend/Cheney_interface.md` 记录 4（请求/响应示例）；本次未改动数据库，三份记录文件仅按要求追加。

---

## 记录 10 · 时间：2026-11-23 14:50 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 9 · 知识库问答 RAG）：**

> 完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。

**执行结果（追加记录）：**

- 新建 `frontend/knowledge.html` + `frontend/css/WuYu_knowledge.css` + `frontend/js/WuYu_knowledge.js`：上传（multipart）、知识库列表与删除、问答区（回答 + 命中片段 + 发送/接收 JSON 框）；首页追加第 05 个导航入口。
- 新建 `backend/controllers/WuYu_kbController.js`，注册四个接口：`POST /api/kb/upload`（multer 接收，≤20MB）、`GET /api/kb/list`、`POST /api/kb/delete`、`POST /api/kb/chat`；全部遵循 RESTful + MVC、统一响应、`WuYu_` 前缀、文件头注释块。
- 文档解析：txt/md 直读；**docx 用 mammoth、pptx 用 jszip 解包提取 `<a:t>`、pdf 用 pdf-parse**（后端依赖，前端依旧零第三方库）；doc/ppt 老格式做二进制文本兜底提取，失败时提示转存 docx/pptx。
- RAG 链路：分块约 420 字（实测 embedding 模型 `BAAI/bge-large-zh-v1.5` 输入约 512 token 上限，600 字会被 400 拒绝）→ 批量向量化入库（`WuYu_kb_files` + `WuYu_kb_chunks`，建表 SQL 追加于 `Cheney_database.md` 第 6 次执行）→ 提问时余弦相似度取 Top-3 片段拼 prompt → `DeepSeek-V4-Flash` 生成回答。
- 控制台输出：问答时前端 `console.log` 打印 `WuYu_sentToModel` / `WuYu_receivedFromModel`，后端 Node 控制台同步打印（教师要求）；上传时后端打印向量化收发统计。
- 构建 2 个知识库文件：`kb_samples/WuYu_kb_product_faq.docx`（项目客服手册，python zipfile 手写 OOXML 生成，1430 字 5 块）与 `kb_samples/WuYu_kb_campus_service.txt`（云屿智能家居客服知识库，831 字 3 块），生成脚本 `kb_samples/WuYu_make_kb_files.py` 保留。
- 实测：docx/txt 上传入库成功；问台灯故障命中 txt 片段（Top 相似度 0.7339）回答准确；问项目端口命中 docx 片段（0.7394）回答"8325 + MySQL80"正确；问库外内容正确回复"知识库中暂无相关信息"；删除接口事务清理分块成功。

---

## 记录 11 · 时间：2026-11-26 14:02 | 大模型名称：腾讯混元 Hy

**提示词全文（阶段 10 · 完成剩余任务）：**

> @"C:/Users/yydj/Desktop/LLM应用设计-实验指导书.docx" @"C:/Users/yydj/Desktop/LLM应用设计-项目报告.doc" 完成剩余任务

**执行结果（追加记录）：**

- 解析两份文档，明确剩余任务 = 实验指导书课后 4 项 + 项目报告填写 + 规范差异补齐 + 源码/报告按"学号-姓名"命名提交。
- 按指导书规范把 `backend/.env` 的 LLM 变量名改为 `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL` / `LLM_EMBED_MODEL`；新建 `backend/config/WuYu_llm.js` 统一读取并兼容早期 `SILICONFLOW_*`，两个控制器改为引用配置模块，不再直接读 `process.env`。
- 在 `backend/routes/WuYu_api.js` 新增 `POST /api/ai/chat`（指导书标准路径，与 `/api/chat` 共用 `WuYu_chatController.WuYu_chat`）；`frontend/js/WuYu_chat.js`、`chat.html`、`index.html` 同步切换到该路径。
- 新建指导书点名记录文件 `yuanlei_prompt.md`、`backend/yuan_interface.md`、`backend/yuan_database.md`；本次同时向 `Cheney_*` 三份文件追加记录，两套命名并存。
- 重写 `readme.md`：补齐环境要求、启动步骤、`.env` 配置项表、功能清单、9 个接口清单、四层架构数据流、数据库重建、提交材料与安全说明。
- 真实调用硅基流动完成 4 组提示词/模型对比实测，形成 `WuYu_prompt_optimization.md`（≥100 字优化说明）：朴素提示词 1575 tokens / 32.77s 且编造内容，结构化提示词 259 tokens / 1.42s 且答案可溯源。
- 填写项目报告另存 `24001010921-吴宇.doc`；打包 `24001010921-吴宇.zip`；端到端验收后提交并推送 GitHub。
