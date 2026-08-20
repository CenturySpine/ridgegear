const test = require('node:test');
const assert = require('node:assert/strict');
const {
  mapProjectToApiShape,
  computeProjectTotalWeightGrams,
  resolveActiveDay,
} = require('./public_api');

test('mapProjectToApiShape: maps the public-safe fields', () => {
  const result = mapProjectToApiShape('project-1', {
    name: 'Tour du Mont-Blanc',
    date: '2026-08-10',
    endDate: '2026-08-17',
    location: 'Chamonix',
  });

  assert.deepEqual(result, {
    id: 'project-1',
    name: 'Tour du Mont-Blanc',
    date: '2026-08-10',
    endDate: '2026-08-17',
    location: 'Chamonix',
  });
});

test('resolveActiveDay: before the trip starts, returns day 1', () => {
  assert.equal(resolveActiveDay({ date: '2999-01-01' }), '2999-01-01');
});

test('resolveActiveDay: once the trip has started, returns today', () => {
  const todayIso = new Date().toISOString().slice(0, 10);
  assert.equal(resolveActiveDay({ date: '2000-01-01' }), todayIso);
});

test('computeProjectTotalWeightGrams: sums simple items by quantity', () => {
  const items = [
    { gearItemId: 'g1', quantity: 2, weightGramsSnapshot: 500, outOfBag: false, days: [] },
    { gearItemId: 'g2', quantity: 1, weightGramsSnapshot: 300, outOfBag: false, days: [] },
  ];
  const gearItemsById = new Map([
    ['g1', { category: 'divers' }],
    ['g2', { category: 'divers' }],
  ]);

  const total = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay: '2026-08-10',
    includeWater: false,
  });

  assert.equal(total, 1300);
});

test('computeProjectTotalWeightGrams: uses the gear item\'s live weight over the frozen snapshot', () => {
  const items = [
    { gearItemId: 'g1', quantity: 1, weightGramsSnapshot: 500, outOfBag: false, days: [] },
    // Gear item deleted from inventory since the item was added — falls back to the snapshot.
    { gearItemId: 'g2', quantity: 1, weightGramsSnapshot: 300, outOfBag: false, days: [] },
  ];
  const gearItemsById = new Map([
    // Weight was corrected in Matériel after this item was added to the project.
    ['g1', { category: 'divers', weightGrams: 650 }],
  ]);

  const total = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay: '2026-08-10',
    includeWater: false,
  });

  assert.equal(total, 950); // 650 (live) + 300 (snapshot fallback), not 500 + 300
});

test('computeProjectTotalWeightGrams: excludes items marked outOfBag', () => {
  const items = [
    { gearItemId: 'g1', quantity: 1, weightGramsSnapshot: 1000, outOfBag: true, days: [] },
  ];
  const total = computeProjectTotalWeightGrams(items, new Map(), {
    activeDay: '2026-08-10',
    includeWater: false,
  });

  assert.equal(total, 0);
});

test('computeProjectTotalWeightGrams: water excluded by default (includeWater: false)', () => {
  const items = [
    {
      gearItemId: 'g1',
      quantity: 1,
      weightGramsSnapshot: 200,
      outOfBag: false,
      days: [],
      capacityMlSnapshot: 1000,
      filledMl: 1000,
    },
  ];
  const gearItemsById = new Map([['g1', { category: 'hydratation' }]]);

  const withoutWater = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay: '2026-08-10',
    includeWater: false,
  });
  const withWater = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay: '2026-08-10',
    includeWater: true,
  });

  assert.equal(withoutWater, 200);
  assert.equal(withWater, 1200);
});

test('computeProjectTotalWeightGrams: food items split consumed vs remaining packaging weight relative to activeDay', () => {
  const items = [
    {
      gearItemId: 'g1',
      quantity: 3,
      weightGramsSnapshot: 100, // includes packaging
      outOfBag: false,
      days: ['2026-08-10', '2026-08-11', '2026-08-12'],
    },
  ];
  const gearItemsById = new Map([
    ['g1', { category: 'alimentation', netWeightGrams: 60 }], // 40g packaging per unit
  ]);

  // activeDay = 2026-08-12: 2 days already passed (10, 11) => 2 consumed, 1 remaining
  const total = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay: '2026-08-12',
    includeWater: false,
  });

  // consumed: 2 * packaging(40) = 80 ; remaining: 1 * full(100) = 100 => 180
  assert.equal(total, 180);
});

test('computeProjectTotalWeightGrams: after the trip ends, all food units are treated as consumed', () => {
  const items = [
    {
      gearItemId: 'g1',
      quantity: 2,
      weightGramsSnapshot: 100,
      outOfBag: false,
      days: ['2026-08-10', '2026-08-11'],
    },
  ];
  const gearItemsById = new Map([
    ['g1', { category: 'alimentation', netWeightGrams: 60 }],
  ]);

  const total = computeProjectTotalWeightGrams(items, gearItemsById, {
    activeDay: '2026-09-01', // well after both days
    includeWater: false,
  });

  // both units consumed => 2 * packaging(40) = 80
  assert.equal(total, 80);
});
