/* 姓名：吴宇 | 学号：24001010921 | 时间：2026-11-19 | 大模型：腾讯混元 Hy */
const WuYu_express = require('express');
const WuYu_dbController = require('../controllers/WuYu_dbController');
const WuYu_newsController = require('../controllers/WuYu_newsController');
const WuYu_galleryController = require('../controllers/WuYu_galleryController');
const WuYu_chatController = require('../controllers/WuYu_chatController');
const WuYu_kbController = require('../controllers/WuYu_kbController');

const WuYu_router = WuYu_express.Router();

WuYu_router.post('/db/test', WuYu_dbController.WuYu_testConnection);
WuYu_router.get('/news', WuYu_newsController.WuYu_getNewsList);
WuYu_router.get('/gallery', WuYu_galleryController.WuYu_getGalleryList);
WuYu_router.post('/chat', WuYu_chatController.WuYu_chat);
/* 实验指导书数据流约定的标准路径 /api/ai/chat，与 /api/chat 共用同一控制器 */
WuYu_router.post('/ai/chat', WuYu_chatController.WuYu_chat);
WuYu_router.post('/kb/upload', WuYu_kbController.WuYu_uploadMiddleware, WuYu_kbController.WuYu_uploadFile);
WuYu_router.get('/kb/list', WuYu_kbController.WuYu_listFiles);
WuYu_router.post('/kb/delete', WuYu_kbController.WuYu_deleteFile);
WuYu_router.post('/kb/chat', WuYu_kbController.WuYu_askQuestion);

module.exports = WuYu_router;
