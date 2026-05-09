# TRSRO Bot - Geliştirme ve Kullanım Kılavuzu

## 🎯 Proje Özeti

Bu proje, **TRSRO (Turkish Silkroad Online)** sunucusu için geliştirilmiş Node.js tabanlı bir clientless bot framework'üdür. RSBot projesinden esinlenerek, modern JavaScript özellikleri kullanılarak geliştirilmiştir.

### Temel Özellikler

✅ **Güvenlik**: Blowfish şifreleme ile güvenli bağlantı  
✅ **Otomasyon**: Login, karakter seçimi, dünya girişi otomasyonu  
✅ **Bot Modülleri**: Otomatik iksir, eşya toplama, farm  
✅ **Genişletilebilir**: Kolayca yeni packet ve özellik eklenebilir  
✅ **Platform Bağımsız**: Windows, Linux, macOS  

---

## 📦 Kurulum Adımları

### 1. Gereksinimleri Kontrol Edin

```bash
node --version  # v14.0.0 veya üzeri olmalı
npm --version   # v6.0.0 veya üzeri olmalı
```

### 2. Projeyi Klonlayın/Kopyalayın

```bash
cd /workspace/sro-bot
```

### 3. Bağımlılıkları Yükleyin

```bash
npm install
```

### 4. Yapılandırmayı Düzenleyin

`config/default.json` dosyasını açın:

```json
{
  "server": {
    "host": "95.173.208.164",
    "port": 15779,
    "securityVersion": 3
  },
  "account": {
    "username": "KULLANICI_ADINIZ",
    "password": "ŞİFRENİZ"
  },
  "character": {
    "name": "KAHARAMAN_ADINIZ",
    "autoLogin": true
  }
}
```

**Önemli:** `username`, `password` ve `character.name` alanlarını doldurun!

---

## 🚀 Çalıştırma

### Basit Mod (Sadece Bağlantı)

```bash
npm start
# veya
node index.js
```

### Bot Modülü İle

```bash
npm run start:bot
# veya
node index-with-bot.js
```

---

## 🏗️ Mimari Yapı

```
┌─────────────────────────────────────────┐
│           index.js / index-with-bot.js   │
│              (Başlatıcı Dosyalar)        │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│            SRClient (client.js)          │
│  ┌─────────────────────────────────┐    │
│  │ - Network Connection (TCP)      │    │
│  │ - Security (Encryption/Decrypt) │    │
│  │ - Packet Handler                │    │
│  │ - Event Emitter                 │    │
│  └─────────────────────────────────┘    │
└─────────────────┬───────────────────────┘
                  │
    ┌─────────────┼─────────────┐
    │             │             │
┌───▼───┐   ┌────▼────┐   ┌───▼───┐
│packets│   │  bot.js │   │items.js│
│ .js   │   │         │   │        │
└───────┘   └─────────┘   └────────┘
```

### Modül Açıklamaları

| Modül | Dosya | Açıklama |
|-------|-------|----------|
| **Client** | `src/client.js` | Ana istemci sınıfı, TCP bağlantısı, security, packet işleme |
| **Packets** | `src/packets.js` | Opcode tanımları ve packet handler registry |
| **Bot** | `src/bot.js` | Yüksek seviye bot fonksiyonları (potion, pickup, grind) |
| **Items** | `src/items.js` | Item ID database ve yardımcı fonksiyonlar |
| **Logger** | `src/logger.js` | Loglama sistemi (konsol + dosya) |

---

## 🔧 Detaylı Kullanım

### 1. Özel Packet Handler Ekleme

```javascript
// src/packets.js'e ekleyin
const Opcodes = {
  // ... mevcut opcode'lar
  CLIENT_CUSTOM_ACTION: 0x7XXX,
  SERVER_CUSTOM_RESPONSE: 0xBXXX
};

// client.js'de handler kaydedin
this.packetHandler.register(Opcodes.SERVER_CUSTOM_RESPONSE, (reader) => {
  const data = reader.readUint32();
  console.log('Custom response:', data);
});
```

### 2. Bot Modülünü Genişletme

```javascript
// Yeni bir bot action ekleyin
class BotModule {
  // ... mevcut metodlar
  
  attackTarget(targetID) {
    console.log(`Attacking target ${targetID}...`);
    const writer = new SilkroadSecurity.Writer();
    writer.writeUint32(targetID);
    this.client.sendPacket(0x70A, writer); // ATTACK_REQ
  }
  
  partyInvite(playerID) {
    console.log(`Inviting player ${playerID} to party...`);
    const writer = new SilkroadSecurity.Writer();
    writer.writeUint32(playerID);
    this.client.sendPacket(0x70E, writer); // PARTY_INVITE_REQ
  }
}
```

### 3. Logger Kullanımı

```javascript
const { logger } = require('./src/logger');

logger.info('BOT', 'Bot başlatıldı');
logger.debug('PACKET', '0x610 gönderildi');
logger.warn('NETWORK', 'Bağlantı yavaş');
logger.error('AUTH', 'Login başarısız');
logger.success('ACTION', 'Eşya alındı');
```

---

## 📊 Packet Reference

### Login Flow

