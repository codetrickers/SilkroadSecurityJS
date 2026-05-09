# TRSRO Clientless Bot

Node.js tabanlı Silkroad Online (TRSRO) clientless bot. RSBot'tan esinlenerek geliştirilmiştir.

## ⚠️ ÖNEMLİ UYARI

Bu yazılım sadece **eğitim ve araştırma** amaçlıdır. Canlı sunucularda kullanılması:
- Oyunun hizmet şartlarını ihlal eder
- Hesabınızın yasaklanmasına neden olabilir
- Yasal sorunlar doğurabilir

**Kullanım sorumluluğu tamamen kullanıcıya aittir.**

## 📋 Gereksinimler

- Node.js >= 14.0.0
- npm veya yarn
- silkroad-security paketi (otomatik yüklenir)

## 🚀 Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Veya manuel olarak
npm install silkroad-security --ignore-scripts
```

## ⚙️ Yapılandırma

`config/default.json` dosyasını düzenleyin:

```json
{
  "server": {
    "name": "TRSRO",
    "host": "95.173.208.164",
    "port": 15779,
    "version": "1.8.8",
    "locale": "TR",
    "securityVersion": 3
  },
  "account": {
    "username": "YOUR_USERNAME",
    "password": "YOUR_PASSWORD"
  },
  "character": {
    "name": "YOUR_CHARACTER_NAME",
    "autoLogin": true
  }
}
```

**Önemli:** Kullanıcı adınızı ve şifrenizi girmeyi unutmayın!

## 🎮 Kullanım

### Temel Başlatma

```bash
node index.js
```

### Bot ile Başlatma (Gelişmiş)

```bash
node index-with-bot.js
```

## 📁 Proje Yapısı

```
sro-bot/
├── config/
│   └── default.json      # Yapılandırma dosyası
├── src/
│   ├── client.js         # Ana istemci sınıfı
│   ├── packets.js        # Packet tanımları ve handler
│   └── bot.js            # Bot modülü (otomatik farm, pickup vb.)
├── logs/                 # Log dosyaları
├── index.js              # Temel başlatıcı
├── index-with-bot.js     # Bot modülü ile başlatıcı
└── package.json
```

## 🔧 Özellikler

### Temel
- ✅ Güvenli bağlantı (Blowfish şifreleme)
- ✅ Oturum açma/karakter seçimi
- ✅ Dünya giriş otomasyonu
- ✅ Heartbeat (kalp atışı) yönetimi
- ✅ Otomatik yeniden bağlanma

### Bot Modülü
- 🔄 Otomatik iksir kullanımı (HP/MP)
- 📦 Eşya toplama (pickup)
- ⚔️ Otomatik farm/grinding
- 🗺️ Navigasyon ve hareket
- 💬 Sohbet mesajları gönderme
- 📊 Envanter yönetimi

## 📦 Mevcut Packet'lar

### Client -> Server
- `0x610` - Login isteği
- `0x710` - Karakter listesi
- `0x711` - Karakter seçimi
- `0x714` - Dünyaya giriş
- `0x702` - Sohbet mesajı
- `0x70C` - Hareket
- `0x70D` - Dur
- `0x708` - Eşya kullan
- `0x71A` - Eşya al

### Server -> Client
- `0x611` - Login cevabı
- `0xB10` - Karakter listesi
- `0xB11` - Karakter seçim cevabı
- `0xB14` - Dünya giriş cevabı
- `0xB01` - Sistem mesajı
- `0xB03` - Sohbet mesajı
- `0x301` - Çevre verisi (pozisyon)
- `0x302` - Varlık spawn
- `0xB05` - Envanter verisi

## 🔌 Kendi Botunuzu Geliştirme

```javascript
const SRClient = require('./src/client');
const BotModule = require('./src/bot');
const config = require('./config/default.json');

const client = new SRClient(config);
let bot;

client.on('enterWorld', () => {
  // Bot modülünü başlat
  bot = new BotModule(client, config);
  
  // Örnek: Otomatik pickup'u etkinleştir
  bot.enablePickup();
  
  // Örnek: Sohbet mesajı gönder
  bot.chat('Merhaba dünya!');
});

client.connect();
```

## 🛠️ Geliştirme

### Yeni Packet Eklemek

1. `src/packets.js` dosyasına opcode ekleyin:
```javascript
CLIENT_CUSTOM_REQ: 0xXXX,
SERVER_CUSTOM_RESP: 0xXXX,
```

2. Handler kaydedin:
```javascript
this.packetHandler.register(Opcodes.SERVER_CUSTOM_RESP, (reader) => {
  const data = reader.readUint32();
  console.log('Custom data:', data);
});
```

3. Göndermek için:
```javascript
const writer = new SilkroadSecurity.Writer();
writer.writeUint32(value);
client.sendPacket(Opcodes.CLIENT_CUSTOM_REQ, writer);
```

## ⚡ Performans İpuçları

- Packet flood'dan kaçının (rate limiting ekleyin)
- Büyük veri işlemlerini async yapın
- Gereksiz log'ları production'da kapatın
- Connection pooling kullanın (multi-bot için)

## 🐛 Sorun Giderme

### "Login failed" hatası
- Kullanıcı adı/şifre kontrol edin
- Sunucu çevrimiçi mi kontrol edin
- Security version doğru mu? (genellikle 3)

### "Decryption error" hatası
- Security version yanlış olabilir
- Packet structure değişmiş olabilir
- Server farklı encryption kullanıyor olabilir

### Bağlantı kopuyor
- Heartbeat interval'i kontrol edin (5 saniye önerilir)
- Firewall/proxy ayarlarını kontrol edin
- Sunucu IP/port doğru mu?

## 📚 Kaynaklar

- [RSBot GitHub](https://github.com/myildirimofficial/RSBot)
- [SilkroadSecurityJS](https://github.com/Duckers/silkroad-security-js)
- [Silkroad Protocol Documentation](https://wiki.project-silkroad.com/)

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje eğitim amaçlıdır. Ticari kullanım yasaktır.

## 👥 İletişim

Sorularınız için issue açabilirsiniz.

---

**Not:** Bu bot TRSRO (Turkish Silkroad Online) 1.8.8 versiyonu için optimize edilmiştir. Diğer serverlarda farklı opcode'lar kullanılabilir.
