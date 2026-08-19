const admin = require('firebase-admin');
const { setGlobalOptions } = require('firebase-functions/v2');

admin.initializeApp();
setGlobalOptions({ region: 'europe-west9' });

// --- OAuth provider (Ridgegear as an OAuth authorization server) ---
const {
  getOAuthClientPublicInfo,
  authorizeOAuthClient,
  revokeConnectedApp,
  createOAuthClient,
  listOAuthClients,
  deleteOAuthClient,
} = require('./oauth_authorize');
const { publicApi } = require('./public_api');

exports.getOAuthClientPublicInfo = getOAuthClientPublicInfo;
exports.authorizeOAuthClient = authorizeOAuthClient;
exports.revokeConnectedApp = revokeConnectedApp;
exports.createOAuthClient = createOAuthClient;
exports.listOAuthClients = listOAuthClients;
exports.deleteOAuthClient = deleteOAuthClient;
exports.publicApi = publicApi;
