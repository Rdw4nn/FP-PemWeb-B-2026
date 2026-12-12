import prisma from '../config/db.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_NEXT_STATUSES = {
  DRAFT: ['PENDING_QA'],
  PENDING_QA: ['APPROVED', 'QUARANTINED'],
  APPROVED: ['DELIVERED'],
  QUARANTINED: [],
  DELIVERED: [],
};

async function generateShipmentCode(tx) {
  const year = new Date().getFullYear();
  const prefix = `SHP-${year}-`;

  const latest = await tx.shipment.findFirst({
    where: { shipmentCode: { startsWith: prefix } },
    orderBy: { id: 'desc' },
    select: { shipmentCode: true },
  });

  let nextNumber = 1;
  if (latest?.shipmentCode) {
    const suffix = Number(latest.shipmentCode.replace(prefix, ''));
    if (!Number.isNaN(suffix) && suffix >= 1) {
      nextNumber = suffix + 1;
    }
  }

  return `${prefix}${String(nextNumber).padStart(3, '0')}`;
}

async function validateShipmentItems(tx, items) {
  const batchIds = items.map((item) => item.batchId);
  const batches = await tx.vaccineBatch.findMany({
    where: { id: { in: batchIds } },
    include: { product: true },
  });

  const batchMap = new Map(batches.map((b) => [b.id, b]));
  const now = new Date();

  for (const item of items) {
    const batch = batchMap.get(item.batchId);
    if (!batch) {
      throw new AppError(`Batch dengan ID ${item.batchId} tidak ditemukan`, 404);
    }
    if (batch.qaStatus !== 'RELEASED') {
      throw new AppError(
        `Batch ${batch.batchNumber} berstatus ${batch.qaStatus} dan tidak dapat dimasukkan ke pengiriman.`,
        400
      );
    }
    if (new Date(batch.expiryDate) <= now) {
      throw new AppError(
        `Batch ${batch.batchNumber} sudah kedaluwarsa (${batch.expiryDate.toISOString().split('T')[0]}).`,
        400
      );
    }
    if (batch.availableQty < item.quantity) {
      throw new AppError(
        `Stok batch ${batch.batchNumber} tidak mencukupi (tersedia: ${batch.availableQty}, diminta: ${item.quantity}).`,
        400
      );
    }
  }
}

