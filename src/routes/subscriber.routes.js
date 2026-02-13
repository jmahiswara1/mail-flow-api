const express = require('express');
const multer = require('multer');
const {
    createSubscriber,
    getSubscribers,
    getSubscriberById,
    updateSubscriber,
    deleteSubscriber,
    importSubscribers
} = require('../controllers/subscriber.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.use(protect); // Protect all routes

router.route('/')
    .get(getSubscribers)
    .post(createSubscriber);

router.post('/import', upload.single('file'), importSubscribers);

router.route('/:id')
    .get(getSubscriberById)
    .put(updateSubscriber)
    .delete(deleteSubscriber);

module.exports = router;
