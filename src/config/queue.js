const Queue = require('bull');

// Create email queue with Redis connection
const emailQueue = new Queue('email-sending', process.env.REDIS_URL, {
    defaultJobOptions: {
        attempts: 3,
        backoff: {
            type: 'exponential',
            delay: 5000 // 5s, 10s, 20s
        },
        removeOnComplete: true,
        removeOnFail: false
    }
});

emailQueue.on('error', (error) => {
    console.error('Queue error:', error);
});

emailQueue.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed:`, err);
});

module.exports = emailQueue;
