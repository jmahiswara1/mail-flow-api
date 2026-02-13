const mongoose = require('mongoose');
const Subscriber = require('../src/models/Subscriber');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

const setupUser = async () => {
    await connectDB();

    const allowedEmail = 'gadangjatumahiswara@gmail.com';

    try {
        let subscriber = await Subscriber.findOne({ email: allowedEmail });

        if (subscriber) {
            console.log(`Subscriber ${allowedEmail} already exists. Updating...`);
            subscriber.firstName = 'Gadang';
            subscriber.lastName = 'Mahiswara';
            subscriber.status = 'active'; // Ensure active
            await subscriber.save();
        } else {
            console.log(`Creating new subscriber: ${allowedEmail}`);
            subscriber = await Subscriber.create({
                email: allowedEmail,
                firstName: 'Gadang',
                lastName: 'Mahiswara',
                tags: ['test-group'],
                status: 'active'
            });
        }

        console.log('User setup complete! You can now send campaigns to this user.');
        process.exit(0);
    } catch (error) {
        console.error('Error setting up user:', error);
        process.exit(1);
    }
};

setupUser();
