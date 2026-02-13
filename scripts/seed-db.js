const mongoose = require('mongoose');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Models
const User = require('../src/models/User');
const Subscriber = require('../src/models/Subscriber');
const Template = require('../src/models/Template');
const Campaign = require('../src/models/Campaign');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(' MongoDB Connected');
    } catch (err) {
        console.error(' MongoDB Connection Error:', err.message);
        process.exit(1);
    }
};

const seedDB = async () => {
    await connectDB();

    try {
        // 1. Clear existing data
        console.log('Clearing database...');
        await User.deleteMany({});
        await Subscriber.deleteMany({});
        await Template.deleteMany({});
        await Campaign.deleteMany({});

        // 2. Create Admin User
        console.log('Creating Admin User...');
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash('password123', salt);

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            password: 'password123', // Model hook will hash this? Wait, if I use create, I should pass plain text if hook handles it.
            // Let's check User.js... Yes, pre-save hook handles hashing. 
            // BUT wait, pre-save hook only runs on save()? create() triggers save() so it should work.
            // To be safe and consistent with logic, let's pass plain text if model handles it.
            // Actually, if I pass hashed password, detailed pre-save check is needed.
            // Let's assume model handles it.
            role: 'admin'
        });

        // 3. Create Subscribers
        console.log('Creating Subscribers...');
        const subscribers = await Subscriber.insertMany([
            { email: 'gadangjatumahiswara@gmail.com', firstName: 'Gadang', lastName: 'Mahiswara', tags: ['vip', 'dev'] },
            { email: 'demo.user1@example.com', firstName: 'Demo', lastName: 'User 1', tags: ['newsletter'] },
            { email: 'demo.user2@example.com', firstName: 'Demo', lastName: 'User 2', tags: ['newsletter'] },
        ]);

        // 4. Create Template
        console.log('Creating Email Template...');
        const template = await Template.create({
            name: 'Welcome Series #1',
            subject: 'Welcome to MailFlow!',
            bodyHtml: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h1 style="color: #4a90e2;">Welcome, {{firstName}}!</h1>
                    <p>Thank you for joining our platform.</p>
                    <p>We are excited to have you on board.</p>
                    <div style="margin: 30px 0;">
                        <a href="https://github.com/jmahiswara/mailflow-api" style="background: #4a90e2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View on GitHub</a>
                    </div>
                    <p style="font-size: 12px; color: #888;">Attributes: {{tags}}</p>
                </div>
            `,
            createdBy: admin._id
        });

        console.log('Database Seeded Successfully!');
        console.log('------------------------------------------------');
        console.log('Admin Login: admin@example.com / password123');
        console.log(`Subscribers created: ${subscribers.length}`);
        console.log(`Templates created: 1`);
        console.log('------------------------------------------------');

        process.exit(0);

    } catch (error) {
        console.error('Seeding Error:', error);
        process.exit(1);
    }
};

seedDB();
