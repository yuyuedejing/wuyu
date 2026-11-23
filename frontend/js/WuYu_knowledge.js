/* 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-23 | 大模型：腾讯混元 Hy */
(function () {
  'use strict';

  const WuYu_kbFileInput = document.getElementById('WuYu_kbFileInput');
  const WuYu_kbUploadBtn = document.getElementById('WuYu_kbUploadBtn');
  const WuYu_kbUploadMsg = document.getElementById('WuYu_kbUploadMsg');
  const WuYu_kbCount = document.getElementById('WuYu_kbCount');
  const WuYu_kbRefreshBtn = document.getElementById('WuYu_kbRefreshBtn');
  const WuYu_kbTableBody = document.getElementById('WuYu_kbTableBody');
  const WuYu_kbLoading = document.getElementById('WuYu_kbLoading');
  const WuYu_kbQuestion = document.getElementById('WuYu_kbQuestion');
  const WuYu_kbAskBtn = document.getElementById('WuYu_kbAskBtn');
  const WuYu_kbAskMsg = document.getElementById('WuYu_kbAskMsg');
  const WuYu_kbAnswer = document.getElementById('WuYu_kbAnswer');
  const WuYu_kbHits = document.getElementById('WuYu_kbHits');
  const WuYu_kbSentJsonBox = document.getElementById('WuYu_kbSentJsonBox');
  const WuYu_kbRecvJsonBox = document.getElementById('WuYu_kbRecvJsonBox');
  const WuYu_urlLink1 = document.getElementById('WuYu_apiUrl1');
  const WuYu_urlLink2 = document.getElementById('WuYu_apiUrl2');

  WuYu_urlLink1.href = window.location.origin + '/api/kb/upload';
  WuYu_urlLink1.textContent = 'POST ' + window.location.origin + '/api/kb/upload';
  WuYu_urlLink2.href = window.location.origin + '/api/kb/list';
  WuYu_urlLink2.textContent = 'GET ' + window.location.origin + '/api/kb/list · POST /api/kb/delete · POST /api/kb/chat';

  function WuYu_escapeHtml(WuYu_text) {
    return String(WuYu_text === undefined || WuYu_text === null ? '' : WuYu_text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function WuYu_showMsg(WuYu_el, WuYu_text, WuYu_isOk) {
    WuYu_el.textContent = WuYu_text;
    WuYu_el.className = 'WuYu_msg ' + (WuYu_isOk ? 'WuYu_msgOk' : 'WuYu_msgErr');
  }

  function WuYu_hideMsg(WuYu_el) {
    WuYu_el.className = 'WuYu_msg';
    WuYu_el.textContent = '';
  }

  /* ---------- ② 知识库列表 ---------- */
  async function WuYu_loadList() {
    WuYu_kbLoading.style.display = 'block';
    WuYu_kbTableBody.innerHTML = '';
    try {
      const WuYu_res = await fetch('/api/kb/list');
      const WuYu_json = await WuYu_res.json();
      console.log('[WuYu_kb] 知识库列表返回数据:', WuYu_json);
      if (WuYu_json.code !== 0) {
        console.error('[WuYu_kb] 列表获取失败:', WuYu_json.msg);
        WuYu_kbLoading.textContent = '加载失败：' + WuYu_json.msg;
        return;
      }
      const WuYu_list = WuYu_json.data.WuYu_list || [];
      WuYu_kbCount.textContent = '共 ' + WuYu_json.data.WuYu_total + ' 个文件';
      WuYu_kbLoading.style.display = 'none';
      if (WuYu_list.length === 0) {
        WuYu_kbLoading.style.display = 'block';
        WuYu_kbLoading.textContent = '知识库为空，请先在上方上传文件';
        return;
      }
      WuYu_kbTableBody.innerHTML = WuYu_list.map(function (WuYu_item) {
        return '<tr>' +
          '<td>' + WuYu_escapeHtml(WuYu_item.WuYu_id) + '</td>' +
          '<td>' + WuYu_escapeHtml(WuYu_item.WuYu_file_name) + '</td>' +
          '<td>.' + WuYu_escapeHtml(WuYu_item.WuYu_file_type) + '</td>' +
          '<td>' + (WuYu_item.WuYu_file_size / 1024).toFixed(1) + ' KB</td>' +
          '<td>' + WuYu_escapeHtml(WuYu_item.WuYu_chunk_count) + ' 块</td>' +
          '<td>' + WuYu_escapeHtml(WuYu_item.WuYu_char_count) + '</td>' +
          '<td>' + WuYu_escapeHtml(String(WuYu_item.WuYu_create_time).slice(0, 19)) + '</td>' +
          '<td><button class="WuYu_kbDelBtn" type="button" data-id="' + WuYu_item.WuYu_id + '" data-name="' + WuYu_escapeHtml(WuYu_item.WuYu_file_name) + '">删除</button></td>' +
          '</tr>';
      }).join('');
      Array.prototype.forEach.call(WuYu_kbTableBody.querySelectorAll('.WuYu_kbDelBtn'), function (WuYu_btn) {
        WuYu_btn.addEventListener('click', function () {
          WuYu_deleteFile(WuYu_btn.getAttribute('data-id'), WuYu_btn.getAttribute('data-name'));
        });
      });
    } catch (WuYu_error) {
      console.error('[WuYu_kb] 列表请求异常:', WuYu_error);
      WuYu_kbLoading.textContent = '请求异常：' + WuYu_error.message + '（请确认后端已启动）';
    }
  }

  /* ---------- ③ 删除知识库文件 ---------- */
  async function WuYu_deleteFile(WuYu_id, WuYu_name) {
    if (!window.confirm('确认删除知识库文件「' + WuYu_name + '」及其全部分块？')) { return; }
    try {
      const WuYu_res = await fetch('/api/kb/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ WuYu_file_id: Number(WuYu_id) })
      });
      const WuYu_json = await WuYu_res.json();
      console.log('[WuYu_kb] 删除返回数据:', WuYu_json);
      if (WuYu_json.code !== 0) {
        window.alert('删除失败：' + WuYu_json.msg);
        return;
      }
      WuYu_loadList();
    } catch (WuYu_error) {
      console.error('[WuYu_kb] 删除请求异常:', WuYu_error);
      window.alert('删除请求异常：' + WuYu_error.message);
    }
  }

  /* ---------- ① 上传并构建知识库 ---------- */
  async function WuYu_uploadFile() {
    const WuYu_file = WuYu_kbFileInput.files[0];
    if (!WuYu_file) {
      WuYu_showMsg(WuYu_kbUploadMsg, '请先选择文件（支持 txt / md / doc / docx / ppt / pptx / pdf）', false);
      return;
    }
    WuYu_kbUploadBtn.disabled = true;
    WuYu_kbUploadBtn.textContent = '解析并入库中…';
    WuYu_hideMsg(WuYu_kbUploadMsg);
    try {
      const WuYu_form = new FormData();
      WuYu_form.append('WuYu_file', WuYu_file);
      const WuYu_res = await fetch('/api/kb/upload', { method: 'POST', body: WuYu_form });
      const WuYu_json = await WuYu_res.json();
      console.log('[WuYu_kb] 上传返回数据:', WuYu_json);
      if (WuYu_json.code !== 0) {
        console.error('[WuYu_kb] 上传失败:', WuYu_json.msg);
        WuYu_showMsg(WuYu_kbUploadMsg, '上传失败：' + WuYu_json.msg, false);
        return;
      }
      const WuYu_data = WuYu_json.data;
      WuYu_showMsg(WuYu_kbUploadMsg,
        '构建成功：解析 ' + WuYu_data.WuYu_char_count + ' 字，切分 ' + WuYu_data.WuYu_chunk_count + ' 块，已完成向量化入库', true);
      WuYu_kbFileInput.value = '';
      WuYu_loadList();
    } catch (WuYu_error) {
      console.error('[WuYu_kb] 上传请求异常:', WuYu_error);
      WuYu_showMsg(WuYu_kbUploadMsg, '上传请求异常：' + WuYu_error.message, false);
    } finally {
      WuYu_kbUploadBtn.disabled = false;
      WuYu_kbUploadBtn.textContent = '上传并构建知识库';
    }
  }

  /* ---------- ④ 基于知识库的问答 ---------- */
  async function WuYu_askQuestion() {
    const WuYu_text = WuYu_kbQuestion.value.trim();
    if (!WuYu_text) {
      WuYu_showMsg(WuYu_kbAskMsg, '请输入问题', false);
      return;
    }
    WuYu_kbAskBtn.disabled = true;
    WuYu_kbAskBtn.textContent = '检索并生成中…';
    WuYu_hideMsg(WuYu_kbAskMsg);
    WuYu_kbAnswer.textContent = '知识库检索中…';
    WuYu_kbHits.innerHTML = '';
    try {
      const WuYu_res = await fetch('/api/kb/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ WuYu_question: WuYu_text })
      });
      const WuYu_json = await WuYu_res.json();
      console.log('[WuYu_kb] 问答接口返回数据:', WuYu_json);

      if (WuYu_json.code !== 0) {
        console.error('[WuYu_kb] 问答失败:', WuYu_json.msg);
        WuYu_showMsg(WuYu_kbAskMsg, '问答失败：' + WuYu_json.msg, false);
        WuYu_kbAnswer.textContent = '（暂无回答）';
        return;
      }

      const WuYu_data = WuYu_json.data;

      /* 老师要求：在控制台输出发送给大模型的数据和从大模型接收到的数据 */
      console.log('[WuYu_kb] 发送给大模型的数据:', WuYu_data.WuYu_sentToModel);
      console.log('[WuYu_kb] 从大模型接收到的数据:', WuYu_data.WuYu_receivedFromModel);

      WuYu_kbAnswer.textContent = WuYu_data.WuYu_reply || '';
      WuYu_kbHits.innerHTML = (WuYu_data.WuYu_retrieved || []).map(function (WuYu_hit, WuYu_i) {
        return '<div class="WuYu_kbHit">' +
          '<span class="WuYu_kbHitTitle">命中片段 ' + (WuYu_i + 1) + '｜' + WuYu_escapeHtml(WuYu_hit.WuYu_file_name) +
          '｜相似度 ' + Number(WuYu_hit.WuYu_score).toFixed(4) + '</span>' +
          WuYu_escapeHtml(WuYu_hit.WuYu_content.slice(0, 160)) + (WuYu_hit.WuYu_content.length > 160 ? '…' : '') +
          '</div>';
      }).join('');

      WuYu_kbSentJsonBox.textContent = JSON.stringify(WuYu_data.WuYu_sentToModel, null, 2);
      WuYu_kbRecvJsonBox.textContent = JSON.stringify(WuYu_data.WuYu_receivedFromModel, null, 2);
    } catch (WuYu_error) {
      console.error('[WuYu_kb] 问答请求异常:', WuYu_error);
      WuYu_showMsg(WuYu_kbAskMsg, '问答请求异常：' + WuYu_error.message + '（请确认后端已启动）', false);
      WuYu_kbAnswer.textContent = '（暂无回答）';
    } finally {
      WuYu_kbAskBtn.disabled = false;
      WuYu_kbAskBtn.textContent = '提问';
    }
  }

  WuYu_kbUploadBtn.addEventListener('click', WuYu_uploadFile);
  WuYu_kbRefreshBtn.addEventListener('click', WuYu_loadList);
  WuYu_kbAskBtn.addEventListener('click', WuYu_askQuestion);

  WuYu_kbQuestion.addEventListener('keydown', function (WuYu_event) {
    if (WuYu_event.key === 'Enter' && !WuYu_event.shiftKey) {
      WuYu_event.preventDefault();
      WuYu_askQuestion();
    }
  });

  WuYu_loadList();
})();
