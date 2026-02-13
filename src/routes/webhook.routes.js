const express = require('express');
const { handleResendWebhook } = require('../controllers/webhook.controller');

const router = express.Router();

router.post('/resend', handleResendWebhook);

module.exports = router;
