const SRClient = require('./src/client');
const BotModule = require('./src/bot');
const config = require('./config/default.json');

console.log('=== TRSRO Advanced Bot ===');
console.log('Version: 1.0.0 (with Bot Module)');
console.log('Target Server: TRSRO (v1.8.8)');
console.log('============================\n');

// Validate configuration
if (!config.account.username || !config.account.password) {
  console.error('[✗] ERROR: Please configure your username and password in config/default.json');
  process.exit(1);
}

const client = new SRClient(config);
let bot = null;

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
  
  // Initialize bot module
  bot = new BotModule(client, config);
  
  console.log('=== Bot Status ===');
  console.log('Connected:', client.connected ? 'Yes' : 'No');
  console.log('Logged In:', client.loggedIn ? 'Yes' : 'No');
  console.log('In World:', client.inWorld ? 'Yes' : 'No');
  console.log('Bot Module:', bot ? 'Active' : 'Inactive');
  console.log('==================\n');
  
  // Request inventory to initialize bot state
  setTimeout(() => {
    console.log('[Bot] Requesting inventory data...');
    const writer = new (require('silkroad-security').Writer)();
    client.sendPacket(0x705, writer); // CLIENT_INVENTORY_REQ
  }, 1000);
  
  // Example: Send a greeting message (commented out by default)
  // setTimeout(() => {
  //   bot.chat('Merhaba! Clientless bot ile bağlandım.');
  // }, 3000);
  
  // Example: Enable auto-pickup (configure whitelist/blacklist in config first)
  // if (config.bot.enablePickup) {
  //   bot.enablePickup();
  // }
});

client.on('systemMessage', (data) => {
  console.log(`[System] (${data.type}) ${data.message}`);
});

client.on('chatMessage', (data) => {
  console.log(`[Chat] Player ${data.playerID}: ${data.message}`);
});

client.on('positionUpdate', (pos) => {
  // Log position changes (useful for debugging navigation)
  // console.log(`[Position] X: ${pos.x.toFixed(2)}, Y: ${pos.y.toFixed(2)}, Z: ${pos.z.toFixed(2)}`);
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
  if (bot) {
    bot.stopGrinding();
    bot.disablePickup();
  }
  client.disconnect();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n[*] Shutting down bot...');
  if (bot) {
    bot.stopGrinding();
    bot.disablePickup();
  }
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
