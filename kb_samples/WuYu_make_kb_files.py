# -*- coding: utf-8 -*-
# 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-23 | 大模型：腾讯混元 Hy
# 生成 2 个知识库示例文件：WuYu_kb_product_faq.docx（手写 OOXML）与 WuYu_kb_campus_service.txt
import zipfile
from xml.sax.saxutils import escape

WuYu_paras = [
    "【产品概述】科技资讯门户是吴宇（学号 24001010921）开发的全栈课程项目，前端为原生 HTML/CSS/JavaScript，后端为 Node.js + Express（MVC 分层），数据库为 MySQL 8.0，后端端口固定为 8325。项目包含首页、数据库连接测试页、科技新闻列表页、图文列表页、AI 聊天助手页与知识库问答页。",
    "【启动方式】双击项目根目录的启动项目.bat 即可一键启动后端服务；也可以进入 backend 目录执行 node app.js。启动成功后，用浏览器访问 http://localhost:8325 打开首页。启动前必须确认本机 MySQL 服务（服务名 MySQL80）已经处于运行状态。",
    "【数据库说明】项目使用的数据库名为 WuYu_portal，共四张业务表：WuYu_news 存储科技新闻，WuYu_gallery 存储图文数据，WuYu_kb_files 与 WuYu_kb_chunks 分别存储知识库文件信息与向量分块。数据库账号密码保存在 backend/.env 文件中，该文件已被 gitignore，不会随代码提交到仓库。",
    "【接口清单】全部接口以 /api/ 为前缀并返回统一 JSON 格式 code、msg、data，code 等于 0 表示成功。POST /api/db/test 用于数据库连接测试；GET /api/news 返回科技新闻列表；GET /api/gallery 返回图文列表；POST /api/chat 为 AI 聊天；POST /api/kb/upload 上传知识库文件；GET /api/kb/list 查询知识库列表；POST /api/kb/delete 删除知识库文件；POST /api/kb/chat 基于知识库问答。",
    "【常见问题：页面打不开】若浏览器访问 8325 端口无响应，请先确认后端是否已经启动。若控制台提示端口被占用，说明已有一个服务在运行，无需重复启动。若出现 MySQL 连接错误，请检查 MySQL80 服务是否运行以及 backend/.env 中的数据库凭据是否正确。",
    "【常见问题：新闻列表为空】新闻列表数据来自 WuYu_news 表。如果列表为空，说明数据表尚未初始化：按顺序执行 backend/Cheney_database.md 中记录的全部 SQL 代码块，即可完整重建数据库并插入 8 条新闻与 8 条图文测试数据。",
    "【AI 聊天与知识库原理】AI 聊天调用硅基流动平台的 DeepSeek-V4-Flash 模型。知识库问答采用 RAG 方案：上传的文档先被解析为纯文本并分块，再用 bge-large-zh-v1.5 模型向量化入库；用户提问时，系统计算问题向量与各分块的余弦相似度，取最高的三个片段作为参考资料交给大模型生成回答。API Key 只保存在服务端 .env 中，前端不接触密钥。",
    "【开发者信息】本项目为课程作业演示项目，开发者吴宇，学号 24001010921。遇到问题可先查阅项目根目录的 readme.md（项目说明）与 AGENTS.md（开发规则）。三个记录文件 Cheney_prompt.md、Cheney_interface.md、Cheney_database.md 记录了完整的提示词、接口与数据库变更历史。",
]

WuYu_content_types = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
    '<Default Extension="xml" ContentType="application/xml"/>'
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
    '</Types>'
)

WuYu_rels = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
    '</Relationships>'
)

WuYu_body = '<w:p><w:r><w:rPr><w:b/><w:sz w:val="36"/></w:rPr><w:t xml:space="preserve">%s</w:t></w:r></w:p>' % escape("科技资讯门户 · 项目客服手册（知识库文档 1）")
WuYu_body += ''.join(
    '<w:p><w:r><w:t xml:space="preserve">%s</w:t></w:r></w:p>' % escape(WuYu_p)
    for WuYu_p in WuYu_paras
)
WuYu_document = (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>%s</w:body></w:document>' % WuYu_body
)

with zipfile.ZipFile("kb_samples/WuYu_kb_product_faq.docx", "w", zipfile.ZIP_DEFLATED) as WuYu_z:
    WuYu_z.writestr("[Content_Types].xml", WuYu_content_types)
    WuYu_z.writestr("_rels/.rels", WuYu_rels)
    WuYu_z.writestr("word/document.xml", WuYu_document)
print("docx written:", "kb_samples/WuYu_kb_product_faq.docx")

WuYu_txt = """云屿智能家居 · 客户服务中心知识库（知识库文档 2）

【品牌介绍】云屿智能家居成立于 2020 年，主打智能照明、智能窗帘与智能音箱三类产品，全国线下体验店 128 家。品牌口号是"把舒服的光带回家"。

【保修政策】云屿全系产品整机保修两年，自购买之日起计算。保修期内非人为损坏免费维修；人为损坏只收取配件成本费，免人工费。保修期外的维修收取配件费与 50 元人工费。

【退货政策】支持七天无理由退货，要求商品包装完好、配件齐全且不影响二次销售；退货运费由买家承担。购买三十天内出现质量问题的，可以直接换新，往返运费由云屿承担。

【智能台灯使用说明】云屿小夜灯 X1 长按底座三秒开机，短按切换五档亮度；色温可在 2700K 至 6500K 之间无级调节，双击底座进入暖光阅读模式。台灯支持定时关灯：连按两下底座后，30 分钟自动熄灭。

【常见故障：台灯无法开机】请先用原装充电线充电 30 分钟后再尝试开机。若仍无法开机，请更换一条 5V/2A 的充电线测试。以上两步都无效，说明电池或主板故障，请拨打售后热线申请返厂检测。

【常见故障：APP 无法连接设备】请确认手机与台灯连接的是同一个 2.4G WiFi（云屿设备暂不支持 5G WiFi）。仍连不上时，连按五下底座按钮使设备恢复出厂设置，再重新配网。路由器开启了 AP 隔离功能也会导致配网失败，可尝试关闭该功能。

【会员服务】云屿会员分银卡、金卡、黑卡三档。金卡会员享受全场 88 折与每年两次免费上门维护；黑卡会员在此基础上增加专属客服与新品优先试用资格。会员积分可在积分商城兑换配件与耗材。

【售后联系方式】云屿客服热线 400-800-2020，工作时间为每天 9:00 至 21:00（法定节假日 10:00 至 18:00）。也可以在云屿智能家居 APP 的"我的-在线客服"提交工单，普通工单 24 小时内回复，紧急工单 2 小时内回复。
"""
with open("kb_samples/WuYu_kb_campus_service.txt", "w", encoding="utf-8") as WuYu_f:
    WuYu_f.write(WuYu_txt)
print("txt written:", "kb_samples/WuYu_kb_campus_service.txt")
