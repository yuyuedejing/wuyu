<!-- 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-26 | 大模型：腾讯混元 Hy -->
# yuan_interface.md · 接口清单与变更记录（LLM 应用设计实验）

> 规则：每次创建或修改接口后**追加**记录：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间。
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。
> 服务端口 `8325`，接口前缀 `/api/`，支持所有跨域访问（`Access-Control-Allow-Origin: *`）。
> API Key 只在服务端 `backend/.env` 中读取，不出现在任何请求参数、响应体或前端代码里。

## 接口总览

| # | 接口路径 | 方法 | 功能 | 修改时间 |
| --- | --- | --- | --- | --- |
| 1 | `/api/ai/chat` | POST | **指导书标准路径**：多轮对话代理，转发 LLM | 2026-11-26 14:10（新增别名） |
| 2 | `/api/chat` | POST | 与 `/api/ai/chat` 等价的兼容路径 | 2026-11-23 13:58 |
| 3 | `/api/kb/upload` | POST | 知识库文件上传与向量化入库 | 2026-11-23 14:50 |
| 4 | `/api/kb/list` | GET | 知识库文件列表 | 2026-11-23 14:50 |
| 5 | `/api/kb/delete` | POST | 删除知识库文件及分块 | 2026-11-23 14:50 |
| 6 | `/api/kb/chat` | POST | 基于知识库的 RAG 问答 | 2026-11-23 14:50 |
| 7 | `/api/db/test` | POST | 数据库连接测试 | 2026-11-19 14:22 |
| 8 | `/api/news` | GET | 科技新闻列表 | 2026-11-19 14:22 |
| 9 | `/api/gallery` | GET | 图文列表 | 2026-11-19 14:22 |

---

## 记录 1 · `/api/ai/chat` · POST · 修改时间：2026-11-26 14:10

**功能**：实验指导书约定的标准数据流路径。后端从 `.env` 读取 `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL`，组装 `messages` 并转发至硅基流动 `/chat/completions`，把请求体与原始响应打印到 Node 控制台并返回给前端。与 `/api/chat` 共用 `WuYu_chatController.WuYu_chat`。

**请求参数（含示例）** `Content-Type: application/json`

```json
{
  "WuYu_messages": [
    { "role": "system", "content": "你是一个有用的助手" },
    { "role": "user", "content": "我叫吴宇，学号是 24001010921，请记住" },
    { "role": "assistant", "content": "好的，已记住。" },
    { "role": "user", "content": "我刚才说我叫什么名字？" }
  ]
}
```

`WuYu_messages` 为多轮对话数组，`role` 取值 `system / user / assistant`；历史消息按时间顺序累积，由此实现上下文。

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "WuYu_reply": "你叫吴宇。",
    "WuYu_model": "deepseek-ai/DeepSeek-V4-Flash",
    "WuYu_sentToModel": {
      "model": "deepseek-ai/DeepSeek-V4-Flash",
      "messages": [ { "role": "system", "content": "你是一个有用的助手" } ],
      "stream": false
    },
    "WuYu_receivedFromModel": {
      "id": "019a...",
      "choices": [ { "message": { "role": "assistant", "content": "你叫吴宇。" }, "finish_reason": "stop" } ],
      "usage": { "prompt_tokens": 62, "completion_tokens": 8, "total_tokens": 70 }
    }
  }
}
```

`WuYu_sentToModel` 是实际发给大模型的请求体，`WuYu_receivedFromModel` 是大模型原始返回；前端 `console.log` 打印这两项到浏览器控制台（教师取证要求），页面 JSON 框同步展示。

失败（消息为空 / 格式错误 / 密钥缺失 / 超时）：

```json
{ "code": 2, "msg": "消息列表 WuYu_messages 不能为空", "data": {} }
```

---

## 记录 2 · `/api/chat` · POST · 修改时间：2026-11-23 13:58

**功能与参数、响应同记录 1**（同一控制器的兼容路径）。示例请求：

```bash
curl -X POST http://localhost:8325/api/chat \
  -H "Content-Type: application/json" \
  -d '{"WuYu_messages":[{"role":"system","content":"你是一个有用的助手"},{"role":"user","content":"你好，请介绍一下你自己"}]}'
```

---

## 记录 3 · `/api/kb/upload` · POST · 修改时间：2026-11-23 14:50

**功能**：知识库文件上传。支持 `txt / md / docx / doc / pptx / ppt / pdf`（≤20MB），解析为纯文本 → 约 420 字分块（入库前截断 500 字兜底）→ 调用 `BAAI/bge-large-zh-v1.5` 批量向量化 → 事务写入 `WuYu_kb_files` 与 `WuYu_kb_chunks`。

**请求参数**：`multipart/form-data`，文件字段 `WuYu_file`。

```bash
curl -F "WuYu_file=@kb_samples/WuYu_kb_product_faq.docx" \
  http://localhost:8325/api/kb/upload
```

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "知识库文件上传并构建成功",
  "data": {
    "WuYu_file_id": 1,
    "WuYu_file_name": "WuYu_kb_product_faq.docx",
    "WuYu_file_type": "docx",
    "WuYu_file_size": 2645,
    "WuYu_chunk_count": 5,
    "WuYu_char_count": 1430
  }
}
```

失败（类型不支持 / 解析失败 / 文本过少 / 向量化失败）：`code=2` 或 `1`，`msg` 为具体原因。

---

## 记录 4 · `/api/kb/list` · GET · 修改时间：2026-11-23 14:50

