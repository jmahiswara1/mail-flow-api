const TrackingLink = require('../models/TrackingLink');
const EmailLog = require('../models/EmailLog');
const Campaign = require('../models/Campaign');

// @desc    Handle link click
// @route   GET /api/track/:trackingId
exports.handleClick = async (req, res) => {
    try {
        const { trackingId } = req.params;
        const link = await TrackingLink.findOne({ trackingId });

        if (!link) {
            return res.status(404).send('Link not found');
        }

        // Update link stats
        link.clicks += 1;
        link.lastClickedAt = new Date();
        await link.save();

        // Update EmailLog
        await EmailLog.updateOne(
            { campaignId: link.campaignId, subscriberId: link.subscriberId },
            {
                status: 'clicked',
                clickedAt: new Date()
            }
        );

        // Update Campaign stats
        await Campaign.updateOne(
            { _id: link.campaignId },
            { $inc: { 'stats.clicked': 1 } }
        );

        // Redirect to original URL
        res.redirect(link.originalUrl);

    } catch (error) {
        console.error('Tracking error:', error);
        res.status(500).send('Server Error');
    }
};

// @desc    Handle open pixel
// @route   GET /api/track/pixel/:campaignId/:subscriberId
exports.handlePixel = async (req, res) => {
    try {
        const { campaignId, subscriberId } = req.params;

        // Update EmailLog
        await EmailLog.updateOne(
            { campaignId, subscriberId },
            {
                status: 'opened',
                openedAt: new Date()
            }
        );

        // Update Campaign stats
        await Campaign.updateOne(
            { _id: campaignId },
            { $inc: { 'stats.opened': 1 } }
        );

        // Return transparent 1x1 pixel
        const img = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
        res.writeHead(200, {
            'Content-Type': 'image/gif',
            'Content-Length': img.length
        });
        res.end(img);

    } catch (error) {
        console.error('Pixel error:', error);
        // Return pixel anyway to avoid broken image icon
        const img = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
        res.writeHead(200, { 'Content-Type': 'image/gif' });
        res.end(img);
    }
};
