<!-- 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-19 | 大模型：腾讯混元 Hy -->
# Cheney_interface.md · 接口变更记录

> 规则：每次创建或修改接口后**追加**记录，禁止覆盖已有内容。
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 成功，非 0 失败。
> 服务端口：`8325`，接口前缀：`/api/`，支持所有跨域访问。

---

## 记录 1 · 修改时间：2026-11-19 14:22

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/db/test` |
| **HTTP 方法** | `POST` |
| **功能** | 用页面填写的用户名与密码实测 MySQL 连接，成功与失败均返回明确提示 |

**请求参数（含示例）**

```json
{
  "WuYu_username": "root",
  "WuYu_password": "123456"
}
```
`Content-Type: application/json`

**响应格式（含 JSON 示例）**

成功：
```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "WuYu_connected": true,
    "WuYu_user": "root@localhost",
    "WuYu_version": "8.0.30",
    "WuYu_database": "WuYu_portal"
  }
}
```

失败（密码错误或用户名缺失）：
```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost'",
  "data": {}
}
```

---

## 记录 2 · 修改时间：2026-11-19 14:22

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/news` |
| **HTTP 方法** | `GET` |
| **功能** | 查询 `WuYu_news` 表全部科技新闻，按发布时间倒序 |

**请求参数（含示例）**：无参数。示例请求 `GET http://localhost:8325/api/news`

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "科技新闻列表获取成功",
  "data": {
    "WuYu_total": 8,
    "WuYu_list": [
      {
        "WuYu_id": 1,
        "WuYu_title": "国产大模型端侧推理框架开源，手机可离线运行 7B 模型",
        "WuYu_summary": "新框架通过量化与算子融合把 7B 模型内存占用压到 4GB 以内……",
        "WuYu_source": "中国科学报",
        "WuYu_publish_time": "2026-11-18",
        "WuYu_image_url": "images/WuYu_01.svg"
      }
    ]
  }
}
```
失败时 `code` 为 1，`msg` 为具体错误，`data` 为 `{}`。

---

## 记录 3 · 修改时间：2026-11-19 14:22

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/gallery` |
| **HTTP 方法** | `GET` |
| **功能** | 查询 `WuYu_gallery` 表全部图文数据，按主键升序 |

**请求参数（含示例）**：无参数。示例请求 `GET http://localhost:8325/api/gallery`

**响应格式（含 JSON 示例）**

```json
{
  "code": 0,
  "msg": "图文列表获取成功",
  "data": {
    "WuYu_total": 8,
    "WuYu_list": [
      {
        "WuYu_id": 1,
        "WuYu_title": "液冷数据中心集群",
        "WuYu_image_url": "images/WuYu_01.svg",
        "WuYu_description": "单机柜功率密度提升至 40kW，浸没式液冷把 PUE 压到 1.15 以下。",
        "WuYu_category": "数据中心"
      }
    ]
  }
}
```
失败时 `code` 为 1，`msg` 为具体错误，`data` 为 `{}`。

---

## 记录 4 · 修改时间：2026-11-23 14:00

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/chat` |
| **HTTP 方法** | `POST` |
| **功能** | AI 聊天代理：后端接收前端对话消息，转发到硅基流动大模型 `deepseek-ai/DeepSeek-V4-Flash`，返回模型回复；API Key 仅从 `backend/.env` 读取（`SILICONFLOW_API_KEY`），不会出现在代码、记录文件或前端页面中 |

**请求参数（含示例）**

```json
{
  "WuYu_messages": [
    { "role": "system", "content": "你是一个有用的助手" },
    { "role": "user", "content": "你好，请介绍一下你自己" }
  ]
}
```
`Content-Type: application/json`；`WuYu_messages` 为多轮对话数组，`role` 取值 `system / user / assistant`。

**响应格式（含 JSON 示例）**

成功：
```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "WuYu_reply": "你好！我是一个 AI 助手……",
    "WuYu_model": "deepseek-ai/DeepSeek-V4-Flash",
    "WuYu_sentToModel": { "model": "deepseek-ai/DeepSeek-V4-Flash", "messages": [ ... ], "stream": false },
    "WuYu_receivedFromModel": { "id": " ... ", "choices": [ { "message": { "role": "assistant", "content": " ... " } } ], "usage": { ... } }
  }
}
```
`WuYu_sentToModel` 是实际发送给大模型的请求体，`WuYu_receivedFromModel` 是大模型返回的原始数据；前端把这两项 `console.log` 到浏览器控制台（教师要求），页面同时展示。后端 Node 控制台也会打印这两份数据。

失败（消息为空 / 格式错误 / 密钥缺失 / 调用超时或异常）：
```json
{
  "code": 1,
  "msg": "大模型接口调用失败：……",
  "data": {}
}
```

---

## 记录 5 · 修改时间：2026-11-23 14:55

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/kb/upload` |
| **HTTP 方法** | `POST`（multipart/form-data） |
| **功能** | 知识库文件上传：接收本地文件（txt/md/doc/docx/ppt/pptx/pdf，≤20MB），解析为纯文本、分块（约 420 字/块）、调用 `BAAI/bge-large-zh-v1.5` 向量化，事务写入 `WuYu_kb_files` 与 `WuYu_kb_chunks` |

