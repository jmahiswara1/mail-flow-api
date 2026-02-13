const Campaign = require('../models/Campaign');
const Subscriber = require('../models/Subscriber');
const EmailLog = require('../models/EmailLog');

// @desc    Get Dashboard Overview
// @route   GET /api/analytics/dashboard
exports.getDashboardStats = async (req, res) => {
    try {
        const totalCampaigns = await Campaign.countDocuments();
        const totalSubscribers = await Subscriber.countDocuments();
        const activeSubscribers = await Subscriber.countDocuments({ status: 'active' });

        // Aggregation for total emails sent
        const emailStats = await EmailLog.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const statsMap = emailStats.reduce((acc, curr) => {
            acc[curr._id] = curr.count;
            return acc;
        }, {});

        res.json({
            overview: {
                totalCampaigns,
                totalSubscribers,
                activeSubscribers,
                unsubscribed: totalSubscribers - activeSubscribers
            },
            emailPerformance: {
                sent: statsMap.sent || 0,
                delivered: statsMap.delivered || 0,
                opened: statsMap.opened || 0,
                clicked: statsMap.clicked || 0,
                bounced: statsMap.bounced || 0,
                failed: statsMap.failed || 0
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// @desc    Get Campaign Detailed Stats
// @route   GET /api/analytics/campaigns/:id
exports.getCampaignAnalytics = async (req, res) => {
    try {
        const campaign = await Campaign.findById(req.params.id);
        if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

        // Calculate rates
        const stats = campaign.stats;
        const sent = stats.sent || 0;

        const openRate = sent > 0 ? ((stats.opened / sent) * 100).toFixed(2) : 0;
        const clickRate = sent > 0 ? ((stats.clicked / sent) * 100).toFixed(2) : 0;
        const bounceRate = sent > 0 ? ((stats.bounced / sent) * 100).toFixed(2) : 0;

        res.json({
            campaign: {
                id: campaign._id,
                name: campaign.name,
                subject: campaign.subject,
                sentAt: campaign.sentAt
            },
            stats: campaign.stats,
            rates: {
                openRate: `${openRate}%`,
                clickRate: `${clickRate}%`,
                bounceRate: `${bounceRate}%`
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
