const Campaign = require('../models/Campaign');
const EmailLog = require('../models/EmailLog');
const { campaignSchema, updateCampaignSchema } = require('../validators/campaign.validator');
const campaignService = require('../services/campaign.service');

// @desc    Create a campaign
// @route   POST /api/campaigns
exports.createCampaign = async (req, res) => {
    try {
        const { error } = campaignSchema.validate(req.body);
        if (error) return res.status(400).json({ error: error.details[0].message });

        const campaign = await Campaign.create({
            ...req.body,
            createdBy: req.user._id
        });

        res.status(201).json(campaign);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get all campaigns
// @route   GET /api/campaigns
exports.getCampaigns = async (req, res) => {
    try {
        const campaigns = await Campaign.find()
            .sort({ createdAt: -1 })
            .populate('createdBy', 'name');
        res.json(campaigns);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
exports.getCampaignById = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
        res.json(campaign);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
exports.updateCampaign = async (req, res) => {
    try {
        const { error } = updateCampaignSchema.validate(req.body);
        if (error) return res.status(400).json({ error: error.details[0].message });

        let campaign = await Campaign.findById(req.params.id);
        if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

        if (campaign.status === 'sending' || campaign.status === 'sent') {
            return res.status(400).json({ error: 'Cannot edit sent/sending campaign' });
        }

        campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(campaign);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Send campaign immediately
// @route   POST /api/campaigns/:id/send
exports.sendCampaign = async (req, res) => {
    try {
        const result = await campaignService.sendCampaign(req.params.id);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// @desc    Get campaign email logs
// @route   GET /api/campaigns/:id/logs
// @desc    Get campaign email logs
// @route   GET /api/campaigns/:id/logs
exports.getCampaignLogs = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        const logs = await EmailLog.find({ campaignId: req.params.id })
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await EmailLog.countDocuments({ campaignId: req.params.id });

        res.json({
            data: logs,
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

// @desc    Export campaign email logs to CSV
// @route   GET /api/campaigns/:id/export-logs
exports.exportCampaignLogs = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

        const logs = await EmailLog.find({ campaignId: req.params.id }).sort({ createdAt: -1 });

        const fields = ['email', 'status', 'sentAt', 'deliveredAt', 'openedAt', 'clickedAt', 'bouncedAt', 'error'];
        const csv = [
            fields.join(','),
            ...logs.map(log => fields.map(field => {
                const val = log[field];
                if (val instanceof Date) return val.toISOString();
                if (val === null || val === undefined) return '';
                return `"${val.toString().replace(/"/g, '""')}"`;
            }).join(','))
        ].join('\n');

        res.header('Content-Type', 'text/csv');
        res.attachment(`campaign_logs_${req.params.id}.csv`);
        res.send(csv);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
