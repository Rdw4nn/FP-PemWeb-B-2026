import prisma from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function getAllProducts(req, res, next) {
  try {
    const { search } = req.validated?.query || {};

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { manufacturer: { contains: search, mode: 'insensitive' } },
          ],
        }
      : {};

    const products = await prisma.vaccineProduct.findMany({
      where,
      include: {
        _count: { select: { batches: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      message: 'Daftar produk vaksin berhasil diambil',
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    const { id } = req.validated.params;

    const product = await prisma.vaccineProduct.findUnique({
      where: { id },
      include: {
        batches: {
          orderBy: { expiryDate: 'asc' },
        },
      },
    });

    if (!product) {
      throw new AppError('Produk vaksin tidak ditemukan', 404);
    }

    res.json({
      success: true,
      message: 'Detail produk vaksin berhasil diambil',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const { name, manufacturer, minTemp, maxTemp } = req.validated.body;

    const product = await prisma.vaccineProduct.create({
      data: { name, manufacturer, minTemp, maxTemp },
    });

    res.status(201).json({
      success: true,
      message: 'Produk vaksin berhasil ditambahkan',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.validated.params;
    const payload = req.validated.body;

    const existing = await prisma.vaccineProduct.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Produk vaksin tidak ditemukan', 404);
    }

    const effectiveMin = payload.minTemp ?? existing.minTemp;
    const effectiveMax = payload.maxTemp ?? existing.maxTemp;
    if (effectiveMin >= effectiveMax) {
      throw new AppError(
        'Suhu minimum harus lebih kecil dari suhu maksimum',
        400,
        { maxTemp: ['Suhu minimum harus lebih kecil dari suhu maksimum'] }
      );
    }

    const updated = await prisma.vaccineProduct.update({
      where: { id },
      data: payload,
    });

    res.json({
      success: true,
      message: 'Produk vaksin berhasil diperbarui',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.validated.params;

    const existing = await prisma.vaccineProduct.findUnique({
      where: { id },
      include: { _count: { select: { batches: true } } },
    });

    if (!existing) {
      throw new AppError('Produk vaksin tidak ditemukan', 404);
    }

    if (existing._count.batches > 0) {
      throw new AppError(
        `Produk vaksin "${existing.name}" tidak dapat dihapus karena masih memiliki ${existing._count.batches} batch terdaftar.`,
        409
      );
    }

    await prisma.vaccineProduct.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Produk vaksin berhasil dihapus',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
}
