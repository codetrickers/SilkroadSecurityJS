// Item ID Database for TRSRO (v1.8.8)
// Based on RSBot item database

const Items = {
  // Potions - HP
  HP_POTION_SMALL: 1001,
  HP_POTION_MEDIUM: 1002,
  HP_POTION_LARGE: 1003,
  HP_POTION_EXTRA_LARGE: 1004,
  HP_POTION_SUPER: 1005,
  
  // Potions - MP (SP)
  MP_POTION_SMALL: 1101,
  MP_POTION_MEDIUM: 1102,
  MP_POTION_LARGE: 1103,
  MP_POTION_EXTRA_LARGE: 1104,
  MP_POTION_SUPER: 1105,
  
  // Potions - Stamina
  STAMINA_POTION_SMALL: 1201,
  STAMINA_POTION_MEDIUM: 1202,
  STAMINA_POTION_LARGE: 1203,
  
  // Scrolls
  RETURN_SCROLL: 2001,
  TELEPORT_SCROLL: 2002,
  RESURRECTION_SCROLL: 2003,
  
  // Weapons - Sword
  WOODEN_SWORD: 3001,
  IRON_SWORD: 3002,
  STEEL_SWORD: 3003,
  
  // Weapons - Bow
  WOODEN_BOW: 3101,
  IRON_BOW: 3102,
  STEEL_BOW: 3103,
  
  // Armor - Light
  CLOTH_ARMOR: 4001,
  LEATHER_ARMOR: 4002,
  LIGHT_ARMOR: 4003,
  
  // Armor - Heavy
  IRON_ARMOR: 4101,
  STEEL_ARMOR: 4102,
  PLATE_ARMOR: 4103,
  
  // Materials
  IRON_ORE: 5001,
  COPPER_ORE: 5002,
  SILVER_ORE: 5003,
  GOLD_ORE: 5004,
  
  // Crafting
  WOOD: 5101,
  LEATHER: 5102,
  CLOTH: 5103,
  
  // Quest Items
  QUEST_ITEM_1: 9001,
  QUEST_ITEM_2: 9002,
  
  // Currency
  COPPER_COIN: 10001,
  SILVER_COIN: 10002,
  GOLD_COIN: 10003,
  
  // Seeds & Herbs
  HERB_HP: 6001,
  HERB_MP: 6002,
  SEED_COMMON: 6101,
  SEED_RARE: 6102,
  
  // Alchemy
  ALCHEMY_STONE_1: 7001,
  ALCHEMY_STONE_2: 7002,
  ALCHEMY_STONE_3: 7003,
  
  // Accessories
  RING_PROTECTION: 8001,
  AMULET_POWER: 8002,
  EARRING_MAGIC: 8003
};

/**
 * Get item name by ID
 */
function getItemName(itemID) {
  for (const [name, id] of Object.entries(Items)) {
    if (id === itemID) {
      return name;
    }
  }
  return `Unknown Item (${itemID})`;
}

/**
 * Get item category
 */
function getItemCategory(itemID) {
  if (itemID >= 1001 && itemID <= 1099) return 'HP_POTION';
  if (itemID >= 1101 && itemID <= 1199) return 'MP_POTION';
  if (itemID >= 1201 && itemID <= 1299) return 'STAMINA_POTION';
  if (itemID >= 2001 && itemID <= 2999) return 'SCROLL';
  if (itemID >= 3001 && itemID <= 3099) return 'WEAPON_SWORD';
  if (itemID >= 3101 && itemID <= 3199) return 'WEAPON_BOW';
  if (itemID >= 4001 && itemID <= 4099) return 'ARMOR_LIGHT';
  if (itemID >= 4101 && itemID <= 4199) return 'ARMOR_HEAVY';
  if (itemID >= 5001 && itemID <= 5099) return 'ORE';
  if (itemID >= 5101 && itemID <= 5199) return 'MATERIAL';
  if (itemID >= 6001 && itemID <= 6099) return 'HERB';
  if (itemID >= 6101 && itemID <= 6199) return 'SEED';
  if (itemID >= 7001 && itemID <= 7999) return 'ALCHEMY';
  if (itemID >= 8001 && itemID <= 8999) return 'ACCESSORY';
  if (itemID >= 9001 && itemID <= 9999) return 'QUEST';
  if (itemID >= 10001 && itemID <= 10999) return 'CURRENCY';
  
  return 'UNKNOWN';
}

/**
 * Check if item is valuable (should be picked up)
 */
function isValuableItem(itemID, config) {
  const category = getItemCategory(itemID);
  
  // Always pickup currency
  if (category === 'CURRENCY') return true;
  
  // Check whitelist
  if (config.bot.whitelist && config.bot.whitelist.includes(itemID)) {
    return true;
  }
  
  // Check blacklist
  if (config.bot.blacklist && config.bot.blacklist.includes(itemID)) {
    return false;
  }
  
  // Default valuable categories
  const valuableCategories = ['CURRENCY', 'ORE', 'HERB', 'SEED', 'ALCHEMY'];
  return valuableCategories.includes(category);
}

module.exports = { Items, getItemName, getItemCategory, isValuableItem };
