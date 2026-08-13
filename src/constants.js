const COMMANDS = {
  SAVE: '!save',
  LIST: '!list',
  SEARCH: '!search',
  DOWNLOAD: '!download',
  STATS: '!stats',
  HELP: '!help',
  DELETE: '!delete'
};

const FOLDER_NAMES = {
  MEDIA: 'WhatsApp Media',
  MESSAGES: 'WhatsApp Messages',
  DOCUMENTS: 'WhatsApp Documents',
  IMAGES: 'WhatsApp Images',
  VIDEOS: 'WhatsApp Videos',
  AUDIO: 'WhatsApp Audio'
};

const MIME_TYPES = {
  IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  VIDEO: ['video/mp4', 'video/quicktime', 'video/x-msvideo'],
  AUDIO: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/aac'],
  DOCUMENT: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  TEXT: ['text/plain']
};

const HELP_TEXT = `
📱 *WhatsApp Google Drive Bot* 📱

*Available Commands:*

1️⃣ *!save <text>*
   Save text message to Google Drive
   Example: !save Important note here

2️⃣ *!list* atau *!list <folder>*
   Show list of saved files
   Example: !list Images

3️⃣ *!search <keyword>*
   Search files by keyword
   Example: !search presentation

4️⃣ *!download <filename>*
   Download file from Google Drive
   Example: !download mydoc.pdf

5️⃣ *!stats*
   Show storage statistics

6️⃣ *!delete <filename>*
   Delete file from Google Drive
   Example: !delete oldfile.txt

7️⃣ *!help*
   Show this help message

---

💡 *Tips:*
• Send media/files directly - bot will auto-save to Google Drive
• Use clear filenames for easy searching
• Check your Google Drive folder: ${process.env.BOT_FOLDER_ID || 'WhatsApp Storage'}

`;

module.exports = { COMMANDS, FOLDER_NAMES, MIME_TYPES, HELP_TEXT };
