const express = require('express');
const { showUnsubscribePage, processUnsubscribe } = require('../controllers/unsubscribe.controller');

const router = express.Router();

router.get('/:id', showUnsubscribePage);
router.post('/:id', processUnsubscribe);

module.exports = router;
