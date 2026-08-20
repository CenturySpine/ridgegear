// Ridgegear public API — v1.
//
// Three HTTP entry points served by a single Cloud Function (Gen2, region
// europe-west9, set via setGlobalOptions in index.js):
//   POST /oauth/token              — server-to-server code exchange (RFC
//                                    6749, authorization_code grant),
//                                    delegated to the shared OAuth provider
//                                    core (see functions/vendor/oauth-provider-core).
//   GET  /v1/projects              — the caller's projects (Ridgegear-specific
//                                    business logic, stays here).
//   GET  /v1/projects/:id/weight   — a project's total carried pack weight.
//
// All onRequest (plain HTTP), not onCall: this API is meant to be consumed
// by third-party backends (e.g. Planerz), not the Firebase client SDK.

const admin = require('firebase-admin');
const { FieldValue } = require('firebase-admin/firestore');
const { onRequest } = require('firebase-functions/v2/https');
const { model, createTokenHandler } = require('./vendor/oauth-provider-core');

const { handleToken, setCors } = createTokenHandler(model);

/** Pure mapping helper — kept separate from Firestore access for testability. */
function mapProjectToApiShape(projectId, project) {
  return {
    id: projectId,
    name: (project.name || '').trim(),
    date: project.date || null,
    endDate: project.endDate || null,
    location: (project.location || '').trim(),
  };
}

/**
 * Total carried pack weight (grams) for a project — mirrors the `carried()`
 * reducer in src/components/projects/project-checklist.tsx, with API-only
 * defaults (different from that component's initial UI state, on request):
 * `activeDay` defaults to "today" once the trip has started, and water is
 * excluded by default (`includeWater: false`).
 *
 * @param {Array<object>} items - a project's `items` subcollection docs
 * @param {Map<string, object>} gearItemsById - the owner's gearItems, keyed by id
 * @param {{ activeDay: string, includeWater: boolean }} options
 */
function computeProjectTotalWeightGrams(items, gearItemsById, options) {
  const { activeDay, includeWater } = options;

  function capacityMlFor(item) {
    if (item.capacityMlSnapshot !== undefined) return item.capacityMlSnapshot;
    const gearItem = gearItemsById.get(item.gearItemId);
    return gearItem && gearItem.category === 'hydratation'
      ? gearItem.capacityMl
      : undefined;
  }

  function filledMlFor(item, capacityMl) {
    if (item.filledMl !== undefined) return item.filledMl;
    return capacityMl !== undefined ? capacityMl * item.quantity : 0;
  }

  // Uses the gear item's current weight so edits made in Matériel (e.g. correcting a wrong
  // empty weight) are reflected here, falling back to the frozen snapshot only when the gear
  // item was deleted from the inventory. Mirrors weightGramsFor() in project-checklist.tsx.
  function weightGramsFor(item, gearItem) {
    return (gearItem && gearItem.weightGrams) ?? item.weightGramsSnapshot;
  }

  function carried(item) {
    if (item.outOfBag) return 0;
    const gearItem = gearItemsById.get(item.gearItemId);
    const capacityMl = capacityMlFor(item);
    const waterGrams =
      includeWater && capacityMl !== undefined
        ? filledMlFor(item, capacityMl)
        : 0;
    const unitWeight = weightGramsFor(item, gearItem);
    if (
      activeDay &&
      gearItem &&
      gearItem.category === 'alimentation' &&
      Array.isArray(item.days) &&
      item.days.length > 0
    ) {
      const consumedUnits = Math.min(
        item.quantity,
        item.days.filter((d) => d < activeDay).length,
      );
      const remainingUnits = item.quantity - consumedUnits;
      const packagingWeight = Math.max(
        0,
        unitWeight - (gearItem.netWeightGrams || 0),
      );
      return consumedUnits * packagingWeight + remainingUnits * unitWeight;
    }
    return unitWeight * item.quantity + waterGrams;
  }

  return items.reduce((sum, item) => sum + carried(item), 0);
}

/** "Today" if the trip has started, else the project's first day. */
function resolveActiveDay(project) {
  const todayIso = new Date().toISOString().slice(0, 10);
  const startDate = project.date || todayIso;
  return todayIso >= startDate ? todayIso : startDate;
}

async function handleProjectsList(req, res) {
  const auth = await authenticate(req, res);
  if (!auth) return;
  const { uid } = auth;

  const db = admin.firestore();
  const snap = await db.collection('users').doc(uid).collection('projects').get();
  const projects = snap.docs.map((doc) => mapProjectToApiShape(doc.id, doc.data()));

  res.status(200).json({ projects });
}

async function handleProjectWeight(req, res, projectId) {
  const auth = await authenticate(req, res);
  if (!auth) return;
  const { uid } = auth;

  const db = admin.firestore();
  const projectRef = db.collection('users').doc(uid).collection('projects').doc(projectId);
  const [projectSnap, itemsSnap, gearItemsSnap] = await Promise.all([
    projectRef.get(),
    projectRef.collection('items').get(),
    db.collection('users').doc(uid).collection('gearItems').get(),
  ]);

  if (!projectSnap.exists) {
    res.status(404).json({ error: 'not_found' });
    return;
  }

  const gearItemsById = new Map(
    gearItemsSnap.docs.map((doc) => [doc.id, doc.data()]),
  );
  const items = itemsSnap.docs.map((doc) => doc.data());
  const activeDay = resolveActiveDay(projectSnap.data());
  const totalWeightGrams = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay,
    includeWater: false,
  });

  res.status(200).json({ totalWeightGrams });
}

/** Shared Bearer-token auth + scope check for the /v1/* routes. */
async function authenticate(req, res) {
  const authHeader = req.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    res.status(401).json({ error: 'unauthorized' });
    return null;
  }

  const token = await model.getAccessToken(match[1].trim());
  if (!token || token.accessTokenExpiresAt.getTime() < Date.now()) {
    res.status(401).json({ error: 'unauthorized' });
    return null;
  }
  if (!model.verifyScope(token, 'gear.read')) {
    res.status(403).json({ error: 'insufficient_scope' });
    return null;
  }

  const tokenHash = model.hashSecret(match[1].trim());
  const db = admin.firestore();
  Promise.all([
    db.collection('oauthAccessTokens').doc(tokenHash).set(
      { lastUsedAt: FieldValue.serverTimestamp() },
      { merge: true },
    ),
    db
      .collection('users')
      .doc(token.user.uid)
      .collection('connectedApps')
      .doc(token.client.id)
      .set({ lastUsedAt: FieldValue.serverTimestamp() }, { merge: true }),
  ]).catch(() => {
    // Best-effort bookkeeping; never block the response on it.
  });

  return { uid: token.user.uid };
}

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
  if (path === '/v1/projects' && req.method === 'GET') {
    await handleProjectsList(req, res);
    return;
  }
  const weightMatch = /^\/v1\/projects\/([^/]+)\/weight$/.exec(path);
  if (weightMatch && req.method === 'GET') {
    await handleProjectWeight(req, res, weightMatch[1]);
    return;
  }

  res.status(404).json({ error: 'not_found' });
});

exports.mapProjectToApiShape = mapProjectToApiShape;
exports.computeProjectTotalWeightGrams = computeProjectTotalWeightGrams;
exports.resolveActiveDay = resolveActiveDay;
