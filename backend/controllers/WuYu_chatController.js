/* 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-23 | 大模型：腾讯混元 Hy */
const WuYu_response = require('../config/WuYu_response');
const WuYu_llmConfig = require('../config/WuYu_llm');

/* POST /api/ai/chat（别名 /api/chat）—— 代理转发硅基流动大模型对话接口，API Key 仅从 .env 读取，永不返回给前端 */
async function WuYu_chat(WuYu_req, WuYu_res) {
  const WuYu_body = WuYu_req.body || {};
  const WuYu_inMessages = WuYu_body.WuYu_messages;
  const WuYu_apiKey = WuYu_llmConfig.WuYu_apiKey;
  const WuYu_baseUrl = WuYu_llmConfig.WuYu_baseUrl;
  const WuYu_model = WuYu_body.WuYu_model || WuYu_llmConfig.WuYu_model;

  if (!Array.isArray(WuYu_inMessages) || WuYu_inMessages.length === 0) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '消息列表 WuYu_messages 不能为空', 2);
  }

  const WuYu_validRoles = ['system', 'user', 'assistant'];
  for (let WuYu_i = 0; WuYu_i < WuYu_inMessages.length; WuYu_i++) {
    const WuYu_msg = WuYu_inMessages[WuYu_i];
    const WuYu_roleOk = WuYu_msg && typeof WuYu_msg.role === 'string' && WuYu_validRoles.indexOf(WuYu_msg.role) >= 0;
    const WuYu_contentOk = WuYu_msg && typeof WuYu_msg.content === 'string' && WuYu_msg.content.trim() !== '';
    if (!WuYu_roleOk || !WuYu_contentOk) {
      return WuYu_response.WuYu_sendFail(WuYu_res, '第 ' + (WuYu_i + 1) + ' 条消息格式不正确（需要 role 与非空 content）', 2);
    }
  }

  if (!WuYu_apiKey) {
    return WuYu_response.WuYu_sendFail(WuYu_res, '服务器未配置 LLM_API_KEY（请检查 backend/.env）', 3);
  }

  const WuYu_requestBody = {
    model: WuYu_model,
    messages: WuYu_inMessages,
    stream: false
  };

  console.log('[WuYu_chat] 发送给大模型的数据:', JSON.stringify(WuYu_requestBody));

  const WuYu_abort = new AbortController();
  /* 推理模型（DeepSeek-V4-Flash）会先生成思考内容再回答，复杂问题可能超过 60 秒，放宽到 300 秒 */
  const WuYu_timer = setTimeout(function () { WuYu_abort.abort(); }, 300000);

  try {
    const WuYu_apiRes = await fetch(WuYu_baseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + WuYu_apiKey
      },
      body: JSON.stringify(WuYu_requestBody),
      signal: WuYu_abort.signal
    });
    clearTimeout(WuYu_timer);

    const WuYu_apiJson = await WuYu_apiRes.json();
    console.log('[WuYu_chat] 从大模型接收到的数据:', JSON.stringify(WuYu_apiJson));

    if (!WuYu_apiRes.ok) {
      const WuYu_errText = WuYu_apiJson && WuYu_apiJson.error && WuYu_apiJson.error.message
        ? WuYu_apiJson.error.message
        : ('HTTP ' + WuYu_apiRes.status);
      return WuYu_response.WuYu_sendFail(WuYu_res, '大模型接口调用失败：' + WuYu_errText, 1);
    }

    const WuYu_choice = WuYu_apiJson.choices && WuYu_apiJson.choices[0] ? WuYu_apiJson.choices[0] : null;
    const WuYu_reply = WuYu_choice && WuYu_choice.message && typeof WuYu_choice.message.content === 'string'
      ? WuYu_choice.message.content
      : '';

    if (!WuYu_reply) {
      return WuYu_response.WuYu_sendFail(WuYu_res, '大模型未返回有效回复', 1);
    }

    return WuYu_response.WuYu_sendOk(WuYu_res, {
      WuYu_reply: WuYu_reply,
      WuYu_model: WuYu_model,
      WuYu_sentToModel: WuYu_requestBody,
      WuYu_receivedFromModel: WuYu_apiJson
    }, '对话成功');
  } catch (WuYu_error) {
    clearTimeout(WuYu_timer);
    const WuYu_isTimeout = WuYu_error && WuYu_error.name === 'AbortError';
    console.error('[WuYu_chat] 请求大模型异常:', WuYu_error);
    return WuYu_response.WuYu_sendFail(WuYu_res, WuYu_isTimeout ? '请求大模型超时（300 秒）' : '请求大模型异常：' + WuYu_error.message, 1);
  }
}

module.exports = { WuYu_chat };