**请求参数**：表单字段 `WuYu_file`（文件）。`curl -F "WuYu_file=@xxx.docx" http://localhost:8325/api/kb/upload`

**响应格式（含 JSON 示例）**

成功：
```json
{
  "code": 0,
  "msg": "知识库文件上传并构建成功",
  "data": {
    "WuYu_file_id": 2,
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

## 记录 6 · 修改时间：2026-11-23 14:55

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/kb/list` |
| **HTTP 方法** | `GET` |
| **功能** | 知识库文件列表（含分块数、字符数、上传时间），按 ID 倒序 |

**请求参数**：无。

**响应格式**：`data.WuYu_list` 为文件数组（`WuYu_id / WuYu_file_name / WuYu_file_type / WuYu_file_size / WuYu_chunk_count / WuYu_char_count / WuYu_create_time`），`data.WuYu_total` 为总数。

---

## 记录 7 · 修改时间：2026-11-23 14:55

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/kb/delete` |
| **HTTP 方法** | `POST` |
| **功能** | 删除指定知识库文件及其全部分块（事务） |

**请求参数**
```json
{ "WuYu_file_id": 3 }
```

**响应格式**：成功 `{"code":0,"msg":"知识库文件已删除","data":{"WuYu_file_id":3}}`；文件不存在或参数为空时 `code=2`。

---

## 记录 8 · 修改时间：2026-11-23 14:55

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/kb/chat` |
| **HTTP 方法** | `POST` |
| **功能** | 基于知识库的 RAG 问答：问题向量化 → 与全部分块计算余弦相似度 → 取 Top-3 片段作为参考资料 → 调用 `deepseek-ai/DeepSeek-V4-Flash` 生成回答；知识库无相关内容时回复"知识库中暂无相关信息" |

**请求参数**
```json
{ "WuYu_question": "云屿智能台灯无法开机，应该怎么处理？" }
```

**响应格式（含 JSON 示例）**

成功：
```json
{
  "code": 0,
  "msg": "知识库问答成功",
  "data": {
    "WuYu_question": "……",
    "WuYu_reply": "根据云屿智能台灯的使用说明……",
    "WuYu_model": "deepseek-ai/DeepSeek-V4-Flash",
    "WuYu_retrieved": [
      { "WuYu_file_name": "WuYu_kb_campus_service.txt", "WuYu_chunk_index": 4, "WuYu_content": "……", "WuYu_score": 0.7339 }
    ],
    "WuYu_sentToModel": { "model": "deepseek-ai/DeepSeek-V4-Flash", "messages": [ system：知识库客服提示词, user：参考资料+问题 ], "stream": false },
    "WuYu_receivedFromModel": { "choices": [ { "message": { "role": "assistant", "content": "……" } } ], "usage": { ... } }
  }
}
```
`WuYu_sentToModel` / `WuYu_receivedFromModel` 由前端 `console.log` 输出到浏览器控制台（教师要求），页面 JSON 框同步展示；后端 Node 控制台同样打印。知识库为空或问题为空时 `code=2`。

---

## 记录 9 · 修改时间：2026-11-26 14:10

| 项目 | 内容 |
| --- | --- |
| **接口路径** | `/api/ai/chat`（新增，实验指导书标准数据流路径） |
| **HTTP 方法** | `POST` |
| **功能** | 与 `/api/chat` 完全等价的多轮对话代理，共用 `WuYu_chatController.WuYu_chat`；`frontend/js/WuYu_chat.js` 已切换到此路径。后端从 `.env` 读取 `LLM_API_KEY` / `LLM_BASE_URL` / `LLM_MODEL`（经 `config/WuYu_llm.js` 统一读取），转发硅基流动 `/chat/completions` |

**请求参数（含示例）**：同记录 4 的 `WuYu_messages` 多轮对话数组，`role` 为 `system / user / assistant`，历史消息按序累积实现上下文。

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

**响应格式（含 JSON 示例）**：同记录 4，成功 `code=0`，`data` 含 `WuYu_reply`、`WuYu_model`、`WuYu_sentToModel`、`WuYu_receivedFromModel`；失败 `code=2/3`。

```json
{
  "code": 0,
  "msg": "对话成功",
  "data": {
    "WuYu_reply": "你叫吴宇。",
    "WuYu_model": "deepseek-ai/DeepSeek-V4-Flash",
    "WuYu_sentToModel": { "model": "deepseek-ai/DeepSeek-V4-Flash", "messages": [], "stream": false },
    "WuYu_receivedFromModel": { "choices": [ { "message": { "role": "assistant", "content": "你叫吴宇。" } } ], "usage": { "total_tokens": 70 } }
  }
}
```

`curl` 示例：`curl -X POST http://localhost:8325/api/ai/chat -H "Content-Type: application/json" -d '{"WuYu_messages":[{"role":"user","content":"你好"}]}'`

> 本次同时新增 `backend/config/WuYu_llm.js` 统一 LLM 配置模块，并在 `backend/yuan_interface.md` 建立指导书点名的完整接口清单；本次**未改动数据库表结构**。
