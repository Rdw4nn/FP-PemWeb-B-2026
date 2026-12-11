import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Bersihkan data lama agar seed idempoten (aman dijalankan berulang kali)
  await prisma.auditLog.deleteMany();
  await prisma.shipmentItem.deleteMany();
  await prisma.shipment.deleteMany();
  await prisma.vaccineBatch.deleteMany();
  await prisma.vaccineProduct.deleteMany();
  await prisma.facility.deleteMany();

  // 1. Master Produk Vaksin & Obat Cold Chain
  const sinovac = await prisma.vaccineProduct.create({
    data: { name: 'CoronaVac (Sinovac)', manufacturer: 'Bio Farma', minTemp: 2.0, maxTemp: 8.0 },
  });
  const pfizer = await prisma.vaccineProduct.create({
    data: { name: 'Comirnaty (Pfizer-BioNTech)', manufacturer: 'Pfizer', minTemp: -80.0, maxTemp: -60.0 },
  });
  const insulin = await prisma.vaccineProduct.create({
    data: { name: 'Insulin Glargine 100 IU', manufacturer: 'Sanofi', minTemp: 2.0, maxTemp: 8.0 },
  });

  // 2. Batch Fisik (Termasuk skenario FEFO, stok kritis, dan batch karantina)
  const batchSinovacOld = await prisma.vaccineBatch.create({
    data: {
      productId: sinovac.id,
      batchNumber: 'SNV-2026-A01',
      expiryDate: new Date('2027-02-15'), // Lebih dekat expired (FEFO prioritas)
      availableQty: 120,
      qaStatus: 'RELEASED',
    },
  });

  const batchSinovacNew = await prisma.vaccineBatch.create({
    data: {
      productId: sinovac.id,
      batchNumber: 'SNV-2026-B02',
      expiryDate: new Date('2027-09-30'),
      availableQty: 300,
      qaStatus: 'RELEASED',
    },
  });

  const batchPfizerLowStock = await prisma.vaccineBatch.create({
    data: {
      productId: pfizer.id,
      batchNumber: 'PFZ-2026-K09',
      expiryDate: new Date('2027-04-01'),
      availableQty: 5, // Sengaja dibuat 5 untuk uji coba rollback stok tidak cukup
      qaStatus: 'RELEASED',
    },
  });

  await prisma.vaccineBatch.create({
    data: {
      productId: insulin.id,
      batchNumber: 'INS-2026-Q99',
      expiryDate: new Date('2027-06-20'),
      availableQty: 80,
      qaStatus: 'QUARANTINED', // Sengaja dikarantina untuk uji validasi negatif
    },
  });

  // 3. Master Fasilitas Kesehatan Tujuan
  const rsud = await prisma.facility.create({
    data: {
      name: 'RSUD Dr. Soetomo',
      type: 'RUMAH_SAKIT',
      city: 'Surabaya',
      address: 'Jl. Mayjen Prof. Dr. Moestopo No. 6-8',
    },
  });

  const puskesmas = await prisma.facility.create({
    data: {
      name: 'Puskesmas Sukolilo',
      type: 'PUSKESMAS',
      city: 'Surabaya',
      address: 'Jl. Keputih Tegal No. 19',
    },
  });

  // 4. Contoh Pengiriman Awal (Status PENDING_QA agar langsung bisa diuji Approve/Quarantine)
  await prisma.shipment.create({
    data: {
      shipmentCode: 'SHP-2026-001',
      facilityId: rsud.id,
      status: 'PENDING_QA',
      notes: 'Pengiriman rutin vaksinasi gelombang 1',
      items: {
        create: [
          { batchId: batchSinovacOld.id, quantity: 20 },
          { batchId: batchPfizerLowStock.id, quantity: 3 },
        ],
      },
      auditLogs: {
        create: [
          {
            actorName: 'Staf Gudang (Rizky)',
            action: 'CREATE_DRAFT',
            toStatus: 'DRAFT',
            notes: 'Draft pengiriman dibuat',
          },
          {
            actorName: 'Staf Gudang (Rizky)',
            action: 'SUBMIT_QA',
            fromStatus: 'DRAFT',
            toStatus: 'PENDING_QA',
            notes: 'Diajukan untuk inspeksi suhu & kelayakan batch',
          },
        ],
      },
    },
  });

  await prisma.shipment.create({
    data: {
      shipmentCode: 'SHP-2026-002',
      facilityId: puskesmas.id,
      status: 'DRAFT',
      notes: 'Persiapan stok bulanan Puskesmas',
      items: {
        create: [{ batchId: batchSinovacNew.id, quantity: 50 }],
      },
      auditLogs: {
        create: [
          {
            actorName: 'Staf Gudang (Rizky)',
            action: 'CREATE_DRAFT',
            toStatus: 'DRAFT',
            notes: 'Draft awal disimpan',
          },
        ],
      },
    },
  });

  console.log('Seed data Cold Chain berhasil dijalankan!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });