/**
 * Automated API Test & Demo Proof Script (Orang 2)
 * Menjalankan pembuktian instan:
 * 1. Health & Dashboard Stats
 * 2. Dropdown FEFO Auto-Filter (/api/options/batches)
 * 3. Validasi Zod Seragam
 * 4. Query Engine (Search, Filter, Sort, Pagination)
 * 5. Manipulasi Status Ilegal (DRAFT -> APPROVED, Edit Non-DRAFT)
 * 6. Simulasi Double-Request / Race Condition (Optimistic Locking)
 * 7. Simulasi Temperature Excursion (Auto-Quarantine)
 *
 * Cara jalankan:
 *   npm run test:demo
 *   (pastikan server backend sudah menyala di http://localhost:5000)
 */

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api';

let passed = 0;
let failed = 0;

async function req(method, path, body = null) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
}

function assert(condition, label, detail = '') {
  if (condition) {
    passed++;
    console.log(`  [PASS] ${label}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${label}${detail ? ` -> ${detail}` : ''}`);
  }
}

async function run() {
  const tag = Date.now().toString().slice(-6);
  console.log(`\n=== Cold Chain Backend Automated API Test (${BASE_URL}) ===\n`);

  // 1. Health & Dashboard Stats
  console.log('1. Health Check & Dashboard Aggregation');
  const health = await req('GET', '/health');
  assert(health.status === 200 && health.json.success === true, 'GET /api/health returns 200');

  const stats = await req('GET', '/dashboard/stats');
  assert(
    stats.status === 200 &&
      stats.json.data?.shipmentsByStatus !== undefined &&
      stats.json.data?.alerts !== undefined,
    'GET /api/dashboard/stats returns status counts & alerts'
  );

  // 2. Dropdown Options (FEFO & Layak Pakai)
  console.log('\n2. Dropdown Options (/api/options/batches - FEFO Auto-Filter)');
  const optBatches = await req('GET', '/options/batches');
  const batches = optBatches.json.data || [];
  const allUsable = batches.every(
    (b) =>
      b.qaStatus === 'RELEASED' &&
      b.availableQty > 0 &&
      new Date(b.expiryDate) > new Date()
  );
  const isFefoSorted = batches.every(
    (b, i) =>
      i === 0 || new Date(batches[i - 1].expiryDate) <= new Date(b.expiryDate)
  );
  assert(optBatches.status === 200 && allUsable, 'Semua batch di /options/batches berstatus RELEASED, stok > 0, & belum expired');
  assert(isFefoSorted, 'Batch di /options/batches terurut FEFO (expiryDate ASC)');

  // 3. Validasi Zod Seragam
  console.log('\n3. Validasi Request Payload (Zod)');
  const badProduct = await req('POST', '/products', {
    name: 'Invalid Temp',
    manufacturer: 'Lab',
    minTemp: 15,
    maxTemp: 2,
  });
  assert(
    badProduct.status === 400 && badProduct.json.success === false && badProduct.json.errors !== null,
    'POST /api/products (minTemp > maxTemp) ditolak 400 dengan format error Zod seragam',
    JSON.stringify(badProduct.json)
  );

  const badShipment = await req('POST', '/shipments', {
    facilityId: 1,
    items: [],
  });
  assert(
    badShipment.status === 400 && badShipment.json.success === false,
    'POST /api/shipments dengan items kosong ditolak 400'
  );

  // 4. Query Engine (Search, Filter, Sort, Pagination)
  console.log('\n4. Query Engine (GET /api/shipments)');
  const listRes = await req(
    'GET',
    '/shipments?sortBy=createdAt&sortOrder=desc&page=1&limit=5'
  );
  assert(
    listRes.status === 200 &&
      Array.isArray(listRes.json.data) &&
      listRes.json.pagination?.limit === 5,
    'GET /api/shipments mengembalikan data + metadata pagination'
  );

  // Setup data sementara untuk simulasi skenario 5, 6, 7
  const facilitiesRes = await req('GET', '/options/facilities');
  let facilityId = facilitiesRes.json.data?.[0]?.id;
  if (!facilityId) {
    const newFac = await req('POST', '/facilities', {
      name: `RS Demo ${tag}`,
      type: 'RUMAH_SAKIT',
      city: 'Surabaya',
      address: 'Jl. Demo Cold Chain No. 1',
    });
    facilityId = newFac.json.data.id;
  }

  const demoProduct = await req('POST', '/products', {
    name: `Demo Vaksin ${tag}`,
    manufacturer: 'Demo Bio',
    minTemp: 2.0,
    maxTemp: 8.0,
  });
  const productId = demoProduct.json.data.id;

  const raceBatch = await req('POST', '/batches', {
    productId,
    batchNumber: `RACE-${tag}`,
    expiryDate: '2028-12-31',
    availableQty: 10,
    qaStatus: 'RELEASED',
  });
  const raceBatchId = raceBatch.json.data.id;

  // 5. Manipulasi Status Ilegal
  console.log('\n5. Simulasi Manipulasi Status Ilegal');
  const shpA = await req('POST', '/shipments', {
    facilityId,
    actorName: 'Demo Bot',
    notes: 'Uji race & manipulasi status A',
    items: [{ batchId: raceBatchId, quantity: 8 }],
  });
  const shpAId = shpA.json.data.id;

  const illegalSkip = await req('PATCH', `/shipments/${shpAId}/transition`, {
    targetStatus: 'APPROVED',
    actorName: 'Attacker',
    recordedTemp: 4.5,
  });
  assert(
    illegalSkip.status === 400 && illegalSkip.json.success === false,
    'Manipulasi langsung DRAFT -> APPROVED ditolak 400 oleh State Machine',
    illegalSkip.json.message
  );

  // Submit shpA ke PENDING_QA, lalu coba edit via PUT (harus ditolak karena bukan DRAFT)
  const submitA = await req('PATCH', `/shipments/${shpAId}/transition`, {
    targetStatus: 'PENDING_QA',
    actorName: 'Staf Gudang',
  });
  assert(submitA.status === 200, 'Transisi sah DRAFT -> PENDING_QA berhasil (200)');

  const illegalEdit = await req('PUT', `/shipments/${shpAId}`, {
    notes: 'Coba ubah saat PENDING_QA',
  });
  assert(
    illegalEdit.status === 400,
    'Edit shipment saat status PENDING_QA ditolak 400 (hanya DRAFT yang bisa diubah)'
  );

  // 6. Simulasi Double-Request / Race Condition (Optimistic Locking)
  console.log('\n6. Simulasi Double-Request / Race Condition (Optimistic Locking)');
  const shpB = await req('POST', '/shipments', {
    facilityId,
    actorName: 'Demo Bot',
    notes: 'Uji race condition B (berebut stok batch yang sama)',
    items: [{ batchId: raceBatchId, quantity: 8 }],
  });
  const shpBId = shpB.json.data.id;

  await req('PATCH', `/shipments/${shpBId}/transition`, {
    targetStatus: 'PENDING_QA',
    actorName: 'Staf Gudang',
  });

  // Tembak 2 request APPROVE secara bersamaan terhadap stok 10 (masing-masing minta 8 -> total 16!)
  const [res1, res2] = await Promise.all([
    req('PATCH', `/shipments/${shpAId}/transition`, {
      targetStatus: 'APPROVED',
      actorName: 'QA Officer 1',
      recordedTemp: 5.0,
    }),
    req('PATCH', `/shipments/${shpBId}/transition`, {
      targetStatus: 'APPROVED',
      actorName: 'QA Officer 2',
      recordedTemp: 5.0,
    }),
  ]);

  const statuses = [res1.status, res2.status].sort((a, b) => a - b);
  const oneApprovedOneBlocked =
    statuses[0] === 200 && (statuses[1] === 409 || statuses[1] === 400);

  assert(
    oneApprovedOneBlocked,
    `Double-request paralel: tepat 1 APPROVED (200) & 1 ditolak (${statuses[1]})`,
    `Statuses: ${statuses.join(', ')}`
  );

  const batchAfterRace = await req('GET', `/batches/${raceBatchId}`);
  assert(
    batchAfterRace.json.data.availableQty === 2,
    `Stok akhir batch aman = 2 (tidak pernah minus! aktual: ${batchAfterRace.json.data.availableQty})`
  );

  // 7. Simulasi Temperature Excursion (Auto-Quarantine)
  console.log('\n7. Simulasi Temperature Excursion (Auto-Quarantine)');
  const excursionBatch = await req('POST', '/batches', {
    productId,
    batchNumber: `EXCUR-${tag}`,
    expiryDate: '2028-12-31',
    availableQty: 50,
    qaStatus: 'RELEASED',
  });
  const excursionBatchId = excursionBatch.json.data.id;

  const shpExcur = await req('POST', '/shipments', {
    facilityId,
    actorName: 'Demo Bot',
    notes: 'Uji penyimpangan suhu',
    items: [{ batchId: excursionBatchId, quantity: 10 }],
  });
  const shpExcurId = shpExcur.json.data.id;

  await req('PATCH', `/shipments/${shpExcurId}/transition`, {
    targetStatus: 'PENDING_QA',
    actorName: 'Staf Gudang',
  });

  const quarRes = await req('PATCH', `/shipments/${shpExcurId}/transition`, {
    targetStatus: 'QUARANTINED',
    actorName: 'QA Officer',
    recordedTemp: 14.5,
    notes: 'Suhu cold box melonjak ke 14.5°C',
  });
  const batchAfterExcur = await req('GET', `/batches/${excursionBatchId}`);

  assert(
    quarRes.status === 200 &&
      quarRes.json.data.status === 'QUARANTINED' &&
      batchAfterExcur.json.data.qaStatus === 'QUARANTINED',
    'Suhu 14.5°C otomatis mengkarantina Shipment sekaligus VaccineBatch fisiknya'
  );

  console.log(`\n=== Ringkasan: ${passed} PASS, ${failed} FAIL ===\n`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('Gagal menjalankan test (pastikan server backend menyala):', err.message);
  process.exit(1);
});
