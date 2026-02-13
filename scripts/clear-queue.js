const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const emailQueue = require('../src/config/queue');

const clearQueue = async () => {
    console.log('Clearing email queue...');

    try {
        await emailQueue.empty();
        await emailQueue.clean(0, 'delayed');
        await emailQueue.clean(0, 'wait');
        await emailQueue.clean(0, 'active');
        await emailQueue.clean(0, 'completed');
        await emailQueue.clean(0, 'failed');

        console.log('Queue cleared successfully!');

        // Give it a moment to process headers then exit
        setTimeout(() => {
            process.exit(0);
        }, 1000);

    } catch (error) {
        console.error('Error clearing queue:', error);
        process.exit(1);
    }
};

clearQueue();
