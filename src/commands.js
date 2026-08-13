const { COMMANDS, HELP_TEXT } = require('./constants');
const { logger } = require('./logger');

class CommandHandler {
  constructor(driveManager) {
    this.drive = driveManager;
  }

  /**
   * Parse and handle commands
   */
  async handleCommand(message, text) {
    const args = text.trim().split(' ');
    const command = args[0].toLowerCase();

    switch (command) {
      case COMMANDS.SAVE:
        return await this.cmdSave(message, args);
      case COMMANDS.LIST:
        return await this.cmdList(message, args);
      case COMMANDS.SEARCH:
        return await this.cmdSearch(message, args);
      case COMMANDS.DOWNLOAD:
        return await this.cmdDownload(message, args);
      case COMMANDS.DELETE:
        return await this.cmdDelete(message, args);
      case COMMANDS.STATS:
        return await this.cmdStats(message);
      case COMMANDS.HELP:
        return await this.cmdHelp(message);
      default:
        return null;
    }
  }

  /**
   * !save <text> - Save text message
   */
  async cmdSave(message, args) {
    try {
      if (args.length < 2) {
        await message.reply('❌ Usage: !save <text>\nExample: !save Important meeting notes');
        return;
      }

      const content = args.slice(1).join(' ');
      const result = await this.drive.saveTextMessage(content);

      await message.reply(
        `✅ Message saved to Google Drive!\n` +
        `📄 File: ${result.name}\n` +
        `🔗 Link: ${result.webViewLink}`
      );

      logger.success('Message saved by user:', message.from);
    } catch (error) {
      logger.error('cmdSave error:', error.message);
      await message.reply('❌ Failed to save message. Please try again.');
    }
  }

  /**
   * !list [folder] - List files
   */
  async cmdList(message, args) {
    try {
      const folderName = args.length > 1 ? args.slice(1).join(' ') : null;
      const files = await this.drive.listFiles(folderName, 10);

      if (files.length === 0) {
        await message.reply('📭 No files found.');
        return;
      }

      let response = folderName 
        ? `📁 Files in "${folderName}":\n\n`
        : `📁 Recent files:\n\n`;

      files.forEach((file, index) => {
        const date = new Date(file.createdTime).toLocaleDateString('id-ID');
        const size = file.size ? `(${Math.round(file.size / 1024)} KB)` : '';
        response += `${index + 1}. ${file.name} ${size}\n   📅 ${date}\n\n`;
      });

      response += `💡 Use: !download <filename> to download`;

      await message.reply(response);
    } catch (error) {
      logger.error('cmdList error:', error.message);
      await message.reply('❌ Failed to list files. Please try again.');
    }
  }

  /**
   * !search <keyword> - Search files
   */
  async cmdSearch(message, args) {
    try {
      if (args.length < 2) {
        await message.reply('❌ Usage: !search <keyword>\nExample: !search document');
        return;
      }

      const keyword = args.slice(1).join(' ');
      const results = await this.drive.searchFiles(keyword, 10);

      if (results.length === 0) {
        await message.reply(`🔍 No files found for "${keyword}"`);
        return;
      }

      let response = `🔍 Search results for "${keyword}":\n\n`;

      results.forEach((file, index) => {
        const date = new Date(file.createdTime).toLocaleDateString('id-ID');
        const size = file.size ? `(${Math.round(file.size / 1024)} KB)` : '';
        response += `${index + 1}. ${file.name} ${size}\n   📅 ${date}\n\n`;
      });

      response += `💡 Use: !download <filename> to download`;

      await message.reply(response);
    } catch (error) {
      logger.error('cmdSearch error:', error.message);
      await message.reply('❌ Search failed. Please try again.');
    }
  }

  /**
   * !download <filename> - Get download link
   */
  async cmdDownload(message, args) {
    try {
      if (args.length < 2) {
        await message.reply('❌ Usage: !download <filename>');
        return;
      }

      const filename = args.slice(1).join(' ');
      const files = await this.drive.searchFiles(filename, 1);

      if (files.length === 0) {
        await message.reply(`❌ File "${filename}" not found.`);
        return;
      }

      const file = files[0];
      const downloadInfo = await this.drive.getFileDownloadLink(file.id);

      await message.reply(
        `📥 Download: ${file.name}\n\n` +
        `🔗 Link: ${downloadInfo.webViewLink}\n\n` +
        `💾 Direct: ${downloadInfo.webContentLink || 'Not available for this file type'}`
      );
    } catch (error) {
      logger.error('cmdDownload error:', error.message);
      await message.reply('❌ Failed to get download link. Please try again.');
    }
  }

  /**
   * !delete <filename> - Delete file
   */
  async cmdDelete(message, args) {
    try {
      if (args.length < 2) {
        await message.reply('❌ Usage: !delete <filename>');
        return;
      }

      const filename = args.slice(1).join(' ');
      const files = await this.drive.searchFiles(filename, 1);

      if (files.length === 0) {
        await message.reply(`❌ File "${filename}" not found.`);
        return;
      }

      const file = files[0];
      await this.drive.deleteFile(file.id);

      await message.reply(`🗑️  File deleted: ${file.name}`);
    } catch (error) {
      logger.error('cmdDelete error:', error.message);
      await message.reply('❌ Failed to delete file. Please try again.');
    }
  }

  /**
   * !stats - Show storage statistics
   */
  async cmdStats(message) {
    try {
      const quota = await this.drive.getStorageQuota();
      const usedGB = (quota.usage / 1024 / 1024 / 1024).toFixed(2);
      const limitGB = (quota.limit / 1024 / 1024 / 1024).toFixed(2);

      await message.reply(
        `📊 *Storage Statistics*\n\n` +
        `Used: ${usedGB} GB\n` +
        `Limit: ${limitGB} GB\n` +
        `Usage: ${quota.percentage}%\n\n` +
        `${'█'.repeat(Math.round(quota.percentage / 5))}${'░'.repeat(20 - Math.round(quota.percentage / 5))}`
      );
    } catch (error) {
      logger.error('cmdStats error:', error.message);
      await message.reply('❌ Failed to get storage stats. Please try again.');
    }
  }

  /**
   * !help - Show help
   */
  async cmdHelp(message) {
    try {
      await message.reply(HELP_TEXT);
    } catch (error) {
      logger.error('cmdHelp error:', error.message);
      await message.reply('❌ Failed to show help.');
    }
  }

  /**
   * Check if message is a command
   */
  isCommand(text) {
    return text.startsWith(process.env.BOT_PREFIX || '!');
  }
}

module.exports = CommandHandler;
