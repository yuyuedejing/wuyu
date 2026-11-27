/* 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-23 | 大模型：腾讯混元 Hy */
(function () {
  'use strict';

  const WuYu_apiPath = '/api/ai/chat';
  const WuYu_apiUrl = window.location.origin + WuYu_apiPath;
  const WuYu_systemPrompt = '你是一个有用的助手';

  const WuYu_chatWindow = document.getElementById('WuYu_chatWindow');
  const WuYu_chatInput = document.getElementById('WuYu_chatInput');
  const WuYu_sendBtn = document.getElementById('WuYu_sendBtn');
  const WuYu_clearBtn = document.getElementById('WuYu_clearBtn');
  const WuYu_chatStatus = document.getElementById('WuYu_chatStatus');
  const WuYu_sentJsonBox = document.getElementById('WuYu_sentJsonBox');
  const WuYu_recvJsonBox = document.getElementById('WuYu_recvJsonBox');
  const WuYu_urlLink = document.getElementById('WuYu_apiUrl');

  WuYu_urlLink.href = WuYu_apiUrl;
  WuYu_urlLink.textContent = 'POST ' + WuYu_apiUrl;

  let WuYu_messages = [{ role: 'system', content: WuYu_systemPrompt }];
  let WuYu_roundCounter = 0;   /* 已完成的对话轮次（用于页面 JSON 框标注） */
  let WuYu_isFirstRound = true; /* 是否为第一轮（第一轮覆盖占位文本，之后追加） */
  let WuYu_sending = false;

  function WuYu_escapeHtml(WuYu_text) {
    return String(WuYu_text === undefined || WuYu_text === null ? '' : WuYu_text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function WuYu_renderMessages() {
    const WuYu_visible = WuYu_messages.filter(function (WuYu_msg) { return WuYu_msg.role !== 'system'; });
    if (WuYu_visible.length === 0) {
      WuYu_chatWindow.innerHTML = '<div class="WuYu_chatEmpty">发送一条消息开始对话，多轮上下文会一并发送给大模型；<br>发送与接收的数据会同步打印到浏览器控制台（F12 查看）</div>';
      return;
    }
    WuYu_chatWindow.innerHTML = WuYu_visible.map(function (WuYu_msg) {
      const WuYu_isUser = WuYu_msg.role === 'user';
      const WuYu_rowClass = WuYu_isUser ? 'WuYu_bubbleRow WuYu_bubbleRowUser' : 'WuYu_bubbleRow WuYu_bubbleRowBot';
      const WuYu_bubbleClass = WuYu_isUser ? 'WuYu_bubbleUser' : 'WuYu_bubbleBot';
      return '<div class="' + WuYu_rowClass + '"><div class="' + WuYu_bubbleClass + '">' + WuYu_escapeHtml(WuYu_msg.content) + '</div></div>';
    }).join('');
    WuYu_chatWindow.scrollTop = WuYu_chatWindow.scrollHeight;
  }

  async function WuYu_sendMessage() {
    const WuYu_text = WuYu_chatInput.value.trim();
    if (!WuYu_text || WuYu_sending) return;

    WuYu_sending = true;
    WuYu_sendBtn.disabled = true;
    WuYu_chatInput.value = '';
    WuYu_chatStatus.textContent = '大模型思考中…';
    WuYu_chatStatus.className = 'WuYu_chatStatus WuYu_chatThinking';

    WuYu_messages.push({ role: 'user', content: WuYu_text });
    WuYu_renderMessages();

    try {
      const WuYu_res = await fetch(WuYu_apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ WuYu_messages: WuYu_messages })
      });
      const WuYu_json = await WuYu_res.json();
      console.log('[WuYu_chat] 服务器返回数据:', WuYu_json);

      if (WuYu_json.code !== 0) {
        console.error('[WuYu_chat] 接口返回失败:', WuYu_json.msg);
        WuYu_messages.pop();
        WuYu_renderMessages();
        WuYu_chatInput.value = WuYu_text;
        WuYu_chatStatus.textContent = '请求失败：' + WuYu_json.msg;
        WuYu_chatStatus.className = 'WuYu_chatStatus WuYu_chatError';
        return;
      }

      const WuYu_data = WuYu_json.data || {};

      /* 老师要求：在控制台输出发送给大模型的数据和从大模型接收到的数据 */
      console.log('[WuYu_chat] 发送给大模型的数据:', WuYu_data.WuYu_sentToModel);
      console.log('[WuYu_chat] 从大模型接收到的数据:', WuYu_data.WuYu_receivedFromModel);

      WuYu_messages.push({ role: 'assistant', content: WuYu_data.WuYu_reply || '' });
      WuYu_renderMessages();

      /* 页面 JSON 框改为追加式：每轮对话累加显示并标注轮次，不清空上一轮（控制台同样保留全部轮次） */
      WuYu_roundCounter = WuYu_roundCounter + 1;
      const WuYu_sentText = JSON.stringify(WuYu_data.WuYu_sentToModel, null, 2);
      const WuYu_recvText = JSON.stringify(WuYu_data.WuYu_receivedFromModel, null, 2);
      const WuYu_sentMark = '【第 ' + WuYu_roundCounter + ' 轮 · 发送给大模型的数据】\n';
      const WuYu_recvMark = '【第 ' + WuYu_roundCounter + ' 轮 · 从大模型接收到的数据】\n';
      if (WuYu_isFirstRound) {
        WuYu_isFirstRound = false;
        WuYu_sentJsonBox.textContent = WuYu_sentMark + WuYu_sentText;
        WuYu_recvJsonBox.textContent = WuYu_recvMark + WuYu_recvText;
      } else {
        WuYu_sentJsonBox.textContent = WuYu_sentJsonBox.textContent + '\n\n' + WuYu_sentMark + WuYu_sentText;
        WuYu_recvJsonBox.textContent = WuYu_recvJsonBox.textContent + '\n\n' + WuYu_recvMark + WuYu_recvText;
      }
      /* 自动滚动到最新一轮 */
      WuYu_sentJsonBox.scrollTop = WuYu_sentJsonBox.scrollHeight;
      WuYu_recvJsonBox.scrollTop = WuYu_recvJsonBox.scrollHeight;
      WuYu_chatStatus.textContent = '对话成功（第 ' + WuYu_roundCounter + ' 轮，模型：' + (WuYu_data.WuYu_model || 'unknown') + '）';
      WuYu_chatStatus.className = 'WuYu_chatStatus WuYu_chatOk';
    } catch (WuYu_error) {
      console.error('[WuYu_chat] 请求异常:', WuYu_error);
      WuYu_messages.pop();
      WuYu_renderMessages();
      WuYu_chatInput.value = WuYu_text;
      WuYu_chatStatus.textContent = '请求异常：' + WuYu_error.message + '（请确认后端已启动）';
      WuYu_chatStatus.className = 'WuYu_chatStatus WuYu_chatError';
    } finally {
      WuYu_sending = false;
      WuYu_sendBtn.disabled = false;
      WuYu_chatInput.focus();
    }
  }

  WuYu_sendBtn.addEventListener('click', WuYu_sendMessage);

  WuYu_chatInput.addEventListener('keydown', function (WuYu_event) {
    if (WuYu_event.key === 'Enter' && !WuYu_event.shiftKey) {
      WuYu_event.preventDefault();
      WuYu_sendMessage();
    }
  });

  WuYu_clearBtn.addEventListener('click', function () {
    WuYu_messages = [{ role: 'system', content: WuYu_systemPrompt }];
    WuYu_roundCounter = 0;
    WuYu_isFirstRound = true;
    WuYu_renderMessages();
    WuYu_sentJsonBox.textContent = '（暂无，发送消息后显示）';
    WuYu_recvJsonBox.textContent = '（暂无，发送消息后显示）';
    WuYu_chatStatus.textContent = '';
    WuYu_chatStatus.className = 'WuYu_chatStatus';
    WuYu_chatInput.focus();
  });
})();