export async function listShipments(req, res, next) {
  try {
    const { search, status, facilityId, sortBy, sortOrder, page, limit } =
      req.validated.query;

    const where = {};
    if (status) where.status = status;
    if (facilityId) where.facilityId = facilityId;
    if (search) {
      where.OR = [
        { shipmentCode: { contains: search, mode: 'insensitive' } },
        { notes: { contains: search, mode: 'insensitive' } },
        { facility: { name: { contains: search, mode: 'insensitive' } } },
        { facility: { city: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const skip = (page - 1) * limit;

    const [shipments, total] = await Promise.all([
      prisma.shipment.findMany({
        where,
        include: {
          facility: true,
          items: {
            include: {
              batch: {
                include: { product: true },
              },
            },
          },
          _count: {
            select: { items: true, auditLogs: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.shipment.count({ where }),
    ]);

    const data = shipments.map((shipment) => ({
      ...shipment,
      totalDoses: shipment.items.reduce((sum, item) => sum + item.quantity, 0),
    }));

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      success: true,
      message: 'Daftar pengiriman berhasil diambil',
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function getShipmentById(req, res, next) {
  try {
    const { id } = req.validated.params;

    const shipment = await prisma.shipment.findUnique({
      where: { id },
      include: {
        facility: true,
        items: {
          include: {
            batch: {
              include: { product: true },
            },
          },
          orderBy: { id: 'asc' },
        },
        auditLogs: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!shipment) {
      throw new AppError('Data pengiriman tidak ditemukan', 404);
    }

    const totalDoses = shipment.items.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      success: true,
      message: 'Detail pengiriman berhasil diambil',
      data: {
        ...shipment,
        totalDoses,
        allowedNextStatuses: ALLOWED_NEXT_STATUSES[shipment.status] || [],
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function createShipment(req, res, next) {
  try {
    const { shipmentCode, facilityId, actorName, notes, items } = req.validated.body;

    const created = await prisma.$transaction(
      async (tx) => {
        const [facility, , generatedCode] = await Promise.all([
          tx.facility.findUnique({ where: { id: facilityId } }),
          validateShipmentItems(tx, items),
          shipmentCode ? Promise.resolve(shipmentCode) : generateShipmentCode(tx),
        ]);

        if (!facility) {
          throw new AppError('Fasilitas kesehatan tujuan tidak ditemukan', 404);
        }

        return tx.shipment.create({
          data: {
            shipmentCode: generatedCode,
            facilityId,
            status: 'DRAFT',
            notes: notes ?? null,
            items: {
              create: items.map((item) => ({
                batchId: item.batchId,
                quantity: item.quantity,
              })),
            },
            auditLogs: {
              create: {
                actorName: actorName || 'Staf Gudang',
                action: 'CREATE_DRAFT',
                fromStatus: null,
                toStatus: 'DRAFT',
                notes: notes || 'Draft pengiriman baru dibuat',
              },
            },
          },
          include: {
            facility: true,
            items: {
              include: {
                batch: { include: { product: true } },
              },
            },
            auditLogs: {
              orderBy: { createdAt: 'asc' },
            },
          },
        });
      },
      { maxWait: 10000, timeout: 15000 }
    );

    res.status(201).json({
      success: true,
      message: 'Draft pengiriman berhasil dibuat',
      data: {
        ...created,
        totalDoses: created.items.reduce((sum, item) => sum + item.quantity, 0),
        allowedNextStatuses: ALLOWED_NEXT_STATUSES[created.status],
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateShipment(req, res, next) {
  try {
    const { id } = req.validated.params;
    const { facilityId, notes, items } = req.validated.body;

    const updated = await prisma.$transaction(
      async (tx) => {
        const [existing, facility] = await Promise.all([
          tx.shipment.findUnique({ where: { id } }),
          facilityId !== undefined
            ? tx.facility.findUnique({ where: { id: facilityId } })
            : Promise.resolve(true),
        ]);

        if (!existing) {
          throw new AppError('Data pengiriman tidak ditemukan', 404);
        }

        if (existing.status !== 'DRAFT') {
          throw new AppError(
            `Hanya pengiriman berstatus DRAFT yang dapat diubah (status saat ini: ${existing.status}).`,
            400
          );
        }

        if (facilityId !== undefined && !facility) {
          throw new AppError('Fasilitas kesehatan tujuan tidak ditemukan', 404);
        }

        if (items !== undefined) {
          await validateShipmentItems(tx, items);
          await tx.shipmentItem.deleteMany({ where: { shipmentId: id } });
        }

        return tx.shipment.update({
          where: { id },
          data: {
            ...(facilityId !== undefined ? { facilityId } : {}),
            ...(notes !== undefined ? { notes } : {}),
            ...(items !== undefined
              ? {
                  items: {
                    create: items.map((item) => ({
                      batchId: item.batchId,
                      quantity: item.quantity,
                    })),
                  },
                }
              : {}),
          },
          include: {
            facility: true,
            items: {
              include: {
                batch: { include: { product: true } },
              },
            },
            auditLogs: {
              orderBy: { createdAt: 'asc' },
            },
          },
        });
      },
      { maxWait: 10000, timeout: 15000 }
    );

    res.json({
      success: true,
      message: 'Draft pengiriman berhasil diperbarui',
      data: {
        ...updated,
        totalDoses: updated.items.reduce((sum, item) => sum + item.quantity, 0),
        allowedNextStatuses: ALLOWED_NEXT_STATUSES[updated.status],
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteShipment(req, res, next) {
  try {
    const { id } = req.validated.params;

    const existing = await prisma.shipment.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Data pengiriman tidak ditemukan', 404);
    }

    if (existing.status !== 'DRAFT') {
      throw new AppError(
        `Hanya pengiriman berstatus DRAFT yang dapat dihapus (status saat ini: ${existing.status}).`,
        400
      );
    }

    await prisma.shipment.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Draft pengiriman berhasil dihapus',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
}
