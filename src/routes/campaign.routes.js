const express = require('express');
const {
    createCampaign,
    getCampaigns,
    getCampaignById,
    updateCampaign,
    sendCampaign,
    getCampaignLogs,
    exportCampaignLogs
} = require('../controllers/campaign.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getCampaigns)
    .post(createCampaign);

router.route('/:id')
    .get(getCampaignById)
    .put(updateCampaign);

router.post('/:id/send', sendCampaign);
router.get('/:id/logs', getCampaignLogs);
router.get('/:id/export-logs', exportCampaignLogs);

module.exports = router;
