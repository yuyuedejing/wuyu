<!-- 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-26 | 大模型：腾讯混元 Hy -->
# 科技资讯门户 · LLM 应用设计

> 高级网页设计I / LLM应用设计（综合设计性实验，2 学时）
> 在已完成的全栈三级项目基础上，采用前后端分离架构接入大语言模型 API。

| 项目信息 | 内容 |
| --- | --- |
| **姓名 / 学号** | 吴宇 / 24001010921 |
| **项目名称** | 科技资讯门户 |
| **项目类别** | 自选 |
| **AI 应用方向** | 知识库管理（RAG）+ 基础 AI 聊天（多轮上下文） |
| **大模型服务** | 硅基流动 SiliconFlow：`deepseek-ai/DeepSeek-V4-Flash`；向量化 `BAAI/bge-large-zh-v1.5` |
| **AI 编程工具** | WorkBuddy（腾讯混元 Hy） |
| **技术栈** | 原生 HTML/CSS/JavaScript + Node.js / Express + MySQL 8.0 |
| **后端端口** | 8325，接口统一前缀 `/api/`，支持所有跨域访问 |
| **开发模式** | Vibe Coding（提示词驱动） |

## 一、环境要求

| 项 | 要求 |
| --- | --- |
| Node.js | **24 及以上**（本机 v26.13.1） |
| 数据库 | MySQL 8.0（本机服务名 `MySQL80`） |
| 包管理 | `cnpm i` 优先，失败或超时回退 `npm i` |
| 浏览器 | Chrome / Edge（F12 控制台用于取证） |
| 大模型 | 硅基流动账号 + API Key（新人免费额度） |
| 其它 | Git、Apifox / Postman（接口测试可选） |

## 二、目录结构

```
├─ AGENTS.md                 项目规则（AI 生成代码依据）
├─ SKILL.md                  GitHub Skill 仓库入口
├─ readme.md                 本文件
├─ 启动项目.bat              一键启动后端
├─ Cheney_prompt.md          提示词记录（全栈阶段规则，追加写入）
├─ yuanlei_prompt.md         提示词记录（本次实验指导书点名，追加写入）
├─ WuYu_prompt_optimization.md  系统提示词优化说明（≥100 字）
├─ frontend/
│  ├─ index.html             首页（canvas 动画 + 5 个功能入口）
│  ├─ database.html          数据库连接测试页
│  ├─ news.html              科技新闻列表页
│  ├─ gallery.html           图文列表页
│  ├─ chat.html              AI 聊天页（多轮上下文 + 控制台收发数据）
│  ├─ knowledge.html         知识库管理 / RAG 问答页
│  ├─ css/ js/ fonts/ images/  （8 张本地 SVG，零 CDN）
├─ backend/
│  ├─ app.js                 服务入口（8325 + 静态托管 + 跨域 + 统一 404）
│  ├─ .env                   数据库与 LLM 凭据（已 gitignore）
│  ├─ config/               连接池、统一响应、LLM 统一配置
│  ├─ routes/  controllers/  MVC 路由层与控制层
│  ├─ Cheney_interface.md / Cheney_database.md   全栈阶段记录（追加写入）
│  └─ yuan_interface.md / yuan_database.md       本次实验记录（可独立重建）
├─ kb_samples/               2 个知识库示例文件 + 生成脚本
└─ docs/index.html           GitHub Pages 纯静态展示页
```

## 三、启动步骤

1. **装依赖**：`cd backend` → `cnpm i`（失败则 `npm i`）。已含 express、cors、dotenv、mysql2、mammoth、jszip、pdf-parse、multer。
2. **配凭据**：按第四节填写 `backend/.env`（该文件已被 `.gitignore` 排除，不入库）。
3. **建数据库**：启动 MySQL 服务，按顺序执行 `backend/yuan_database.md`（或 `backend/Cheney_database.md`）中的全部 SQL 代码块，自动建库、建 4 张表并插入 16 条测试数据。
4. **起服务**：双击根目录 **`启动项目.bat`**，或在 `backend/` 下执行 `node app.js`。
5. **访问**：浏览器打开 **http://localhost:8325** ，首页可跳转全部功能页。
6. **构建知识库**（可选）：打开 `knowledge.html`，上传 `kb_samples/` 里的 docx 与 txt 两个文件，即可体验 RAG 问答。

## 四、配置项（backend/.env）

| 变量 | 说明 | 示例 |
| --- | --- | --- |
| `DB_USER` / `DB_PASSWORD` | MySQL 账号密码 | 见本机 `.env` |
| `DB_HOST` / `DB_NAME` | 主机 / 库名 | `localhost` / `WuYu_portal` |
| `PORT` | 后端端口 | `8325` |
| `LLM_API_KEY` | 硅基流动 API Key（**仅服务端**） | `sk-...` |
| `LLM_BASE_URL` | OpenAI 兼容端点 | `https://api.siliconflow.cn/v1` |
| `LLM_MODEL` | 对话模型 | `deepseek-ai/DeepSeek-V4-Flash` |
| `LLM_EMBED_MODEL` | 向量化模型 | `BAAI/bge-large-zh-v1.5` |

`backend/config/WuYu_llm.js` 统一读取以上 `LLM_*` 变量（并兼容项目早期 `SILICONFLOW_*` 命名），控制器不直接碰 `process.env`，密钥不会出现在前端、代码或 git 仓库中。

