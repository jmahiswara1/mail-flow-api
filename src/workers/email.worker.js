const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/database');
const emailQueue = require('../config/queue');
const emailService = require('../services/email.service');
const Campaign = require('../models/Campaign');
const EmailLog = require('../models/EmailLog');

const linkTrackingService = require('../services/linkTracking.service');

// Connect to DB if running as standalone process
if (require.main === module) {
    connectDB();
}

console.log('Email Worker Started');

emailQueue.process(10, async (job) => {
    const { campaignId, subscriberId, email, firstName, lastName, customFields } = job.data;

    try {
        // Update status to sending
        await EmailLog.updateOne(
            { campaignId, subscriberId },
            { status: 'sending' }
        );

        // Get campaign details
        const campaign = await Campaign.findById(campaignId);
        if (!campaign) {
            throw new Error('Campaign not found');
        }

        // Personalize content
        let personalizedHtml = emailService.personalize(campaign.bodyHtml, {
            firstName,
            lastName,
            email,
            ...customFields,
            // Use placeholder URL for now, will implement actual unsubscribe route later
            unsubscribeUrl: `${process.env.APP_URL}/api/unsubscribe/${subscriberId}`
        });

        // Apply Link Tracking and Open Pixel
        personalizedHtml = await linkTrackingService.replaceLinks(
            personalizedHtml,
            campaignId,
            subscriberId
        );

        // Send email
        const result = await emailService.send({
            from: `${campaign.fromName} <${campaign.fromEmail}>`,
            to: email,
            subject: campaign.subject,
            html: personalizedHtml
        });

        // Update log - SUCCESS
        await EmailLog.updateOne(
            { campaignId, subscriberId },
            {
                status: 'sent',
                sentAt: new Date(),
                messageId: result.emailId
            }
        );

        // Update campaign stats
        await Campaign.updateOne(
            { _id: campaignId },
            {
                $inc: {
                    'stats.sent': 1,
                    'stats.pending': -1
                }
            }
        );

        return { success: true, emailId: result.emailId };

    } catch (error) {
        console.error(`Job failed for ${email}:`, error.message);

        // Update log - FAILED
        await EmailLog.updateOne(
            { campaignId, subscriberId },
            {
                status: 'failed',
                error: error.message,
                $inc: { retryCount: 1 }
            }
        );

        // Update campaign stats
        await Campaign.updateOne(
            { _id: campaignId },
            {
                $inc: {
                    'stats.failed': 1,
                    'stats.pending': -1
                }
            }
        );

        throw error; // Bull will retry based on config
    }
});

// Rate limiting: 100ms delay between jobs (approx 10/sec)
emailQueue.on('active', async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
});
