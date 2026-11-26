/* 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-26 | 大模型：腾讯混元 Hy */
/* LLM 服务统一配置：采用实验指导书标准变量名 LLM_*，并兼容项目早期 SILICONFLOW_* 命名 */
/* 密钥只从 backend/.env 读取，绝不出现在代码、记录文件、前端页面与 git 仓库中 */
const WuYu_llmConfig = {
  WuYu_apiKey: process.env.LLM_API_KEY || process.env.SILICONFLOW_API_KEY || '',
  WuYu_baseUrl: (process.env.LLM_BASE_URL || process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, ''),
  WuYu_model: process.env.LLM_MODEL || process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
  WuYu_embedModel: process.env.LLM_EMBED_MODEL || process.env.SILICONFLOW_EMBED_MODEL || 'BAAI/bge-large-zh-v1.5'
};

module.exports = WuYu_llmConfig;