## 五、功能清单

| 模块 | 页面 | 说明 |
| --- | --- | --- |
| 首页 | `index.html` | 姓名/学号/项目名/类别 + canvas 动画 + 5 个导航入口 |
| 数据库测试 | `database.html` | 输入用户名密码实测 MySQL 连接，成功/失败均提示 |
| 科技新闻 | `news.html` | `/api/news` 读取 `WuYu_news` 8 条数据 |
| 图文列表 | `gallery.html` | `/api/gallery` 读取 `WuYu_gallery` 8 条数据 + 本地 SVG |
| AI 聊天 | `chat.html` | `/api/ai/chat` 多轮上下文，Enter 发送、Shift+Enter 换行、清空会话；浏览器与 Node 控制台均打印发送/接收数据 |
| 知识库 RAG | `knowledge.html` | 上传（doc/docx/ppt/pptx/pdf/txt/md）、解析分块、向量化入库、文件列表与删除、Top-3 检索问答与命中片段展示 |

## 六、接口清单

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/ai/chat` | POST | **指导书标准路径**：多轮对话代理，转发 LLM |
| `/api/chat` | POST | 与上者等价的兼容路径（同一控制器） |
| `/api/kb/upload` | POST | 知识库文件上传（`multipart/form-data`，字段 `WuYu_file`，≤20MB） |
| `/api/kb/list` | GET | 知识库文件列表 |
| `/api/kb/delete` | POST | 删除文件及其全部分块（事务） |
| `/api/kb/chat` | POST | RAG 问答（检索 Top-3 → 生成回答 → 返回命中片段） |
| `/api/db/test` | POST | 数据库连接测试 |
| `/api/news` | GET | 科技新闻列表 |
| `/api/gallery` | GET | 图文列表 |

完整请求/响应 JSON 示例见 `backend/yuan_interface.md` 与 `backend/Cheney_interface.md`。

## 七、系统架构与数据流

```
浏览器页面  →  fetch('/api/ai/chat')  →  Express 中间层（校验 / 拼提示词 / 转发 / 日志）
           →  硅基流动 LLM API  →  返回文本或向量  →  前端渲染 + MySQL 持久化 + 控制台留证
```

| 层次 | 职责 | 技术实现 |
| --- | --- | --- |
| 表现层 | 页面渲染、人机交互、输入校验 | 原生 HTML/CSS/JS，零第三方库 |
| 中间层 | 保管 API Key、请求转发、跨域、统一响应、日志 | Node.js + Express + dotenv |
| 模型服务层 | 文本生成、向量化 | 硅基流动 LLM API |
| 数据层 | 新闻/图文/知识库文档与向量持久化 | MySQL 8.0（`WuYu_portal`） |

## 八、数据库重建

`backend/yuan_database.md` 与 `backend/Cheney_database.md` 均按执行顺序记录了全部建表 SQL 与测试数据 INSERT，仅凭其中任一文件即可在新机器完整重建 `WuYu_portal`（4 张表、16 条业务数据）。知识库两张表的内容由上传接口动态写入。

## 九、记录文件说明

项目前后两阶段老师给的命名不同，**两套都保留、都按规则追加**：

- 全栈阶段规则：`Cheney_prompt.md`、`backend/Cheney_interface.md`、`backend/Cheney_database.md`
- 本次实验指导书点名：`yuanlei_prompt.md`、`backend/yuan_interface.md`、`backend/yuan_database.md`

## 十、GitHub Skill 仓库与在线页面

| 项 | 内容 |
| --- | --- |
| **Skill 入口** | 根目录 `SKILL.md`（YAML frontmatter + 项目结构、接口、启动与约定） |
| **GitHub 仓库** | https://github.com/yuyuedejing/wuyu （Public，SSH 公钥推送，走 `ssh.github.com:443`） |
| **在线展示页** | https://yuyuedejing.github.io/wuyu/ |
| **Pages 设置** | Settings → Pages → Deploy from a branch → Branch `main`、Folder `/docs` |

`docs/index.html` 是零外部依赖的纯静态展示页。**GitHub Pages 只托管静态文件**，在线页里的 `/api/` 接口不可用；完整功能请本地 `http://localhost:8325` 运行。

## 十一、提交材料

| 文件 | 说明 |
| --- | --- |
| `24001010921-吴宇.doc` | 项目报告（按桌面模板填写） |
| `24001010921-吴宇.zip` | 源码压缩包（排除 `node_modules/`、`.env`、`.git/`、`.workbuddy/`、临时文件） |
| 截图 3 张 | AI 应用截图、发送给 LLM 的提示词截图（控制台）、收到的 LLM 信息截图（控制台） |

截图取证方式：打开 `chat.html` → **先按 F12**，开发者工具停靠右侧 → 进行 3 轮以上能体现上下文的对话 → Console 会打印 `[WuYu_chat] 发送给大模型的数据` 与 `[WuYu_chat] 从大模型接收到的数据` → `Win+Shift+S` 截整个窗口。

## 十二、安全说明

- `.env`、`node_modules/`、`.workbuddy/`（含本地工作日志）均已被 `.gitignore` 排除，不会推到公开仓库。
- API Key 只存在于服务端 `.env`；前端页面、记录文件、git 提交记录中均不含密钥。
- 所有接口支持跨域（`Access-Control-Allow-Origin: *`），有 60 秒超时控制与统一错误码映射。
