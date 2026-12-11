// Ridwan 

import { z } from 'zod';
import prisma from '../config/db.js';
import { AppError } from '../utils/AppError.js';

// Matriks transisi status yang diizinkan (State Machine)
const ALLOWED_TRANSITIONS = {
  DRAFT: ['PENDING_QA'],
  PENDING_QA: ['APPROVED', 'QUARANTINED'],
  APPROVED: ['DELIVERED'],
  QUARANTINED: [], // Status terminal (tidak bisa diubah lagi)
  DELIVERED: [],   // Status terminal
};

// Validasi payload menggunakan Zod
const transitionSchema = z.object({
  targetStatus: z.enum(['PENDING_QA', 'APPROVED', 'QUARANTINED', 'DELIVERED']),
  actorName: z.string().min(2, 'Nama petugas wajib diisi'),
  recordedTemp: z.number().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function transitionShipmentStatus(req, res, next) {
  try {
    const shipmentId = Number(req.params.id);
    if (Number.isNaN(shipmentId)) {
      throw new AppError('ID pengiriman tidak valid', 400);
    }

    const parsed = transitionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError('Data input tidak valid', 400, parsed.error.flatten().fieldErrors);
    }

    const { targetStatus, actorName, recordedTemp, notes } = parsed.data;

    // Eksekusi seluruh perubahan data di dalam Database Transaction (Atomic)
    const updatedShipment = await prisma.$transaction(async (tx) => {
      // 1. Ambil data shipment beserta item, batch, dan spesifikasi suhu produk
      const shipment = await tx.shipment.findUnique({
        where: { id: shipmentId },
        include: {
          items: {
            include: {
              batch: {
                include: { product: true },
              },
            },
          },
        },
      });

      if (!shipment) {
        throw new AppError('Data pengiriman tidak ditemukan', 404);
      }

      if (shipment.items.length === 0) {
        throw new AppError('Pengiriman tidak memiliki item vaksin/batch', 400);
      }

      // 2. Validasi aturan perpindahan status (State Machine)
      const currentStatus = shipment.status;
      const allowedNext = ALLOWED_TRANSITIONS[currentStatus] || [];

      if (!allowedNext.includes(targetStatus)) {
        throw new AppError(
          `Perpindahan status dari ${currentStatus} ke ${targetStatus} tidak diizinkan.`,
          400
        );
      }

      // 3. Logika khusus saat QA menyetujui pengiriman (PENDING_QA -> APPROVED)
      if (targetStatus === 'APPROVED') {
        if (recordedTemp === undefined || recordedTemp === null) {
          throw new AppError('Suhu inspeksi QA wajib diisi saat menyetujui pengiriman.', 400);
        }

        const now = new Date();

        for (const item of shipment.items) {
          const { batch } = item;
          const { product } = batch;

          // Cek status karantina batch
          if (batch.qaStatus !== 'RELEASED') {
            throw new AppError(
              `Batch ${batch.batchNumber} berstatus ${batch.qaStatus} dan tidak layak distribusi.`,
              400
            );
          }

          // Cek tanggal kedaluwarsa
          if (new Date(batch.expiryDate) <= now) {
            throw new AppError(
              `Batch ${batch.batchNumber} sudah kedaluwarsa (${batch.expiryDate.toISOString().split('T')[0]}).`,
              400
            );
          }

          // Cek rentang suhu aman produk
          if (recordedTemp < product.minTemp || recordedTemp > product.maxTemp) {
            throw new AppError(
              `Suhu inspeksi (${recordedTemp}°C) di luar batas aman ${product.name} (${product.minTemp}°C s/d ${product.maxTemp}°C). Tolak pengiriman dengan status QUARANTINED!`,
              400
            );
          }

          // Cek kecukupan stok fisik
          if (batch.availableQty < item.quantity) {
            throw new AppError(
              `Stok batch ${batch.batchNumber} tidak mencukupi (tersedia: ${batch.availableQty}, diminta: ${item.quantity}). Seluruh transaksi dibatalkan.`,
              400
            );
          }

          // Potong stok dengan Optimistic Locking (mencegah race condition)
          const lockResult = await tx.vaccineBatch.updateMany({
            where: {
              id: batch.id,
              version: batch.version,
              availableQty: { gte: item.quantity },
            },
            data: {
              availableQty: { decrement: item.quantity },
              version: { increment: 1 },
            },
          });

          if (lockResult.count === 0) {
            throw new AppError(
              `Konflik transaksi pada batch ${batch.batchNumber} karena perubahan data bersamaan. Silakan coba lagi.`,
              409
            );
          }

          // Simpan suhu terinspeksi pada detail item
          await tx.shipmentItem.update({
            where: { id: item.id },
            data: { inspectedTemp: recordedTemp },
          });
        }
      }

      // 4. Logika khusus saat QA menahan pengiriman (PENDING_QA -> QUARANTINED)
      let autoQuarantinedBatches = [];
      if (targetStatus === 'QUARANTINED') {
        for (const item of shipment.items) {
          const { batch } = item;
          const { product } = batch;

          await tx.shipmentItem.update({
            where: { id: item.id },
            data: { inspectedTemp: recordedTemp ?? null },
          });

          // Fitur Bonus: Jika ditemukan penyimpangan suhu, otomatis karantina batch fisiknya juga
          const isTempExcursion =
            recordedTemp !== undefined &&
            recordedTemp !== null &&
            (recordedTemp < product.minTemp || recordedTemp > product.maxTemp);

          if (isTempExcursion && batch.qaStatus === 'RELEASED') {
            await tx.vaccineBatch.update({
              where: { id: batch.id },
              data: {
                qaStatus: 'QUARANTINED',
                version: { increment: 1 },
              },
            });
            autoQuarantinedBatches.push(batch.batchNumber);
          }
        }
      }

      // 5. Update status induk Shipment
      const result = await tx.shipment.update({
        where: { id: shipmentId },
        data: { status: targetStatus },
        include: {
          facility: true,
          items: { include: { batch: { include: { product: true } } } },
        },
      });

      // 6. Catat riwayat ke AuditLog di dalam transaksi yang sama
      const autoNote =
        autoQuarantinedBatches.length > 0
          ? ` [AUTO-QUARANTINE BATCH: ${autoQuarantinedBatches.join(', ')} akibat penyimpangan suhu]`
          : '';

      await tx.auditLog.create({
        data: {
          shipmentId,
          actorName,
          action: `TRANSITION_TO_${targetStatus}`,
          fromStatus: currentStatus,
          toStatus: targetStatus,
          recordedTemp: recordedTemp ?? null,
          notes: (notes || `Status diubah menjadi ${targetStatus}`) + autoNote,
        },
      });

      return result;
    });

    res.json({
      success: true,
      message: `Status pengiriman berhasil diubah menjadi ${targetStatus}`,
      data: updatedShipment,
    });
  } catch (error) {
    next(error);
  }
}

// Ridwan