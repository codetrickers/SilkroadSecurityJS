const SRClient = require('./src/client');
const { Opcodes } = require('./src/packets');

/**
 * Advanced Bot Module for TRSRO
 * Features: Auto-potion, item pickup, grinding, navigation
 */
class BotModule {
  constructor(client, config) {
    this.client = client;
    this.config = config;
    this.state = {
      isGrinding: false,
      isPickingUp: false,
      targetPosition: null,
      currentHP: 100,
      currentMP: 100,
      inventory: [],
      nearbyItems: [],
      nearbyMobs: []
    };
    
    this.setupHandlers();
  }

  setupHandlers() {
    // Handle inventory updates
    this.client.packetHandler.register(Opcodes.SERVER_INVENTORY_DATA, (reader) => {
      const slotCount = reader.readUint8();
      this.state.inventory = [];
      
      for (let i = 0; i < slotCount; i++) {
        const item = {
          slot: reader.readUint8(),
          id: reader.readUint32(),
          quantity: reader.readUint32(),
          durability: reader.readUint16()
        };
        this.state.inventory.push(item);
      }
      
      console.log(`[Inventory] ${this.state.inventory.length} items`);
      this.checkPotions();
    });

    // Handle spawn packets (items/mobs)
    this.client.packetHandler.register(Opcodes.SERVER_SPAWN_CHAR, (reader) => {
      // Parse spawn data - this is simplified
      const entityID = reader.readUint32();
      const name = reader.readString();
      console.log(`[Spawn] Entity: ${name} (${entityID})`);
    });
  }

  /**
   * Check if HP/MP is low and use potions
   */
  checkPotions() {
    if (this.state.currentHP < this.config.bot.autoPotionHP) {
      console.log(`[Bot] HP low (${this.state.currentHP}%), using HP potion...`);
      this.usePotion('HP');
    }
    
    if (this.state.currentMP < this.config.bot.autoPotionMP) {
      console.log(`[Bot] MP low (${this.state.currentMP}%), using MP potion...`);
      this.usePotion('MP');
    }
  }

  /**
   * Use a potion from inventory
   */
  usePotion(type) {
    const potionItem = this.state.inventory.find(item => {
      // This would need actual item ID mapping
      return false; // Placeholder
    });
    
    if (potionItem) {
      const writer = new (require('silkroad-security').Writer)();
      writer.writeUint8(potionItem.slot);
      writer.writeUint32(potionItem.id);
      this.client.sendPacket(Opcodes.CLIENT_USE_ITEM_REQ, writer);
    } else {
      console.warn(`[Bot] No ${type} potion found in inventory!`);
    }
  }

  /**
   * Pick up an item from the ground
   */
  pickupItem(itemID) {
    console.log(`[Bot] Attempting to pickup item ${itemID}...`);
    const writer = new (require('silkroad-security').Writer)();
    writer.writeUint32(itemID);
    this.client.sendPacket(Opcodes.CLIENT_PICKUP_ITEM_REQ, writer);
  }

  /**
   * Move to a position
   */
  moveTo(x, y, z) {
    console.log(`[Bot] Moving to position (${x}, ${y}, ${z})...`);
    const writer = new (require('silkroad-security').Writer)();
    writer.writeFloat(x);
    writer.writeFloat(y);
    writer.writeFloat(z);
    writer.writeUint8(1); // Run mode
    this.client.sendPacket(Opcodes.CLIENT_MOVE_REQ, writer);
    this.state.targetPosition = { x, y, z };
  }

  /**
   * Stop moving
   */
  stop() {
    console.log('[Bot] Stopping movement...');
    const writer = new (require('silkroad-security').Writer)();
    this.client.sendPacket(Opcodes.CLIENT_STOP_REQ, writer);
    this.state.targetPosition = null;
  }

  /**
   * Send a chat message
   */
  chat(message, type = 1) {
    console.log(`[Bot] Sending chat: ${message}`);
    const writer = new (require('silkroad-security').Writer)();
    writer.writeUint8(type); // 1 = normal, 2 = party, 3 = guild, etc.
    writer.writeString(message);
    this.client.sendPacket(Opcodes.CLIENT_CHAT_REQ, writer);
  }

  /**
   * Start auto-grinding at current location
   */
  startGrinding(radius = 50) {
    console.log(`[Bot] Starting auto-grind (radius: ${radius})...`);
    this.state.isGrinding = true;
    // Implementation would include:
    // - Find nearby mobs
    // - Pathfind to mob
    // - Attack
    // - Return to spawn point
    // - Repeat
  }

  /**
   * Stop grinding
   */
  stopGrinding() {
    console.log('[Bot] Stopping auto-grind...');
    this.state.isGrinding = false;
    this.stop();
  }

  /**
   * Enable auto-pickup
   */
  enablePickup() {
    console.log('[Bot] Auto-pickup enabled...');
    this.state.isPickingUp = true;
    // Would scan for nearby items and pickup based on whitelist/blacklist
  }

  /**
   * Disable auto-pickup
   */
  disablePickup() {
    console.log('[Bot] Auto-pickup disabled...');
    this.state.isPickingUp = false;
  }

  /**
   * Get bot status
   */
  getStatus() {
    return {
      ...this.state,
      connected: this.client.connected,
      loggedIn: this.client.loggedIn,
      inWorld: this.client.inWorld
    };
  }
}

module.exports = BotModule;
