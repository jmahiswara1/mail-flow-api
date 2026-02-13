const Campaign = require('../models/Campaign');
const Subscriber = require('../models/Subscriber');
const EmailLog = require('../models/EmailLog');
const emailQueue = require('../config/queue');

class CampaignService {
    // Get target subscribers based on campaign rules
    async getTargetSubscribers(campaign) {
        let query = { status: 'active' };

        if (campaign.targetType === 'tags' && campaign.targetTags.length > 0) {
            query.tags = { $in: campaign.targetTags };
        } else if (campaign.targetType === 'custom') {
            // Logic for specific subscriber IDs if implemented
            query._id = { $in: campaign.targetSubscriberIds };
        }
        // 'all' targetType just uses the status: active query

        return await Subscriber.find(query);
    }

    // Trigger sending process
    async sendCampaign(campaignId) {
        const campaign = await Campaign.findById(campaignId);

        if (!campaign) {
            throw new Error('Campaign not found');
        }

        if (['sending', 'sent'].includes(campaign.status)) {
            throw new Error('Campaign is already sending or sent');
        }

        // Get recipients
        const subscribers = await this.getTargetSubscribers(campaign);

        if (subscribers.length === 0) {
            throw new Error('No active subscribers found for this target');
        }

        // Update campaign status
        campaign.status = 'sending';
        campaign.stats.totalRecipients = subscribers.length;
        campaign.stats.pending = subscribers.length;
        campaign.sentAt = new Date();
        await campaign.save();

        // Batch process to avoid memory issues with large lists
        // But for simplicity in this MVP, we loop. 
        // In production with 100k users, use cursors.

        const emailLogs = subscribers.map(sub => ({
            campaignId: campaign._id,
            subscriberId: sub._id,
            email: sub.email,
            subject: campaign.subject,
            status: 'queued'
        }));

        // Bulk insert logs first
        await EmailLog.insertMany(emailLogs);

        // Add to Bull Queue
        // We add jobs one by one. Bulk add is also possible in newer Bull versions if needed.
        const jobPromises = subscribers.map(sub => {
            return emailQueue.add({
                campaignId: campaign._id,
                subscriberId: sub._id,
                email: sub.email,
                firstName: sub.firstName,
                lastName: sub.lastName,
                customFields: sub.customFields
            }, {
                attempts: 3,
                backoff: 5000,
                removeOnComplete: true
            });
        });

        await Promise.all(jobPromises);

        return {
            success: true,
            message: `Campaign queued for ${subscribers.length} subscribers`
        };
    }

    // Schedule campaign
    async scheduleCampaign(campaignId, date) {
        const campaign = await Campaign.findById(campaignId);

        if (!campaign) throw new Error('Campaign not found');

        campaign.scheduledAt = date;
        campaign.status = 'scheduled';
        await campaign.save();

        return campaign;
    }
}

module.exports = new CampaignService();
