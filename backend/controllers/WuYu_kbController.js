/* 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-23 | 大模型：腾讯混元 Hy */
const WuYu_pool = require('../config/WuYu_db');
const WuYu_response = require('../config/WuYu_response');
const WuYu_mammoth = require('mammoth');
const WuYu_jszip = require('jszip');
const WuYu_pdfParse = require('pdf-parse');
const WuYu_multer = require('multer');

/* ============ 内部工具：解析 / 分块 / 向量化 / 检索 / 调用大模型 ============ */

/* 文件类型白名单 */
const WuYu_allowedTypes = ['txt', 'md', 'docx', 'doc', 'pptx', 'ppt', 'pdf'];

/* multer 上传中间件：内存暂存，单文件字段 WuYu_file，上限 20MB */
const WuYu_upload = WuYu_multer({
  storage: WuYu_multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
}).single('WuYu_file');

function WuYu_uploadMiddleware(WuYu_req, WuYu_res, WuYu_next) {
  WuYu_upload(WuYu_req, WuYu_res, function (WuYu_err) {
    if (WuYu_err) {
      const WuYu_msg = WuYu_err.code === 'LIMIT_FILE_SIZE'
        ? '文件超过 20MB 上限'
        : '上传失败：' + WuYu_err.message;
      return WuYu_response.WuYu_sendFail(WuYu_res, WuYu_msg, 2);
    }
    WuYu_next();
  });
}

