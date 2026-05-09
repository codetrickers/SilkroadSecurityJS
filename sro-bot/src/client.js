const net = require('net');
const EventEmitter = require('events');
const SilkroadSecurity = require('silkroad-security');
const { Opcodes, PacketHandler } = require('./packets');

class SRClient extends EventEmitter {
  constructor(config) {
    super();
    this.config = config;
    this.socket = null;
    this.security = null;
    this.packetHandler = new PacketHandler();
    this.connected = false;
    this.loggedIn = false;
    this.inWorld = false;
    this.character = null;
    this.buffer = Buffer.alloc(0);
    
    this.setupDefaultHandlers();
  }

  setupDefaultHandlers() {
    // Login response handler
    this.packetHandler.register(Opcodes.SERVER_LOGIN_RESP, (reader) => {
      const result = reader.readUint8();
      if (result === 1) {
        console.log('[✓] Login successful!');
        this.loggedIn = true;
        this.emit('loginSuccess');
        this.requestServerInfo();
      } else {
        console.error('[✗] Login failed:', result);
        this.emit('loginFailed', result);
      }
    });

    // Character list handler
    this.packetHandler.register(Opcodes.SERVER_CHARACTER_LIST_RESP, (reader) => {
      const count = reader.readUint8();
      console.log(`[ℹ] Found ${count} character(s)`);
      
      const characters = [];
      for (let i = 0; i < count; i++) {
        const charData = {
          id: reader.readUint32(),
          name: reader.readString(),
          level: reader.readUint8(),
          class: reader.readUint8(),
          strength: reader.readUint16(),
          intelligence: reader.readUint16(),
          dexterity: reader.readUint16(),
          health: reader.readUint32(),
          mana: reader.readUint32()
        };
        characters.push(charData);
        console.log(`  - ${charData.name} (Lv.${charData.level})`);
      }
      
      this.emit('characterList', characters);
      
      // Auto-select character if configured
      if (this.config.character.autoLogin && characters.length > 0) {
        const targetChar = characters.find(c => c.name === this.config.character.name) || characters[0];
        setTimeout(() => this.selectCharacter(targetChar.id), 500);
      }
    });

    // Character select response
    this.packetHandler.register(Opcodes.SERVER_CHARACTER_SELECT_RESP, (reader) => {
      const result = reader.readUint8();
      if (result === 1) {
        console.log('[✓] Character selected!');
        this.emit('characterSelected');
        setTimeout(() => this.enterWorld(), 500);
      } else {
        console.error('[✗] Character selection failed');
        this.emit('characterSelectFailed');
      }
    });

    // Enter world response
    this.packetHandler.register(Opcodes.SERVER_ENTER_WORLD_RESP, (reader) => {
      const result = reader.readUint8();
      if (result === 1) {
        console.log('[✓] Entered world successfully!');
        this.inWorld = true;
        this.emit('enterWorld');
        this.startHeartbeat();
      } else {
        console.error('[✗] Failed to enter world');
        this.emit('enterWorldFailed');
      }
    });

    // System message
    this.packetHandler.register(Opcodes.SERVER_SYSTEM_MESSAGE, (reader) => {
      const type = reader.readUint8();
      const message = reader.readString();
      console.log(`[System] ${message}`);
      this.emit('systemMessage', { type, message });
    });

    // Chat message
    this.packetHandler.register(Opcodes.SERVER_CHAT_MESSAGE, (reader) => {
      const type = reader.readUint8();
      const playerID = reader.readUint32();
      const message = reader.readString();
      console.log(`[Chat] Player ${playerID}: ${message}`);
      this.emit('chatMessage', { type, playerID, message });
    });

    // Environment data
    this.packetHandler.register(Opcodes.SERVER_ENVIRONMENT_DATA, (reader) => {
      const x = reader.readFloat();
      const y = reader.readFloat();
      const z = reader.readFloat();
      const angle = reader.readFloat();
      console.log(`[Position] X:${x.toFixed(2)} Y:${y.toFixed(2)} Z:${z.toFixed(2)}`);
      this.emit('positionUpdate', { x, y, z, angle });
    });
  }

