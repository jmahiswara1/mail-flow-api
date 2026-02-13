const cron = require('node-cron');
const Campaign = require('../models/Campaign');
const campaignService = require('./campaign.service');

class SchedulerService {
    init() {
        console.log('⏰ Scheduler Service Initialized');

        // Run every minute
        cron.schedule('* * * * *', async () => {
            try {
                const now = new Date();

                // Find campaigns strictly scheduled for past/now that are still 'scheduled'
                const campaigns = await Campaign.find({
                    status: 'scheduled',
                    scheduledAt: { $lte: now }
                });

                if (campaigns.length > 0) {
                    console.log(`Checking schedule: Found ${campaigns.length} campaigns to send`);

                    for (const campaign of campaigns) {
                        console.log(`Triggering scheduled campaign: ${campaign.name} (${campaign._id})`);
                        await campaignService.sendCampaign(campaign._id);
                    }
                }
            } catch (error) {
                console.error('Scheduler error:', error);
            }
        });
    }
}

module.exports = new SchedulerService();
