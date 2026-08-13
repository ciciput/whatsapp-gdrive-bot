# 📱 WhatsApp Google Drive Bot

Bot WhatsApp dengan integrasi Google Drive untuk menyimpan media dan pesan penting.

## ✨ Fitur Utama

### 1️⃣ Upload Media ke Google Drive
- Otomatis simpan foto, video, dokumen ke Google Drive
- Folder terorganisir per tanggal/pengirim
- Notifikasi link setelah upload sukses

### 2️⃣ Save Chat Messages
- Simpan pesan penting dengan format TXT/PDF
- Gunakan command `!save <teks>` untuk menyimpan
- Folder otomatis per bulan

### 3️⃣ List & Retrieve Files
- Lihat daftar file: `!list`
- Download file: `!download <filename>`
- Search file: `!search <keyword>`

## 🚀 Quick Start

### Prerequisites
- Node.js v14+
- Google Account dengan Google Drive API enabled
- WhatsApp Account

### Installation

```bash
# Clone repository
git clone https://github.com/ciciput/whatsapp-gdrive-bot.git
cd whatsapp-gdrive-bot

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env dengan credentials Anda

# Jalankan bot
npm start
```

## 🔧 Setup Google Drive API

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru
3. Enable **Google Drive API**
4. Buat **OAuth 2.0 Client ID** (Desktop Application)
5. Download credentials.json
6. Letakkan di folder project
7. Bot akan otomatis request akses pertama kali

## 📋 Commands

| Command | Deskripsi |
|---------|----------|
| `!save <text>` | Simpan pesan ke Google Drive |
| `!list` | Lihat daftar file yang tersimpan |
| `!list <folder>` | Lihat file di folder tertentu |
| `!search <keyword>` | Cari file berdasarkan keyword |
| `!download <filename>` | Download file dari Google Drive |
| `!stats` | Lihat statistik penyimpanan |
| `!help` | Tampilkan semua commands |

## 📁 Project Structure

```
whatsapp-gdrive-bot/
├── index.js                 # Entry point
├── .env.example            # Environment template
├── package.json            # Dependencies
├── README.md              # Documentation
│
├── src/
│   ├── bot.js             # WhatsApp bot logic
│   ├── drive.js           # Google Drive API wrapper
│   ├── commands.js        # Bot commands handler
│   ├── auth.js            # Google OAuth authentication
│   ├── utils.js           # Utility functions
│   └── logger.js          # Logging system
│
├── config/
│   └── constants.js       # Constants & config
│
└── .gitignore
```

## 🔐 Security

- Jangan commit `credentials.json` dan `token.json`
- Selalu gunakan `.env` untuk secrets
- Limit akses folder di Google Drive
- Use Service Account untuk production

## 📝 License

MIT License - Bebas untuk digunakan

## 👨‍💻 Author

**ciciput** - [GitHub](https://github.com/ciciput)

## 📞 Support

Jika ada masalah, buka issue di repository ini.
