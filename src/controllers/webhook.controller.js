const EmailLog = require('../models/EmailLog');
const Campaign = require('../models/Campaign');
const Subscriber = require('../models/Subscriber');

// @desc    Handle Resend Webhook
// @route   POST /api/webhooks/resend
exports.handleResendWebhook = async (req, res) => {
    try {
        const event = req.body;

        // Resend sends events like: { type: 'email.delivered', data: { email_id: '...' } }
        // Structure might vary, check Resend docs. 
        // Assuming structure: { type: 'email.delivered', data: { email_id, to, etc. } }

        const { type, data } = event;
        const emailId = data.email_id;

        if (!emailId) return res.status(200).send('No email ID');

        let status = null;
        let updateField = null;

        switch (type) {
            case 'email.delivered':
                status = 'delivered';
                updateField = 'stats.delivered';
                break;
            case 'email.bounced':
                status = 'bounced';
                updateField = 'stats.bounced';
                break;
            case 'email.complained':
                status = 'bounced'; // Treat complaint as bounce/unsubscribe
                updateField = 'stats.bounced';
                break;
            default:
                // Ignore other events
                return res.status(200).send('Ignoring event');
        }

        // Find Log by MessageID (emailId from Resend)
        const log = await EmailLog.findOne({ messageId: emailId });

        if (log) {
            // Update Log
            log.status = status;
            if (status === 'delivered') log.deliveredAt = new Date();
            if (status === 'bounced') log.bouncedAt = new Date();
            await log.save();

            // Update Campaign Stats
            if (updateField) {
                await Campaign.updateOne(
                    { _id: log.campaignId },
                    { $inc: { [updateField]: 1 } }
                );
            }

            // Update Subscriber if bounced
            if (status === 'bounced') {
                await Subscriber.updateOne(
                    { _id: log.subscriberId },
                    { status: 'bounced' }
                );
            }
        }

        res.status(200).send('Webhook processed');

    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).send('Server Error');
    }
};
