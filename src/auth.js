const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const { logger } = require('./logger');

const SCOPES = ['https://www.googleapis.com/auth/drive.file'];
const TOKEN_PATH = path.join(__dirname, '../token.json');
const CREDENTIALS_PATH = path.join(__dirname, '../credentials.json');

/**
 * Load or create an OAuth2 client with the given credentials
 */
async function authorize() {
  try {
    if (!fs.existsSync(CREDENTIALS_PATH)) {
      throw new Error('credentials.json not found. Please setup Google Drive API first.');
    }

    const credentials = JSON.parse(fs.readFileSync(CREDENTIALS_PATH));
    const { client_secret, client_id, redirect_uris } = credentials.installed;
    
    const oAuth2Client = new google.auth.OAuth2(
      client_id,
      client_secret,
      redirect_uris[0]
    );

    // Check if token exists
    if (fs.existsSync(TOKEN_PATH)) {
      const token = JSON.parse(fs.readFileSync(TOKEN_PATH));
      oAuth2Client.setCredentials(token);
      logger.success('✅ Using existing token');
      return oAuth2Client;
    }

    // Get new token
    const authUrl = oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
    });

    logger.info('🔐 Please authenticate by visiting:', authUrl);
    throw new Error('Manual authentication required. Visit URL above and save token.');
  } catch (error) {
    logger.error('Auth Error:', error.message);
    throw error;
  }
}

/**
 * Save token to file
 */
function saveToken(token) {
  fs.writeFileSync(TOKEN_PATH, JSON.stringify(token, null, 2));
  logger.success('✅ Token saved to', TOKEN_PATH);
}

/**
 * Refresh token if needed
 */
async function ensureValidToken(auth) {
  try {
    const credentials = auth.credentials;
    
    if (credentials.expiry_date && credentials.expiry_date < Date.now()) {
      logger.info('🔄 Refreshing token...');
      const newCredentials = await auth.refreshAccessToken();
      saveToken(newCredentials.credentials);
      return auth;
    }
    
    return auth;
  } catch (error) {
    logger.error('Token refresh failed:', error.message);
    throw error;
  }
}

module.exports = { authorize, saveToken, ensureValidToken };
