const TrackingLink = require('../models/TrackingLink');
const { v4: uuidv4 } = require('uuid');

class LinkTrackingService {
    async replaceLinks(html, campaignId, subscriberId) {
        // Regex to find all href attributes
        // This is a simple regex, for production consider a proper HTML parser like cheerio
        const linkRegex = /href=["'](http[^"']+)["']/g;

        // We need to replace async, but string.replace doesn't support async callback
        // So we collect matches first
        const matches = [...html.matchAll(linkRegex)];
        let newHtml = html;

        for (const match of matches) {
            const originalUrl = match[1];
            const trackingId = uuidv4();

            // Create tracking record
            await TrackingLink.create({
                campaignId,
                subscriberId,
                trackingId,
                originalUrl
            });

            // valid tracking URL
            const trackingUrl = `${process.env.APP_URL}/api/track/${trackingId}`;

            // Replace in HTML
            newHtml = newHtml.replace(match[0], `href="${trackingUrl}"`);
        }

        // Add open tracking pixel
        const pixelUrl = `${process.env.APP_URL}/api/track/pixel/${campaignId}/${subscriberId}`;
        newHtml += `<img src="${pixelUrl}" width="1" height="1" alt="" style="display:none;" />`;

        return newHtml;
    }
}

module.exports = new LinkTrackingService();