/* 解析 PPTX：解压后按幻灯片顺序提取 <a:t> 文本 */
async function WuYu_parsePptx(WuYu_buf) {
  const WuYu_zip = await WuYu_jszip.loadAsync(WuYu_buf);
  const WuYu_slideNames = Object.keys(WuYu_zip.files)
    .filter(function (WuYu_name) { return /^ppt\/slides\/slide\d+\.xml$/.test(WuYu_name); })
    .sort(function (WuYu_a, WuYu_b) {
      return parseInt(WuYu_a.match(/(\d+)\.xml$/)[1], 10) - parseInt(WuYu_b.match(/(\d+)\.xml$/)[1], 10);
    });
  const WuYu_parts = [];
  for (let WuYu_i = 0; WuYu_i < WuYu_slideNames.length; WuYu_i++) {
    const WuYu_xml = await WuYu_zip.files[WuYu_slideNames[WuYu_i]].async('string');
    const WuYu_texts = [];
    const WuYu_re = /<a:t>([^<]*)<\/a:t>/g;
    let WuYu_match = WuYu_re.exec(WuYu_xml);
    while (WuYu_match) {
      if (WuYu_match[1].trim() !== '') {
        WuYu_texts.push(WuYu_match[1]
          .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&'));
      }
      WuYu_match = WuYu_re.exec(WuYu_xml);
    }
    if (WuYu_texts.length > 0) {
      WuYu_parts.push('【幻灯片 ' + (WuYu_i + 1) + '】' + WuYu_texts.join(' '));
    }
  }
  return WuYu_parts.join('\n\n');
}

/* 老 .doc / .ppt 二进制兜底提取：OLE2 复合文档，正文多为 UTF-16LE 存储 */
function WuYu_extractLegacyText(WuYu_buf) {
  const WuYu_parts = [];
  const WuYu_reCn = /[\u4e00-\u9fa5][\u4e00-\u9fa5A-Za-z0-9，。！？、；：（）""''\s]{10,}/g;
  const WuYu_utf16 = WuYu_buf.toString('utf16le');
  (WuYu_utf16.match(WuYu_reCn) || []).forEach(function (WuYu_seg) {
    const WuYu_text = WuYu_seg.replace(/\s+/g, ' ').trim();
    if (WuYu_text.length >= 10) { WuYu_parts.push(WuYu_text); }
  });
  const WuYu_reEn = /[A-Za-z][A-Za-z0-9 ,.:;'"()\-]{24,}/g;
  (WuYu_buf.toString('latin1').match(WuYu_reEn) || []).forEach(function (WuYu_seg) {
    const WuYu_text = WuYu_seg.replace(/\s+/g, ' ').trim();
    if (WuYu_text.length >= 25) { WuYu_parts.push(WuYu_text); }
  });
  return WuYu_parts.join('\n');
}

/* 按扩展名分派解析器，返回纯文本 */
async function WuYu_parseFile(WuYu_buf, WuYu_type) {
  if (WuYu_type === 'txt' || WuYu_type === 'md') {
    return WuYu_buf.toString('utf8');
  }
  if (WuYu_type === 'docx') {
    const WuYu_result = await WuYu_mammoth.extractRawText({ buffer: WuYu_buf });
    return WuYu_result.value || '';
  }
  if (WuYu_type === 'pptx') {
    return await WuYu_parsePptx(WuYu_buf);
  }
  if (WuYu_type === 'pdf') {
    const WuYu_result = await WuYu_pdfParse(WuYu_buf);
    return WuYu_result.text || '';
  }
  if (WuYu_type === 'doc' || WuYu_type === 'ppt') {
    return WuYu_extractLegacyText(WuYu_buf);
  }
  return '';
}

/* 分块：先按空行分段，再累积成约 420 字的块（embedding 模型 bge-large-zh-v1.5 输入上限约 512 token） */
function WuYu_chunkText(WuYu_text) {
  const WuYu_paras = WuYu_text.split(/\n\s*\n/).map(function (WuYu_p) {
    return WuYu_p.replace(/[ \t]+/g, ' ').replace(/\n+/g, '\n').trim();
  }).filter(function (WuYu_p) { return WuYu_p !== ''; });

  const WuYu_chunks = [];
  let WuYu_current = '';
  for (let WuYu_i = 0; WuYu_i < WuYu_paras.length; WuYu_i++) {
    const WuYu_para = WuYu_paras[WuYu_i];
    if ((WuYu_current + '\n' + WuYu_para).length > 420 && WuYu_current !== '') {
      WuYu_chunks.push(WuYu_current);
      WuYu_current = WuYu_para.length > 420 ? WuYu_para.slice(0, 420) : WuYu_para;
    } else {
      WuYu_current = WuYu_current === '' ? WuYu_para : WuYu_current + '\n' + WuYu_para;
    }
  }
  if (WuYu_current !== '') { WuYu_chunks.push(WuYu_current); }
  return WuYu_chunks.filter(function (WuYu_chunk) { return WuYu_chunk.length >= 10; });
}

/* 调用硅基流动 embeddings 接口（每批最多 16 条），返回向量数组 */
async function WuYu_getEmbeddings(WuYu_texts) {
  const WuYu_apiKey = process.env.SILICONFLOW_API_KEY || '';
  const WuYu_baseUrl = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const WuYu_model = process.env.SILICONFLOW_EMBED_MODEL || 'BAAI/bge-large-zh-v1.5';
  if (!WuYu_apiKey) { throw new Error('服务器未配置 SILICONFLOW_API_KEY'); }

  const WuYu_vectors = [];
  for (let WuYu_start = 0; WuYu_start < WuYu_texts.length; WuYu_start += 16) {
    /* 输入截断到 500 字符，兜底防止超过 embedding 模型 token 上限 */
    const WuYu_batch = WuYu_texts.slice(WuYu_start, WuYu_start + 16).map(function (WuYu_t) {
      return String(WuYu_t).slice(0, 500);
    });
    const WuYu_res = await fetch(WuYu_baseUrl + '/embeddings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + WuYu_apiKey
      },
      body: JSON.stringify({ model: WuYu_model, input: WuYu_batch }),
      signal: AbortSignal.timeout(60000)
    });
    const WuYu_json = await WuYu_res.json();
    if (!WuYu_res.ok) {
      const WuYu_errText = WuYu_json && WuYu_json.error && WuYu_json.error.message ? WuYu_json.error.message : ('HTTP ' + WuYu_res.status);
      throw new Error('向量化接口调用失败：' + WuYu_errText);
    }
    const WuYu_sorted = (WuYu_json.data || []).slice().sort(function (WuYu_a, WuYu_b) { return WuYu_a.index - WuYu_b.index; });
    WuYu_sorted.forEach(function (WuYu_item) { WuYu_vectors.push(WuYu_item.embedding); });
  }
  return WuYu_vectors;
}