**请求参数**：无。示例 `GET http://localhost:8325/api/kb/list`

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "知识库列表获取成功",
  "data": {
    "WuYu_total": 2,
    "WuYu_list": [
      { "WuYu_id": 2, "WuYu_file_name": "WuYu_kb_campus_service.txt", "WuYu_file_type": "txt", "WuYu_file_size": 1820, "WuYu_chunk_count": 3, "WuYu_char_count": 831, "WuYu_create_time": "2026-11-23 14:52:10" },
      { "WuYu_id": 1, "WuYu_file_name": "WuYu_kb_product_faq.docx", "WuYu_file_type": "docx", "WuYu_file_size": 2645, "WuYu_chunk_count": 5, "WuYu_char_count": 1430, "WuYu_create_time": "2026-11-23 14:51:36" }
    ]
  }
}
```

---

## 记录 5 · `/api/kb/delete` · POST · 修改时间：2026-11-23 14:50

**请求参数**

```json
{ "WuYu_file_id": 3 }
```

**响应格式**：成功 `{"code":0,"msg":"知识库文件已删除","data":{"WuYu_file_id":3}}`；文件不存在或参数为空 `code=2`。删除在事务中同时清理该文件的全部分块。

---

## 记录 6 · `/api/kb/chat` · POST · 修改时间：2026-11-23 14:50

**功能**：RAG 问答。问题向量化 → 与全部分块计算余弦相似度 → 取 Top-3 片段拼进提示词 → `DeepSeek-V4-Flash` 生成回答；知识库无相关内容时固定回复「知识库中暂无相关信息」。结构化 system prompt 与实测对比见根目录 `WuYu_prompt_optimization.md`。

**请求参数**

```json
{ "WuYu_question": "云屿智能台灯无法开机，应该怎么处理？" }
```

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "知识库问答成功",
  "data": {
    "WuYu_question": "云屿智能台灯无法开机，应该怎么处理？",
    "WuYu_reply": "根据知识库信息：1. 先用原装充电线充电 30 分钟后再尝试开机；2. 若仍无法开机，更换一条 5V/2A 的充电线测试；3. 以上两步都无效，说明电池或主板故障，请拨打售后热线申请返厂检测。",
    "WuYu_model": "deepseek-ai/DeepSeek-V4-Flash",
    "WuYu_retrieved": [
      { "WuYu_file_name": "WuYu_kb_campus_service.txt", "WuYu_chunk_index": 4, "WuYu_content": "【常见故障：台灯无法开机】……", "WuYu_score": 0.7339 }
    ],
    "WuYu_sentToModel": { "model": "deepseek-ai/DeepSeek-V4-Flash", "messages": [ { "role": "system", "content": "你是知识库智能客服助手……" }, { "role": "user", "content": "【参考资料】……【用户问题】……" } ], "stream": false },
    "WuYu_receivedFromModel": { "choices": [ { "message": { "role": "assistant", "content": "……" } } ], "usage": { "total_tokens": 259 } }
  }
}
```

`WuYu_retrieved` 为命中片段（含来源文件与相似度），页面标注引用来源。知识库为空或问题为空时 `code=2`。

---

## 记录 7 · `/api/db/test` · POST · 修改时间：2026-11-19 14:22

**请求参数** `Content-Type: application/json`

```json
{ "WuYu_username": "root", "WuYu_password": "见 backend/.env" }
```

**响应格式（含 JSON 示例）**

成功：
```json
{ "code": 0, "msg": "数据库连接成功", "data": { "WuYu_connected": true, "WuYu_user": "root@localhost", "WuYu_version": "8.0.30", "WuYu_database": "WuYu_portal" } }
```
失败：
```json
{ "code": 1, "msg": "数据库连接失败：Access denied for user 'root'@'localhost'", "data": {} }
```

---

## 记录 8 · `/api/news` · GET · 修改时间：2026-11-19 14:22

**请求参数**：无。示例 `GET http://localhost:8325/api/news`

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "科技新闻列表获取成功",
  "data": {
    "WuYu_total": 8,
    "WuYu_list": [
      { "WuYu_id": 1, "WuYu_title": "国产大模型端侧推理框架开源，手机可离线运行 7B 模型", "WuYu_summary": "新框架通过量化与算子融合把 7B 模型内存占用压到 4GB 以内……", "WuYu_source": "中国科学报", "WuYu_publish_time": "2026-11-18", "WuYu_image_url": "images/WuYu_01.svg" }
    ]
  }
}
```

---

## 记录 9 · `/api/gallery` · GET · 修改时间：2026-11-19 14:22

**请求参数**：无。示例 `GET http://localhost:8325/api/gallery`

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "WuYu_total": 8,
    "WuYu_list": [
      { "WuYu_id": 1, "WuYu_title": "液冷数据中心集群", "WuYu_image_url": "images/WuYu_01.svg", "WuYu_description": "单机柜功率密度提升至 40kW，浸没式液冷把 PUE 压到 1.15 以下。", "WuYu_category": "数据中心" }
    ]
  }
}
```

---

## 补充说明

- **跨域**：`app.js` 使用 `cors()` 并显式设置 `Access-Control-Allow-Origin: *`，OPTIONS 预检返回 204。
- **超时与错误码**：LLM / embedding 调用 60 秒超时（`AbortSignal.timeout`），错误统一映射为 `code=1/2/3` 与明确 `msg`；未知路径返回 `code=404`。
- **请求日志**：每次 LLM 调用，后端 Node 控制台打印「发送给大模型的数据」与「从大模型接收到的数据」；浏览器控制台由前端 `console.log` 同步打印。
- **安全**：前端不含任何密钥；`.env` 已被 `.gitignore` 排除，从未进入 git 提交记录。
- 同内容的历史记录亦保存在 `backend/Cheney_interface.md`，两套命名并存、内容一致。
