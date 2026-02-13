const https = require('https');

function testUrl(url) {
    return new Promise((resolve, reject) => {
        console.log(`Testing connection to ${url}...`);
        const req = https.get(url, (res) => {
            console.log(`${url}: Status Code ${res.statusCode}`);
            res.resume(); // consume response data to free up memory
            resolve();
        });

        req.on('error', (e) => {
            console.error(`${url}: ERROR - ${e.message}`);
            resolve(); // Resolve anyway to continue testing other URLs
        });
    });
}

(async () => {
    console.log('--- Network Connectivity Test ---');
    await testUrl('https://www.google.com');
    await testUrl('https://api.resend.com');
    console.log('--- End Test ---');
})();
