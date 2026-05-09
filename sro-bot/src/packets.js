const SilkroadSecurity = require('silkroad-security');

/**
 * Packet opcodes for TRSRO (v1.8.8)
 * Based on RSBot and Silkroad protocol documentation
 */
const Opcodes = {
  // Client -> Server
  CLIENT_LOGIN_REQ: 0x610,
  CLIENT_SERVER_INFO_REQ: 0x2001,
  CLIENT_CHARACTER_LIST_REQ: 0x710,
  CLIENT_CHARACTER_SELECT_REQ: 0x711,
  CLIENT_ENTER_WORLD_REQ: 0x714,
  CLIENT_CHAT_REQ: 0x702,
  CLIENT_ACTION_REQ: 0x709,
  CLIENT_MOVE_REQ: 0x70C,
  CLIENT_STOP_REQ: 0x70D,
  CLIENT_USE_ITEM_REQ: 0x708,
  CLIENT_PICKUP_ITEM_REQ: 0x71A,
  CLIENT_INVENTORY_REQ: 0x705,
  
  // Server -> Client
  SERVER_LOGIN_RESP: 0x611,
  SERVER_CHARACTER_LIST_RESP: 0xB10,
  SERVER_CHARACTER_SELECT_RESP: 0xB11,
  SERVER_ENTER_WORLD_RESP: 0xB14,
  SERVER_CHAT_RESP: 0xB02,
  SERVER_ACTION_RESP: 0xB09,
  SERVER_MOVE_RESP: 0xB0C,
  SERVER_ENVIRONMENT_DATA: 0x301,
  SERVER_SPAWN_CHAR: 0x302,
  SERVER_DESPAWN_CHAR: 0x303,
  SERVER_UPDATE_CHAR: 0x304,
  SERVER_GROUP_DATA: 0x305,
  SERVER_INVENTORY_DATA: 0xB05,
  SERVER_ITEM_UPDATE: 0x70B,
  SERVER_CHAT_MESSAGE: 0xB03,
  SERVER_SYSTEM_MESSAGE: 0xB01,
  
  // Keep alive
  HEARTBEAT: 0x200
};

class PacketHandler {
  constructor() {
    this.handlers = new Map();
  }

  register(opcode, handler) {
    this.handlers.set(opcode, handler);
  }

  handle(opcode, reader) {
    const handler = this.handlers.get(opcode);
    if (handler) {
      try {
        return handler(reader);
      } catch (error) {
        console.error(`Error handling packet ${opcode.toString(16)}:`, error);
      }
    }
  }
}

module.exports = { Opcodes, PacketHandler };