/* 调用硅基流动 chat 接口（与 /api/chat 同款逻辑） */
async function WuYu_callChatModel(WuYu_requestBody) {
  const WuYu_apiKey = process.env.SILICONFLOW_API_KEY || '';
  const WuYu_baseUrl = (process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  if (!WuYu_apiKey) { throw new Error('服务器未配置 SILICONFLOW_API_KEY'); }

  const WuYu_res = await fetch(WuYu_baseUrl + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + WuYu_apiKey
    },
    body: JSON.stringify(WuYu_requestBody),
    signal: AbortSignal.timeout(90000)
  });
  const WuYu_json = await WuYu_res.json();
  if (!WuYu_res.ok) {
    const WuYu_errText = WuYu_json && WuYu_json.error && WuYu_json.error.message ? WuYu_json.error.message : ('HTTP ' + WuYu_res.status);
    throw new Error('大模型接口调用失败：' + WuYu_errText);
  }
  return WuYu_json;
}

/* 余弦相似度 */
function WuYu_cosine(WuYu_a, WuYu_b) {
  let WuYu_dot = 0, WuYu_na = 0, WuYu_nb = 0;
  const WuYu_len = Math.min(WuYu_a.length, WuYu_b.length);
  for (let WuYu_i = 0; WuYu_i < WuYu_len; WuYu_i++) {
    WuYu_dot += WuYu_a[WuYu_i] * WuYu_b[WuYu_i];
    WuYu_na += WuYu_a[WuYu_i] * WuYu_a[WuYu_i];
    WuYu_nb += WuYu_b[WuYu_i] * WuYu_b[WuYu_i];
  }
  if (WuYu_na === 0 || WuYu_nb === 0) { return 0; }
  return WuYu_dot / (Math.sqrt(WuYu_na) * Math.sqrt(WuYu_nb));
}

