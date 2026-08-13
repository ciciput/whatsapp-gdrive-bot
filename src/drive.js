const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const { logger } = require('./logger');
const { FOLDER_NAMES } = require('./constants');

class GoogleDriveManager {
  constructor(auth) {
    this.drive = google.drive({ version: 'v3', auth });
    this.auth = auth;
    this.folderCache = {};
  }

  /**
   * Get or create folder in Google Drive
   */
  async getOrCreateFolder(folderName, parentId = 'root') {
    try {
      // Check cache first
      const cacheKey = `${parentId}/${folderName}`;
      if (this.folderCache[cacheKey]) {
        return this.folderCache[cacheKey];
      }

      // Search for existing folder
      const response = await this.drive.files.list({
        q: `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`,
        spaces: 'drive',
        fields: 'files(id, name)',
        pageSize: 1,
      });

      if (response.data.files.length > 0) {
        const folderId = response.data.files[0].id;
        this.folderCache[cacheKey] = folderId;
        logger.info(`📁 Found existing folder: ${folderName}`);
        return folderId;
      }

      // Create new folder
      const createResponse = await this.drive.files.create({
        resource: {
          name: folderName,
          mimeType: 'application/vnd.google-apps.folder',
          parents: [parentId],
        },
        fields: 'id',
      });

      const folderId = createResponse.data.id;
      this.folderCache[cacheKey] = folderId;
      logger.success(`✅ Created new folder: ${folderName}`);
      return folderId;
    } catch (error) {
      logger.error('Error in getOrCreateFolder:', error.message);
      throw error;
    }
  }

  /**
   * Upload file to Google Drive
   */
  async uploadFile(filePath, fileName, folderId = 'root') {
    try {
      const fileMetadata = {
        name: fileName,
        parents: [folderId],
      };

      const media = {
        mimeType: this.getMimeType(filePath),
        body: fs.createReadStream(filePath),
      };

      const response = await this.drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id, name, webViewLink',
      });

      logger.success(`📤 File uploaded: ${fileName}`);
      return response.data;
    } catch (error) {
      logger.error('Upload error:', error.message);
      throw error;
    }
  }

  /**
   * Save text message to Google Drive
   */
  async saveTextMessage(content, title = null) {
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const folderName = `Messages - ${timestamp.split('-').slice(0, 2).join('-')}`; // YYYY-MM
      
      const folderId = await this.getOrCreateFolder(folderName, process.env.BOT_FOLDER_ID || 'root');
      
      const fileName = title || `message-${Date.now()}.txt`;
      const tempPath = path.join(__dirname, `../temp/${fileName}`);
      
      // Create temp directory if not exists
      if (!fs.existsSync(path.join(__dirname, '../temp'))) {
        fs.mkdirSync(path.join(__dirname, '../temp'));
      }
      
      // Write content to temp file
      fs.writeFileSync(tempPath, content);
      
      // Upload to Drive
      const result = await this.uploadFile(tempPath, fileName, folderId);
      
      // Clean up temp file
      fs.unlinkSync(tempPath);
      
      return result;
    } catch (error) {
      logger.error('Error in saveTextMessage:', error.message);
      throw error;
    }
  }

  /**
   * List files in folder
   */
  async listFiles(folderName = null, limit = 10) {
    try {
      let query = 'trashed=false';
      
      if (folderName) {
        const folderId = await this.getOrCreateFolder(folderName, process.env.BOT_FOLDER_ID || 'root');
        query += ` and '${folderId}' in parents`;
      } else {
        query += ` and '${process.env.BOT_FOLDER_ID || 'root'}' in parents`;
      }

      const response = await this.drive.files.list({
        q: query,
        spaces: 'drive',
        fields: 'files(id, name, mimeType, createdTime, size)',
        pageSize: limit,
        orderBy: 'createdTime desc',
      });

      return response.data.files;
    } catch (error) {
      logger.error('Error in listFiles:', error.message);
      throw error;
    }
  }

  /**
   * Search files by name
   */
  async searchFiles(query, limit = 10) {
    try {
      const response = await this.drive.files.list({
        q: `name contains '${query}' and '${process.env.BOT_FOLDER_ID || 'root'}' in parents and trashed=false`,
        spaces: 'drive',
        fields: 'files(id, name, mimeType, createdTime, size, webViewLink)',
        pageSize: limit,
      });

      return response.data.files;
    } catch (error) {
      logger.error('Error in searchFiles:', error.message);
      throw error;
    }
  }

  /**
   * Delete file from Google Drive
   */
  async deleteFile(fileId) {
    try {
      await this.drive.files.delete({ fileId });
      logger.success(`🗑️  File deleted: ${fileId}`);
      return true;
    } catch (error) {
      logger.error('Error in deleteFile:', error.message);
      throw error;
    }
  }

  /**
   * Get file download link
   */
  async getFileDownloadLink(fileId) {
    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        fields: 'webViewLink, webContentLink',
      });

      return response.data;
    } catch (error) {
      logger.error('Error in getFileDownloadLink:', error.message);
      throw error;
    }
  }

  /**
   * Get storage quota
   */
  async getStorageQuota() {
    try {
      const response = await this.drive.about.get({
        fields: 'storageQuota',
      });

      const quota = response.data.storageQuota;
      return {
        limit: quota.limit,
        usage: quota.usage,
        percentage: Math.round((quota.usage / quota.limit) * 100),
      };
    } catch (error) {
      logger.error('Error in getStorageQuota:', error.message);
      throw error;
    }
  }

  /**
   * Get MIME type based on file extension
   */
  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.txt': 'text/plain',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.mp4': 'video/mp4',
      '.avi': 'video/x-msvideo',
      '.mp3': 'audio/mpeg',
      '.wav': 'audio/wav',
      '.zip': 'application/zip',
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }
}

module.exports = GoogleDriveManager;
