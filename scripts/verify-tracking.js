const mongoose = require('mongoose');
const path = require('path');
const axios = require('axios');
const Campaign = require('../src/models/Campaign');
const Subscriber = require('../src/models/Subscriber');
const EmailLog = require('../src/models/EmailLog');
const TrackingLink = require('../src/models/TrackingLink');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const BASE_URL = 'http://localhost:3000';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

const verifyTracking = async () => {
    await connectDB();

    try {
        console.log('\n--- Verifying Tracking Features ---\n');

        // 0. Health Check
        try {
            console.log(`[INFO] Checking Server Health at ${BASE_URL}...`);
            await axios.get(BASE_URL);
            console.log('   [SUCCESS] Server is UP (Health check passed)');
        } catch (error) {
            console.error('   [ERROR] Server unreachable. Is "npm run dev" running?');
            console.error('   Error Details:', error.message);
            if (error.code) console.error('   Error Code:', error.code);
            process.exit(1);
        }

        // 1. Get the latest campaign and sent log
        const lastLog = await EmailLog.findOne({ status: 'sent' }).sort({ createdAt: -1 });

        if (!lastLog) {
            console.error(' No sent emails found. Please send a campaign first!');
            process.exit(1);
        }

        console.log(`[INFO] Found last sent email to: ${lastLog.email} (Campaign ID: ${lastLog.campaignId})`);

        // 2. Find tracking link
        let trackingLink = await TrackingLink.findOne({
            campaignId: lastLog.campaignId,
            subscriberId: lastLog.subscriberId
        });

        if (!trackingLink) {
            console.log(' No tracking link found (maybe email had no links). Creating a test link...');
            const { v4: uuidv4 } = require('uuid');
            trackingLink = await TrackingLink.create({
                campaignId: lastLog.campaignId,
                subscriberId: lastLog.subscriberId,
                originalUrl: 'https://google.com',
                trackingId: uuidv4()
            });
        }

        console.log(`[INFO] Testing Link Tracking ID: ${trackingLink.trackingId}`);

        // 3. Simulate CLICK
        const clickUrl = `${BASE_URL}/api/track/${trackingLink.trackingId}`;
        console.log(`   Requesting: ${clickUrl}`);

        try {
            // We expect a redirect (302). Axios checks status in validateStatus.
            // If we allow 302, it returns the response.
            const res = await axios.get(clickUrl, {
                maxRedirects: 0,
                validateStatus: status => status >= 200 && status < 400
            });

            if (res.status === 302) {
                console.log(`   [SUCCESS] Click request redirected successfully (302 -> ${res.headers.location})`);
            } else {
                console.log(`   [WARN] Click request returned status ${res.status} (Expected 302)`);
            }
        } catch (error) {
            console.error('   Click request failed');
            console.error('      Message:', error.message);
            if (error.response) {
                console.error('      Status:', error.response.status);
                console.error('      Data:', error.response.data);
            }
        }

        // 4. Simulate OPEN (Pixel)
        const pixelUrl = `${BASE_URL}/api/track/pixel/${lastLog.campaignId}/${lastLog.subscriberId}`;
        console.log(`[INFO] Testing Open Pixel`);
        console.log(`   Requesting: ${pixelUrl}`);

        try {
            const res = await axios.get(pixelUrl);
            console.log(`   [SUCCESS] Pixel request received (Status: ${res.status})`);
        } catch (error) {
            console.error('Pixel request failed');
            console.error('Message:', error.message);
            if (error.response) {
                console.error('Status:', error.response.status);
            }
        }

        // 5. Verify Database Updates
        console.log('\n--- 📊 Verifying Database Updates ---');

        // Wait a bit for async DB updates
        await new Promise(r => setTimeout(r, 2000));

        const updatedLog = await EmailLog.findById(lastLog._id);
        const updatedLink = await TrackingLink.findById(trackingLink._id);
        const updatedCampaign = await Campaign.findById(lastLog.campaignId);

        console.log(`\nEmail Log Status:`);
        console.log(`- Status: ${updatedLog.status} ${updatedLog.status === 'clicked' || updatedLog.status === 'opened' ? '' : ''}`);
        console.log(`- Opened At: ${updatedLog.openedAt ? ' ' + updatedLog.openedAt : ' Not recorded'}`);
        console.log(`- Clicked At: ${updatedLog.clickedAt ? ' ' + updatedLog.clickedAt : ' Not recorded'}`);

        console.log(`\nTracking Link Stats:`);
        console.log(`- Clicks: ${updatedLink.clicks} ${updatedLink.clicks > 0 ? 'V' : 'X'}`);

        console.log(`\nCampaign Stats:`);
        console.log(`- Opened: ${updatedCampaign.stats.opened}`);
        console.log(`- Clicked: ${updatedCampaign.stats.clicked}`);

        if (updatedLink.clicks > 0 && updatedLog.openedAt) {
            console.log('\n SUCCESS: All tracking features are working correctly!');
        } else {
            console.log('\n PARTIAL SUCCESS: Check logs above for missing stats.');
        }

        process.exit(0);

    } catch (error) {
        console.error('\nVerification Error:', error);
        process.exit(1);
    }
};

verifyTracking();
