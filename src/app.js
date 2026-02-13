const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Route imports
const authRoutes = require('./routes/auth.routes');
const subscriberRoutes = require('./routes/subscriber.routes');
const campaignRoutes = require('./routes/campaign.routes');
const templateRoutes = require('./routes/template.routes');
const trackingRoutes = require('./routes/tracking.routes');
const webhookRoutes = require('./routes/webhook.routes');
const unsubscribeRoutes = require('./routes/unsubscribe.routes');
const analyticsRoutes = require('./routes/analytics.routes');

const app = express();

// Security Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health Check
app.get('/', (req, res) => res.status(200).send('API is running'));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/subscribers', subscriberRoutes);
app.use('/api/campaigns', campaignRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/track', trackingRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/unsubscribe', unsubscribeRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error Handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

module.exports = app;
