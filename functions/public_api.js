// Ridgegear public API — v1.
//
// Single HTTP entry point served by a Cloud Function (Gen2, region
// europe-west9, set via setGlobalOptions in index.js):
//   POST /oauth/token   — server-to-server code exchange (RFC 6749,
//                          authorization_code grant), delegated to the
//                          shared OAuth provider core (see
//                          functions/vendor/oauth-provider-core).
//
// No business-data route yet (e.g. a future /v1/gear) — displaying/consuming
// Ridgegear data from another app is out of scope for this change; only the
// account-connection mechanism is implemented here.
//
// onRequest (plain HTTP), not onCall: this endpoint is meant to be consumed
// by third-party backends (e.g. Planerz), not the Firebase client SDK.

const { onRequest } = require('firebase-functions/v2/https');
const { model, createTokenHandler } = require('./vendor/oauth-provider-core');

const { handleToken, setCors } = createTokenHandler(model);

exports.publicApi = onRequest(async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  const path = req.path || '/';

  if (path === '/oauth/token' && req.method === 'POST') {
    await handleToken(req, res);
    return;
  }

  res.status(404).json({ error: 'not_found' });
});