```
Client                          Server
  |                               |
  |------ 0x610 (Login Req) ------>|
  |                               |
  |<----- 0x611 (Login Resp) ------|
  |                               |
  |------ 0x2001 (Server Info) --->|
  |                               |
  |------ 0x710 (Char List) ------>|
  |                               |
  |<----- 0xB10 (Char List) -------|
  |                               |
  |------ 0x711 (Char Select) ---->|
  |                               |
  |<----- 0xB11 (Select Resp) -----|
  |                               |
  |------ 0x714 (Enter World) ---->|
  |                               |
  |<----- 0xB14 (Enter Resp) ------|
  |                               |
  |<---- 0x301 (Env Data) ---------|
  |                               |
  |------ 0x200 (Heartbeat) ------>| (her 5 saniye)
```

### Önemli Packet'lar

| Opcode | Yön | Açıklama |
|--------|-----|----------|
| 0x610/0x611 | C↔S | Login Request/Response |
| 0x710/0xB10 | C↔S | Character List |
| 0x711/0xB11 | C↔S | Character Select |
| 0x714/0xB14 | C↔S | Enter World |
| 0x702/0xB02 | C↔S | Chat Message |
| 0x70C/0xB0C | C↔S | Movement |
| 0x708 | C→S | Use Item |
| 0x71A | C→S | Pickup Item |
| 0x705/0xB05 | C↔S | Inventory |
| 0x301 | S→C | Environment Data (Position) |
| 0x302 | S→C | Spawn Entity |
| 0x200 | C→S | Heartbeat |

---

## 🛠️ Sorun Giderme

### Problem: Login Başarısız

**Çözüm:**
1. Username/password doğru mu kontrol edin
2. Security version'ı kontrol edin (genellikle 3)
3. Sunucu çevrimiçi mi kontrol edin
4. Firewall/proxy ayarlarını kontrol edin

### Problem: Decryption Hatası

**Çözüm:**
```javascript
// client.js'de security version'ı değiştirin
this.security = new SilkroadSecurity(3); // 1, 2, 3 veya 4 deneyin
```

### Problem: Paketler Gelmiyor

**Çözüm:**
1. Heartbeat gönderiliyor mu kontrol edin
2. Buffer yönetimini kontrol edin
3. Opcode'ların doğru olduğundan emin olun

### Problem: Bağlantı Kopuyor

**Çözüm:**
```javascript
// Heartbeat interval'i düşürün (index.js)
setInterval(() => {
  // ... heartbeat code
}, 3000); // 5000 -> 3000 ms
```

---

## 🔐 Güvenlik Uyarıları

⚠️ **ÖNEMLİ:**
- Bu yazılım sadece **eğitim amaçlıdır**
- Canlı sunucularda kullanmak **hizmet şartlarını ihlal eder**
- Hesabınız **yasaklanabilir**
- **Yasal sorumluluk** kullanıcıya aittir

### Güvenli Kullanım İçin:

1. **Test Sunucusu Kullanın**: Kendi private serverınızda test edin
2. **Rate Limiting**: Packet flood yapmayın
3. **Log Tutun**: Tüm işlemleri loglayın
4. **Backup**: Yedek hesap kullanın

---

## 📈 Performans Optimizasyonları

### 1. Packet Queue

```javascript
class PacketQueue {
  constructor() {
    this.queue = [];
    this.processing = false;
    this.delay = 100; // ms
  }
  
  async add(packet) {
    this.queue.push(packet);
    if (!this.processing) {
      this.process();
    }
  }
  
  async process() {
    this.processing = true;
    while (this.queue.length > 0) {
      const packet = this.queue.shift();
      await this.send(packet);
      await this.sleep(this.delay);
    }
    this.processing = false;
  }
  
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### 2. Connection Pooling (Multi-Bot)

```javascript
const clients = [];

for (let i = 0; i < 5; i++) {
  const config = loadConfig(`config/bot${i}.json`);
  const client = new SRClient(config);
  clients.push(client);
  client.connect();
}
```

### 3. Async Operations

```javascript
// Kötü örnek - blocking
function processData() {
  const data = heavyComputation(); // UI donar
  return data;
}

// İyi örnek - non-blocking
async function processData() {
  const data = await heavyComputationAsync();
  return data;
}
```

---

## 🤝 Katkıda Bulunma

### Pull Request Gönderme

1. Projeyi fork edin
2. Feature branch oluşturun: `git checkout -b feature/yeni-ozellik`
3. Değişikliklerinizi commit edin: `git commit -m 'feat: yeni özellik eklendi'`
4. Branch'i push edin: `git push origin feature/yeni-ozellik`
5. Pull Request açın

### Commit Mesajı Formatı

```
feat: yeni özellik
fix: hata düzeltme
docs: dokümantasyon güncelleme
style: kod formatı
refactor: kod iyileştirme
test: test ekleme
chore: build/config değişiklikleri
```

---

## 📚 Kaynaklar

- [RSBot GitHub](https://github.com/myildirimofficial/RSBot)
- [SilkroadSecurityJS](https://github.com/Duckers/silkroad-security-js)
- [Node.js Documentation](https://nodejs.org/docs/)
- [Silkroad Protocol Wiki](https://wiki.project-silkroad.com/)

---

## 📝 Lisans

Bu proje **MIT License** altında lisanslanmıştır. Eğitim ve araştırma amaçlı kullanım içindir. Ticari kullanım yasaktır.

---

## 👥 İletişim & Destek

- **Issues**: GitHub Issues üzerinden sorun bildirin
- **Discussions**: Genel sorular için GitHub Discussions
- **Wiki**: Detaylı dokümantasyon için README.md

---

**Son Güncelleme:** Mayıs 2024  
**Versiyon:** 1.0.0  
**Desteklenen Server:** TRSRO v1.8.8
