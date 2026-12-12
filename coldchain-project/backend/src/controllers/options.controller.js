import prisma from '../config/db.js';

/**
 * GET /api/options/batches
 * Mengembalikan hanya batch yang layak pakai:
 * - qaStatus = RELEASED
 * - availableQty > 0
 * - expiryDate > sekarang
 * Diurutkan berdasarkan expiryDate ASC (FEFO) dan diberi penanda prioritas FEFO per produk.
 */
export async function getUsableBatchOptions(req, res, next) {
  try {
    const { productId } = req.validated?.query || {};
    const now = new Date();

    const where = {
      qaStatus: 'RELEASED',
      availableQty: { gt: 0 },
      expiryDate: { gt: now },
      ...(productId ? { productId } : {}),
    };

    const batches = await prisma.vaccineBatch.findMany({
      where,
      include: {
        product: {
          select: {
            id: true,
            name: true,
            manufacturer: true,
            minTemp: true,
            maxTemp: true,
          },
        },
      },
      orderBy: [{ expiryDate: 'asc' }, { id: 'asc' }],
    });

    // Tentukan batch dengan expiryDate paling dekat untuk setiap produk (FEFO)
    const earliestByProduct = new Map();
    for (const batch of batches) {
      if (!earliestByProduct.has(batch.productId)) {
        earliestByProduct.set(batch.productId, {
          id: batch.id,
          batchNumber: batch.batchNumber,
          expiryDate: batch.expiryDate,
        });
      }
    }

    const data = batches.map((batch) => {
      const earliest = earliestByProduct.get(batch.productId);
      const isFefoPriority =
        earliest &&
        new Date(batch.expiryDate).getTime() === new Date(earliest.expiryDate).getTime();

      return {
        id: batch.id,
        productId: batch.productId,
        batchNumber: batch.batchNumber,
        expiryDate: batch.expiryDate,
        availableQty: batch.availableQty,
        qaStatus: batch.qaStatus,
        product: batch.product,
        isFefoPriority,
        fefoRecommendedBatch: isFefoPriority ? null : earliest,
      };
    });

    res.json({
      success: true,
      message: 'Opsi batch layak pakai (FEFO) berhasil diambil',
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function getFacilityOptions(req, res, next) {
  try {
    const facilities = await prisma.facility.findMany({
      select: {
        id: true,
        name: true,
        type: true,
        city: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      message: 'Opsi fasilitas kesehatan berhasil diambil',
      data: facilities,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProductOptions(req, res, next) {
  try {
    const products = await prisma.vaccineProduct.findMany({
      select: {
        id: true,
        name: true,
        manufacturer: true,
        minTemp: true,
        maxTemp: true,
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      message: 'Opsi produk vaksin berhasil diambil',
      data: products,
    });
  } catch (error) {
    next(error);
  }
}
