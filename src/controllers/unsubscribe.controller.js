const Subscriber = require('../models/Subscriber');
const Campaign = require('../models/Campaign');

// @desc    Unsubscribe page (GET)
// @route   GET /api/unsubscribe/:id
exports.showUnsubscribePage = async (req, res) => {
    // Return a simple HTML page
    const html = `
    <html>
      <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
        <h1>Unsubscribe</h1>
        <p>Are you sure you want to unsubscribe from our newsletter?</p>
        <form action="/api/unsubscribe/${req.params.id}" method="POST">
          <button type="submit" style="background: #e74c3c; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer;">
            Yes, Unsubscribe Me
          </button>
        </form>
      </body>
    </html>
  `;
    res.send(html);
};

// @desc    Process unsubscribe (POST)
// @route   POST /api/unsubscribe/:id
exports.processUnsubscribe = async (req, res) => {
    try {
        const subscriber = await Subscriber.findById(req.params.id);

        if (!subscriber) {
            return res.status(404).send('Subscriber not found');
        }

        if (subscriber.status !== 'unsubscribed') {
            subscriber.status = 'unsubscribed';
            subscriber.unsubscribedAt = new Date();
            await subscriber.save();

            // Update stats if we knew the campaign (but here we just use subscriber ID)
            // Ideally we should pass campaign ID in token too, or just track general unsubscribe
        }

        res.send(`
      <html>
        <body style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
          <h1 style="color: green;">Unsubscribed</h1>
          <p>You have been successfully removed from our mailing list.</p>
        </body>
      </html>
    `);

    } catch (error) {
        res.status(500).send('Server Error');
    }
};
