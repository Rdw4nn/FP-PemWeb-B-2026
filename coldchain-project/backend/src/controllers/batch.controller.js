import prisma from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function getAllBatches(req, res, next) {
  try {
    const { search, productId, qaStatus } = req.validated?.query || {};

    const where = {};
    if (productId) where.productId = productId;
    if (qaStatus) where.qaStatus = qaStatus;
    if (search) {
      where.OR = [
        { batchNumber: { contains: search, mode: 'insensitive' } },
        { product: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const batches = await prisma.vaccineBatch.findMany({
      where,
      include: {
        product: true,
        _count: { select: { shipmentItems: true } },
      },
      orderBy: [{ expiryDate: 'asc' }, { id: 'asc' }],
    });

    res.json({
      success: true,
      message: 'Daftar batch vaksin berhasil diambil',
      data: batches,
    });
  } catch (error) {
    next(error);
  }
}

export async function getBatchById(req, res, next) {
  try {
    const { id } = req.validated.params;

    const batch = await prisma.vaccineBatch.findUnique({
      where: { id },
      include: {
        product: true,
        _count: { select: { shipmentItems: true } },
      },
    });

    if (!batch) {
      throw new AppError('Batch vaksin tidak ditemukan', 404);
    }

    res.json({
      success: true,
      message: 'Detail batch vaksin berhasil diambil',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
}

export async function createBatch(req, res, next) {
  try {
    const { productId, batchNumber, expiryDate, availableQty, qaStatus } = req.validated.body;

    const product = await prisma.vaccineProduct.findUnique({ where: { id: productId } });
    if (!product) {
      throw new AppError('Produk vaksin yang dipilih tidak ditemukan', 404);
    }

    const batch = await prisma.vaccineBatch.create({
      data: {
        productId,
        batchNumber,
        expiryDate,
        availableQty,
        qaStatus,
      },
      include: { product: true },
    });

    res.status(201).json({
      success: true,
      message: 'Batch vaksin berhasil ditambahkan',
      data: batch,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateBatch(req, res, next) {
  try {
    const { id } = req.validated.params;
    const payload = req.validated.body;

    const existing = await prisma.vaccineBatch.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Batch vaksin tidak ditemukan', 404);
    }

    if (payload.productId !== undefined && payload.productId !== existing.productId) {
      const product = await prisma.vaccineProduct.findUnique({
        where: { id: payload.productId },
      });
      if (!product) {
        throw new AppError('Produk vaksin yang dipilih tidak ditemukan', 404);
      }
    }

    const updated = await prisma.vaccineBatch.update({
      where: { id },
      data: {
        ...payload,
        version: { increment: 1 },
      },
      include: { product: true },
    });

    res.json({
      success: true,
      message: 'Batch vaksin berhasil diperbarui',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteBatch(req, res, next) {
  try {
    const { id } = req.validated.params;

    const existing = await prisma.vaccineBatch.findUnique({
      where: { id },
      include: { _count: { select: { shipmentItems: true } } },
    });

    if (!existing) {
      throw new AppError('Batch vaksin tidak ditemukan', 404);
    }

    if (existing._count.shipmentItems > 0) {
      throw new AppError(
        `Batch "${existing.batchNumber}" tidak dapat dihapus karena sudah tercantum pada ${existing._count.shipmentItems} item pengiriman.`,
        409
      );
    }

    await prisma.vaccineBatch.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Batch vaksin berhasil dihapus',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
}
