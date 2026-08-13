const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { logger } = require('./logger');
const { authorize } = require('./auth');
const GoogleDriveManager = require('./drive');
const CommandHandler = require('./commands');
const fs = require('fs');
const path = require('path');

let client;
let driveManager;
let commandHandler;

/**
 * Initialize WhatsApp Bot
 */
async function initBot() {
  try {
    // Initialize Google Drive
    logger.info('🔐 Initializing Google Drive authentication...');
    const auth = await authorize();
    driveManager = new GoogleDriveManager(auth);
    logger.success('✅ Google Drive authenticated');

    // Initialize Command Handler
    commandHandler = new CommandHandler(driveManager);

    // Initialize WhatsApp Client
    logger.info('📱 Initializing WhatsApp client...');
    client = new Client({
      authStrategy: new LocalAuth(),
      puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      }
    });

    // QR Code
    client.on('qr', (qr) => {
      logger.info('📲 Scan this QR code with WhatsApp:');
      qrcode.generate(qr, { small: true });
    });

    // Ready event
    client.on('ready', () => {
      logger.success('✅ WhatsApp Bot is ready!');
    });

    // Message handler
    client.on('message', async (message) => {
      try {
        // Log incoming message
        logger.info(`📨 Message from ${message.from}: ${message.body.substring(0, 50)}`);

        // Handle commands
        if (commandHandler.isCommand(message.body)) {
          await commandHandler.handleCommand(message, message.body);
          return;
        }

        // Handle media files
        if (message.hasMedia) {
          await handleMediaMessage(message);
          return;
        }

      } catch (error) {
        logger.error('Error handling message:', error.message);
      }
    });

    // Authenticated event
    client.on('authenticated', () => {
      logger.success('✅ WhatsApp authenticated');
    });

    // Authentication failure
    client.on('auth_failure', (msg) => {
      logger.error('❌ Authentication failed:', msg);
    });

    // Disconnected
    client.on('disconnected', (reason) => {
      logger.warn('⚠️  WhatsApp disconnected:', reason);
    });

    // Initialize client
    await client.initialize();

  } catch (error) {
    logger.error('❌ Failed to initialize bot:', error.message);
    process.exit(1);
  }
}

/**
 * Handle media message
 */
async function handleMediaMessage(message) {
  try {
    const media = await message.downloadMedia();
    if (!media) {
      logger.warn('Failed to download media');
      return;
    }

    // Determine file type and folder
    const mimeType = media.mimetype.split('/')[0];
    const ext = media.mimetype.split('/')[1];
    const timestamp = new Date().toISOString().split('T')[0];
    const fileName = `${message.id.id}_${timestamp}.${ext}`;
    const tempPath = path.join(__dirname, `../temp/${fileName}`);

    // Create temp directory
    if (!fs.existsSync(path.join(__dirname, '../temp'))) {
      fs.mkdirSync(path.join(__dirname, '../temp'));
    }

    // Write file
    fs.writeFileSync(tempPath, media.data, 'base64');

    // Determine folder based on media type
    let folderName;
    switch (mimeType) {
      case 'image':
        folderName = 'WhatsApp Images';
        break;
      case 'video':
        folderName = 'WhatsApp Videos';
        break;
      case 'audio':
        folderName = 'WhatsApp Audio';
        break;
      default:
        folderName = 'WhatsApp Media';
    }

    // Get or create folder
    const folderId = await driveManager.getOrCreateFolder(
      folderName,
      process.env.BOT_FOLDER_ID || 'root'
    );

    // Upload to Drive
    const result = await driveManager.uploadFile(tempPath, fileName, folderId);

    // Clean up temp file
    fs.unlinkSync(tempPath);

    // Send confirmation
    await message.reply(
      `✅ Media saved to Google Drive!\n` +
      `📄 File: ${result.name}\n` +
      `🔗 Link: ${result.webViewLink}`
    );

    logger.success(`📤 Media uploaded: ${fileName}`);

  } catch (error) {
    logger.error('Error handling media:', error.message);
    await message.reply('❌ Failed to upload media. Please try again.');
  }
}

/**
 * Graceful shutdown
 */
async function shutdown() {
  logger.info('⏹️  Shutting down...');
  if (client) {
    await client.destroy();
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

module.exports = { initBot, client, driveManager };
