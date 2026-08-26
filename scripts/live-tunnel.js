const localtunnel = require('localtunnel');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3001;

(async () => {
  try {
    console.log('Starting live public tunnel for port ' + PORT + '...');
    const tunnel = await localtunnel({ port: PORT });

    const url = tunnel.url;
    console.log('\n======================================================');
    console.log('🎉 LIVE PUBLIC URL IS READY: ' + url);
    console.log('======================================================\n');

    fs.writeFileSync(path.join(__dirname, '..', 'live_url.txt'), url, 'utf8');

    tunnel.on('close', () => {
      console.log('Tunnel closed.');
    });

    tunnel.on('error', (err) => {
      console.error('Tunnel error:', err);
    });
  } catch (err) {
    console.error('Failed to create tunnel:', err);
  }
})();
