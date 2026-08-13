require('dotenv').config();
const { initBot } = require('./src/bot');
const { logger } = require('./src/logger');

// Start WhatsApp Bot
logger.info('🤖 Starting WhatsApp Google Drive Bot...');

try {
  initBot();
  logger.info('✅ Bot initialized successfully');
} catch (error) {
  logger.error('❌ Failed to initialize bot:', error);
  process.exit(1);
}

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('⏹️  Shutting down gracefully...');
  process.exit(0);
});