  connect() {
    return new Promise((resolve, reject) => {
      console.log(`[*] Connecting to ${this.config.server.host}:${this.config.server.port}...`);
      
      this.socket = new net.Socket();
      this.socket.setNoDelay(true);
      
      this.socket.on('connect', () => {
        console.log('[✓] Connected to server!');
        this.connected = true;
        
        // Initialize security
        this.security = new SilkroadSecurity(this.config.server.securityVersion);
        this.emit('connected');
        
        // Start login process
        setTimeout(() => this.login(), 500);
        resolve();
      });

      this.socket.on('data', (data) => {
        this.handleData(data);
      });

      this.socket.on('error', (error) => {
        console.error('[✗] Socket error:', error.message);
        this.connected = false;
        this.emit('error', error);
        reject(error);
      });

      this.socket.on('close', () => {
        console.log('[!] Connection closed');
        this.connected = false;
        this.inWorld = false;
        this.emit('disconnected');
      });

      this.socket.connect(this.config.server.port, this.config.server.host);
    });
  }

  handleData(data) {
    // Append to buffer
    this.buffer = Buffer.concat([this.buffer, data]);
    
    // Process complete packets
    while (this.buffer.length >= 4) {
      const size = this.buffer.readUInt16LE(0);
      const opcode = this.buffer.readUInt16LE(2);
      
      if (this.buffer.length < size + 4) {
        break; // Wait for more data
      }

      // Extract packet
      const packetData = this.buffer.slice(4, size + 4);
      this.buffer = this.buffer.slice(size + 4);

      // Decrypt if needed
      let decryptedData;
      if (this.security) {
        try {
          decryptedData = this.security.decrypt(packetData);
        } catch (e) {
          console.error('Decryption error:', e);
          continue;
        }
      } else {
        decryptedData = packetData;
      }

      // Create reader and handle packet
      const reader = new SilkroadSecurity.Reader(decryptedData);
      const actualOpcode = reader.readUint16(); // First 2 bytes are opcode in payload
      
      console.log(`[←] Packet: 0x${actualOpcode.toString(16).toUpperCase()} (${decryptedData.length} bytes)`);
      this.packetHandler.handle(actualOpcode, reader);
    }
  }

  sendPacket(opcode, writer) {
    if (!this.connected || !this.socket) {
      console.error('[✗] Cannot send packet: not connected');
      return;
    }

    writer.writeUint16(opcode);
    const payload = writer.data;
    
    // Encrypt if security is initialized
    let encryptedData;
    if (this.security) {
      encryptedData = this.security.encrypt(payload);
    } else {
      encryptedData = payload;
    }

    // Build final packet: size (2 bytes) + opcode (2 bytes) + payload
    const packetSize = encryptedData.length;
    const finalPacket = Buffer.alloc(4 + packetSize);
    finalPacket.writeUInt16LE(packetSize, 0);
    finalPacket.writeUInt16LE(opcode, 2);
    encryptedData.copy(finalPacket, 4);

    this.socket.write(finalPacket);
    console.log(`[→] Sent: 0x${opcode.toString(16).toUpperCase()} (${packetSize} bytes)`);
  }

  login() {
    console.log('[*] Sending login request...');
    const writer = new SilkroadSecurity.Writer();
    writer.writeUint8(3); // Security version
    writer.writeString(this.config.account.username);
    writer.writeString(this.config.account.password);
    writer.writeUint8(0); // Unknown byte
    writer.writeUint32(0); // Unknown int
    this.sendPacket(Opcodes.CLIENT_LOGIN_REQ, writer);
  }

  requestServerInfo() {
    console.log('[*] Requesting server info...');
    const writer = new SilkroadSecurity.Writer();
    this.sendPacket(Opcodes.CLIENT_SERVER_INFO_REQ, writer);
  }

  requestCharacterList() {
    console.log('[*] Requesting character list...');
    const writer = new SilkroadSecurity.Writer();
    this.sendPacket(Opcodes.CLIENT_CHARACTER_LIST_REQ, writer);
  }

  selectCharacter(characterId) {
    console.log(`[*] Selecting character ID: ${characterId}...`);
    const writer = new SilkroadSecurity.Writer();
    writer.writeUint32(characterId);
    this.sendPacket(Opcodes.CLIENT_CHARACTER_SELECT_REQ, writer);
  }

  enterWorld() {
    console.log('[*] Entering world...');
    const writer = new SilkroadSecurity.Writer();
    this.sendPacket(Opcodes.CLIENT_ENTER_WORLD_REQ, writer);
  }

  startHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }
    
    this.heartbeatInterval = setInterval(() => {
      if (this.connected && this.inWorld) {
        const writer = new SilkroadSecurity.Writer();
        this.sendPacket(Opcodes.HEARTBEAT, writer);
      }
    }, 5000); // Every 5 seconds
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  disconnect() {
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.end();
    }
  }
}

module.exports = SRClient;
