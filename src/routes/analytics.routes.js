const express = require('express');
const { getDashboardStats, getCampaignAnalytics } = require('../controllers/analytics.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/campaigns/:id', getCampaignAnalytics);

module.exports = router;
