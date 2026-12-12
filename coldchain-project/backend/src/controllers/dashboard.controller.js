import prisma from '../config/db.js';

export async function getDashboardStats(req, res, next) {
  try {
    const { criticalThreshold } = req.validated.query;
    const now = new Date();

    const [
      shipmentGroups,
      usableBatchAgg,
      quarantinedBatchAgg,
      distributedItemsAgg,
      pendingItemsAgg,
      productCount,
      batchCount,
      usableBatchCount,
      facilityCount,
      criticalStockBatches,
      quarantinedBatches,
      quarantinedShipments,
    ] = await Promise.all([
      prisma.shipment.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      prisma.vaccineBatch.aggregate({
        where: {
          qaStatus: 'RELEASED',
          expiryDate: { gt: now },
        },
        _sum: { availableQty: true },
      }),
      prisma.vaccineBatch.aggregate({
        where: { qaStatus: 'QUARANTINED' },
        _sum: { availableQty: true },
      }),
      prisma.shipmentItem.aggregate({
        where: {
          shipment: { status: { in: ['APPROVED', 'DELIVERED'] } },
        },
        _sum: { quantity: true },
      }),
      prisma.shipmentItem.aggregate({
        where: {
          shipment: { status: 'PENDING_QA' },
        },
        _sum: { quantity: true },
      }),
      prisma.vaccineProduct.count(),
      prisma.vaccineBatch.count(),
      prisma.vaccineBatch.count({
        where: {
          qaStatus: 'RELEASED',
          availableQty: { gt: 0 },
          expiryDate: { gt: now },
        },
      }),
      prisma.facility.count(),
      prisma.vaccineBatch.findMany({
        where: {
          qaStatus: 'RELEASED',
          expiryDate: { gt: now },
          availableQty: { lte: criticalThreshold },
        },
        include: { product: true },
        orderBy: { availableQty: 'asc' },
      }),
      prisma.vaccineBatch.findMany({
        where: { qaStatus: 'QUARANTINED' },
        include: { product: true },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.shipment.findMany({
        where: { status: 'QUARANTINED' },
        include: {
          facility: true,
          auditLogs: {
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);

    const shipmentsByStatus = {
      DRAFT: 0,
      PENDING_QA: 0,
      APPROVED: 0,
      QUARANTINED: 0,
      DELIVERED: 0,
      total: 0,
    };

    for (const group of shipmentGroups) {
      shipmentsByStatus[group.status] = group._count._all;
      shipmentsByStatus.total += group._count._all;
    }

    res.json({
      success: true,
      message: 'Statistik dashboard berhasil diambil',
      data: {
        shipmentsByStatus,
        doses: {
          totalAvailable: usableBatchAgg._sum.availableQty || 0,
          totalQuarantined: quarantinedBatchAgg._sum.availableQty || 0,
          totalDistributed: distributedItemsAgg._sum.quantity || 0,
          totalPendingQa: pendingItemsAgg._sum.quantity || 0,
        },
        masterCounts: {
          products: productCount,
          batches: batchCount,
          usableBatches: usableBatchCount,
          facilities: facilityCount,
        },
        alerts: {
          criticalThreshold,
          criticalStockCount: criticalStockBatches.length,
          quarantinedBatchCount: quarantinedBatches.length,
          quarantinedShipmentCount: quarantinedShipments.length,
          criticalStockBatches,
          quarantinedBatches,
          quarantinedShipments,
        },
        generatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
}
