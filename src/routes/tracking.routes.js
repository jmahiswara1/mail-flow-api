const express = require('express');
const { handleClick, handlePixel } = require('../controllers/tracking.controller');

const router = express.Router();

router.get('/:trackingId', handleClick);
router.get('/pixel/:campaignId/:subscriberId', handlePixel);

module.exports = router;
