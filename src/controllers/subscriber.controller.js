const Subscriber = require('../models/Subscriber');
const { subscriberSchema, updateSubscriberSchema } = require('../validators/subscriber.validator');
const { parseCsv } = require('../utils/csvHelper');
const fs = require('fs');

// @desc    Create a subscriber
// @route   POST /api/subscribers
// @access  Private
exports.createSubscriber = async (req, res) => {
    try {
        const { error } = subscriberSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const { email } = req.body;
        const subscriberExists = await Subscriber.findOne({ email });

        if (subscriberExists) {
            return res.status(400).json({ error: 'Subscriber already exists' });
        }

        const subscriber = await Subscriber.create(req.body);
        res.status(201).json(subscriber);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get all subscribers with pagination & filtering
// @route   GET /api/subscribers
// @access  Private
exports.getSubscribers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const query = {};
        if (req.query.status) {
            query.status = req.query.status;
        }
        if (req.query.tag) {
            query.tags = req.query.tag;
        }
        if (req.query.search) {
            query.$or = [
                { email: { $regex: req.query.search, $options: 'i' } },
                { firstName: { $regex: req.query.search, $options: 'i' } },
                { lastName: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        const subscribers = await Subscriber.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Subscriber.countDocuments(query);

        res.json({
            data: subscribers,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get single subscriber
// @route   GET /api/subscribers/:id
// @access  Private
exports.getSubscriberById = async (req, res) => {
    try {
        const subscriber = await Subscriber.findById(req.params.id);
        if (!subscriber) {
            return res.status(404).json({ error: 'Subscriber not found' });
        }
        res.json(subscriber);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Update subscriber
// @route   PUT /api/subscribers/:id
// @access  Private
exports.updateSubscriber = async (req, res) => {
    try {
        const { error } = updateSubscriberSchema.validate(req.body);
        if (error) {
            return res.status(400).json({ error: error.details[0].message });
        }

        const subscriber = await Subscriber.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!subscriber) {
            return res.status(404).json({ error: 'Subscriber not found' });
        }

        res.json(subscriber);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Delete subscriber
// @route   DELETE /api/subscribers/:id
// @access  Private
exports.deleteSubscriber = async (req, res) => {
    try {
        const subscriber = await Subscriber.findByIdAndDelete(req.params.id);
        if (!subscriber) {
            return res.status(404).json({ error: 'Subscriber not found' });
        }
        res.json({ message: 'Subscriber removed' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Import subscribers from CSV
// @route   POST /api/subscribers/import
// @access  Private
exports.importSubscribers = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Please upload a CSV file' });
        }

        const results = await parseCsv(req.file.path);
        const subscribers = [];
        const errors = [];

        for (const row of results) {
            // Basic mapping - assumes CSV has headers: email, firstName, lastName, tags
            const email = row.email || row.Email;

            if (!email) {
                errors.push({ row, error: 'Missing email' });
                continue;
            }

            // Check if exists
            const exists = await Subscriber.findOne({ email });
            if (exists) {
                errors.push({ email, error: 'Already exists' });
                continue;
            }

            const tags = row.tags ? row.tags.split(',').map(t => t.trim()) : [];

            subscribers.push({
                email,
                firstName: row.firstName || row.FirstName || '',
                lastName: row.lastName || row.LastName || '',
                phone: row.phone || row.Phone || '',
                tags,
                source: 'import'
            });
        }

        if (subscribers.length > 0) {
            await Subscriber.insertMany(subscribers);
        }

        // Cleanup uploaded file
        fs.unlinkSync(req.file.path);

        res.json({
            message: `Imported ${subscribers.length} subscribers`,
            errors: errors.length > 0 ? errors : undefined
        });

    } catch (error) {
        // Cleanup on error
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).json({ error: error.message });
    }
};
