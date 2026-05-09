const SRClient = require('./src/client');
const config = require('./config/default.json');

console.log('=== TRSRO Clientless Bot ===');
console.log('Version: 1.0.0');
console.log('Target Server: TRSRO (v1.8.8)');
console.log('============================\n');

// Validate configuration
if (!config.account.username || !config.account.password) {
  console.error('[✗] ERROR: Please configure your username and password in config/default.json');
  process.exit(1);
}

const client = new SRClient(config);

// Event handlers
client.on('connected', () => {
  console.log('[✓] Successfully connected to server\n');
});

client.on('loginSuccess', () => {
  console.log('[✓] Authentication successful\n');
});

client.on('loginFailed', (code) => {
  console.error(`[✗] Login failed with code: ${code}`);
  if (code === 1) console.error('Invalid ID or Password');
  else if (code === 2) console.error('Already logged in');
  else if (code === 3) console.error('Account is blocked');
  process.exit(1);
});

client.on('characterList', (characters) => {
  if (characters.length === 0) {
    console.warn('[!] No characters found on this account');
    process.exit(1);
  }
});

client.on('characterSelected', () => {
  console.log('[✓] Character loaded successfully\n');
});

client.on('enterWorld', () => {
  console.log('[✓] Bot is now active in the world!\n');
  console.log('=== Bot Status ===');
  console.log('Connected: Yes');
  console.log('Logged In: Yes');
  console.log('In World: Yes');
  console.log('==================\n');
  
  // Here you can start your bot logic
  // Example: startGrinding(), startPickup(), etc.
});

client.on('systemMessage', (data) => {
  console.log(`[System Message] Type: ${data.type}, Message: ${data.message}`);
});

client.on('chatMessage', (data) => {
  console.log(`[Chat] Player ${data.playerID}: ${data.message}`);
});

client.on('positionUpdate', (pos) => {
  // You can use this for navigation logic
  // console.log(`[Position] X: ${pos.x.toFixed(2)}, Y: ${pos.y.toFixed(2)}`);
});

client.on('error', (error) => {
  console.error('[✗] Client error:', error.message);
});

client.on('disconnected', () => {
  console.log('[!] Disconnected from server');
  console.log('[*] Attempting to reconnect in 5 seconds...');
  setTimeout(() => {
    console.log('[*] Reconnecting...');
    client.connect().catch(err => console.error('Reconnection failed:', err));
  }, 5000);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[*] Shutting down bot...');
  client.disconnect();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[*] Shutting down bot...');
  client.disconnect();
  process.exit(0);
});

// Start the bot
(async () => {
  try {
    await client.connect();
  } catch (error) {
    console.error('[✗] Failed to connect:', error.message);
    process.exit(1);
  }
})();