/* ============ 接口 1：POST /api/kb/upload 上传并构建知识库 ============ */
async function WuYu_uploadFile(WuYu_req, WuYu_res) {
  if (!WuYu_req.file) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '请选择要上传的文件（字段名 WuYu_file）', 2);
  }
  const WuYu_file = WuYu_req.file;
  const WuYu_fileName = WuYu_file.originalname;
  const WuYu_type = (WuYu_fileName.split('.').pop() || '').toLowerCase();
  const WuYu_size = WuYu_file.size;

  if (WuYu_allowedTypes.indexOf(WuYu_type) < 0) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '不支持的文件类型 .' + WuYu_type + '（支持：txt / md / doc / docx / ppt / pptx / pdf）', 2);
  }

  let WuYu_text = '';
  try {
    WuYu_text = (await WuYu_parseFile(WuYu_file.buffer, WuYu_type)).trim();
  } catch (WuYu_error) {
    console.error('[WuYu_kb_upload] 解析失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '文件解析失败：' + WuYu_error.message + '（doc/ppt 老格式建议另存为 docx/pptx 后重试）', 1);
  }

  if (WuYu_text.length < 30) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '解析出的文本过少（' + WuYu_text.length + ' 字），无法构建知识库；doc/ppt 老格式建议另存为 docx/pptx', 1);
  }

  const WuYu_chunks = WuYu_chunkText(WuYu_text);
  if (WuYu_chunks.length === 0) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '有效分块为 0，无法构建知识库', 1);
  }

  let WuYu_vectors = [];
  try {
    console.log('[WuYu_kb_upload] 发送给向量化模型的数据: { model: "' + (process.env.SILICONFLOW_EMBED_MODEL || 'BAAI/bge-large-zh-v1.5') + '", input: [' + WuYu_chunks.length + ' 个文本块], stream: false }');
    WuYu_vectors = await WuYu_getEmbeddings(WuYu_chunks);
    console.log('[WuYu_kb_upload] 从向量化模型接收到的数据: ' + WuYu_vectors.length + ' 个向量，维度 ' + (WuYu_vectors[0] ? WuYu_vectors[0].length : 0));
  } catch (WuYu_error) {
    console.error('[WuYu_kb_upload] 向量化失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '向量化失败：' + WuYu_error.message, 1);
  }

  try {
    const WuYu_conn = await WuYu_pool.getConnection();
    try {
      await WuYu_conn.beginTransaction();
      const [WuYu_fileResult] = await WuYu_conn.query(
        'INSERT INTO WuYu_kb_files (WuYu_file_name, WuYu_file_type, WuYu_file_size, WuYu_chunk_count, WuYu_char_count) VALUES (?,?,?,?,?)',
        [WuYu_fileName, WuYu_type, WuYu_size, WuYu_chunks.length, WuYu_text.length]
      );
      const WuYu_fileId = WuYu_fileResult.insertId;
      for (let WuYu_i = 0; WuYu_i < WuYu_chunks.length; WuYu_i++) {
        await WuYu_conn.query(
          'INSERT INTO WuYu_kb_chunks (WuYu_file_id, WuYu_chunk_index, WuYu_content, WuYu_embedding) VALUES (?,?,?,?)',
          [WuYu_fileId, WuYu_i, WuYu_chunks[WuYu_i], JSON.stringify(WuYu_vectors[WuYu_i])]
        );
      }
      await WuYu_conn.commit();
      console.log('[WuYu_kb_upload] 入库成功:', WuYu_fileName, '| 分块', WuYu_chunks.length, '| 字符', WuYu_text.length);
      return WuYu_response.WuYu_sendOk(WuYu_res, {
        WuYu_file_id: WuYu_fileId,
        WuYu_file_name: WuYu_fileName,
        WuYu_file_type: WuYu_type,
        WuYu_file_size: WuYu_size,
        WuYu_chunk_count: WuYu_chunks.length,
        WuYu_char_count: WuYu_text.length
      }, '知识库文件上传并构建成功');
    } catch (WuYu_error) {
      await WuYu_conn.rollback();
      throw WuYu_error;
    } finally {
      WuYu_conn.release();
    }
  } catch (WuYu_error) {
    console.error('[WuYu_kb_upload] 入库失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '知识库入库失败：' + WuYu_error.message, 1);
  }
}

/* ============ 接口 2：GET /api/kb/list 知识库文件列表 ============ */
async function WuYu_listFiles(WuYu_req, WuYu_res) {
  try {
    const [WuYu_rows] = await WuYu_pool.query(
      'SELECT WuYu_id, WuYu_file_name, WuYu_file_type, WuYu_file_size, WuYu_chunk_count, WuYu_char_count, WuYu_create_time FROM WuYu_kb_files ORDER BY WuYu_id DESC'
    );
    console.log('[WuYu_kb_list] 知识库文件数:', WuYu_rows.length);
    return WuYu_response.WuYu_sendOk(WuYu_res, {
      WuYu_list: WuYu_rows,
      WuYu_total: WuYu_rows.length
    }, '知识库文件列表获取成功');
  } catch (WuYu_error) {
    console.error('[WuYu_kb_list] 查询失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '知识库列表查询失败：' + WuYu_error.message, 1);
  }
}

/* ============ 接口 3：POST /api/kb/delete 删除知识库文件及其分块 ============ */
async function WuYu_deleteFile(WuYu_req, WuYu_res) {
  const WuYu_fileId = (WuYu_req.body || {}).WuYu_file_id;
  if (!WuYu_fileId || isNaN(Number(WuYu_fileId))) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '参数 WuYu_file_id 不能为空', 2);
  }
  try {
    const [WuYu_rows] = await WuYu_pool.query('SELECT WuYu_file_name FROM WuYu_kb_files WHERE WuYu_id = ?', [Number(WuYu_fileId)]);
    if (WuYu_rows.length === 0) {
      return WuYu_response.WuYu_sendFail(WuYu_res, '知识库文件不存在（id=' + WuYu_fileId + '）', 2);
    }
    const WuYu_conn = await WuYu_pool.getConnection();
    try {
      await WuYu_conn.beginTransaction();
      await WuYu_conn.query('DELETE FROM WuYu_kb_chunks WHERE WuYu_file_id = ?', [Number(WuYu_fileId)]);
      await WuYu_conn.query('DELETE FROM WuYu_kb_files WHERE WuYu_id = ?', [Number(WuYu_fileId)]);
      await WuYu_conn.commit();
    } catch (WuYu_error) {
      await WuYu_conn.rollback();
      throw WuYu_error;
    } finally {
      WuYu_conn.release();
    }
    console.log('[WuYu_kb_delete] 已删除知识库文件:', WuYu_rows[0].WuYu_file_name);
    return WuYu_response.WuYu_sendOk(WuYu_res, { WuYu_file_id: Number(WuYu_fileId) }, '知识库文件已删除');
  } catch (WuYu_error) {
    console.error('[WuYu_kb_delete] 删除失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '删除失败：' + WuYu_error.message, 1);
  }
}

/* ============ 接口 4：POST /api/kb/chat 基于知识库的 RAG 问答 ============ */
async function WuYu_askQuestion(WuYu_req, WuYu_res) {
  const WuYu_question = ((WuYu_req.body || {}).WuYu_question || '').trim();
  const WuYu_topK = 3;
  if (!WuYu_question) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '问题 WuYu_question 不能为空', 2);
  }

  let WuYu_rows = [];
  try {
    [WuYu_rows] = await WuYu_pool.query(
      'SELECT c.WuYu_file_id, c.WuYu_chunk_index, c.WuYu_content, c.WuYu_embedding, f.WuYu_file_name FROM WuYu_kb_chunks c JOIN WuYu_kb_files f ON c.WuYu_file_id = f.WuYu_id'
    );
  } catch (WuYu_error) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '知识库查询失败：' + WuYu_error.message, 1);
  }
  if (WuYu_rows.length === 0) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '知识库为空，请先上传文件', 2);
  }

  let WuYu_questionVector = [];
  try {
    const WuYu_vectors = await WuYu_getEmbeddings([WuYu_question]);
    WuYu_questionVector = WuYu_vectors[0];
  } catch (WuYu_error) {
    console.error('[WuYu_kb_chat] 问题向量化失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '问题向量化失败：' + WuYu_error.message, 1);
  }

  const WuYu_scored = WuYu_rows.map(function (WuYu_row) {
    let WuYu_vec = [];
    try { WuYu_vec = JSON.parse(WuYu_row.WuYu_embedding); } catch (WuYu_e) { WuYu_vec = []; }
    return {
      WuYu_file_name: WuYu_row.WuYu_file_name,
      WuYu_chunk_index: WuYu_row.WuYu_chunk_index,
      WuYu_content: WuYu_row.WuYu_content,
      WuYu_score: WuYu_cosine(WuYu_questionVector, WuYu_vec)
    };
  }).sort(function (WuYu_a, WuYu_b) { return WuYu_b.WuYu_score - WuYu_a.WuYu_score; })
    .slice(0, WuYu_topK);

  const WuYu_reference = WuYu_scored.map(function (WuYu_item, WuYu_i) {
    return '[片段' + (WuYu_i + 1) + '｜来源：' + WuYu_item.WuYu_file_name + '｜相似度 ' + WuYu_item.WuYu_score.toFixed(4) + ']\n' + WuYu_item.WuYu_content;
  }).join('\n\n');

  const WuYu_requestBody = {
    model: process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
    messages: [
      { role: 'system', content: '你是知识库智能客服助手。请仅根据【参考资料】回答用户问题，不要编造资料之外的内容；若参考资料与问题无关，请直接回答“知识库中暂无相关信息”。回答用中文，简洁准确。' },
      { role: 'user', content: '【参考资料】\n' + WuYu_reference + '\n\n【用户问题】\n' + WuYu_question }
    ],
    stream: false
  };

  console.log('[WuYu_kb_chat] 发送给大模型的数据:', JSON.stringify(WuYu_requestBody));

  try {
    const WuYu_apiJson = await WuYu_callChatModel(WuYu_requestBody);
    console.log('[WuYu_kb_chat] 从大模型接收到的数据:', JSON.stringify(WuYu_apiJson));
    const WuYu_choice = WuYu_apiJson.choices && WuYu_apiJson.choices[0] ? WuYu_apiJson.choices[0] : null;
    const WuYu_reply = WuYu_choice && WuYu_choice.message && typeof WuYu_choice.message.content === 'string' ? WuYu_choice.message.content : '';
    if (!WuYu_reply) {
      return WuYu_response.WuYu_sendFail(WuYu_res, '大模型未返回有效回复', 1);
    }
    return WuYu_response.WuYu_sendOk(WuYu_res, {
      WuYu_question: WuYu_question,
      WuYu_reply: WuYu_reply,
      WuYu_model: WuYu_requestBody.model,
      WuYu_retrieved: WuYu_scored,
      WuYu_sentToModel: WuYu_requestBody,
      WuYu_receivedFromModel: WuYu_apiJson
    }, '知识库问答成功');
  } catch (WuYu_error) {
    console.error('[WuYu_kb_chat] 调用大模型失败:', WuYu_error.message);
    return WuYu_response.WuYu_sendFail(WuYu_res, '调用大模型失败：' + WuYu_error.message, 1);
  }
}

module.exports = {
  WuYu_uploadMiddleware,
  WuYu_uploadFile,
  WuYu_listFiles,
  WuYu_deleteFile,
  WuYu_askQuestion
};
