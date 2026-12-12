import prisma from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function getAllFacilities(req, res, next) {
  try {
    const { search, type, city } = req.validated?.query || {};

    const where = {};
    if (type) where.type = type;
    if (city) where.city = { contains: city, mode: 'insensitive' };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    const facilities = await prisma.facility.findMany({
      where,
      include: {
        _count: { select: { shipments: true } },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      message: 'Daftar fasilitas kesehatan berhasil diambil',
      data: facilities,
    });
  } catch (error) {
    next(error);
  }
}

export async function getFacilityById(req, res, next) {
  try {
    const { id } = req.validated.params;

    const facility = await prisma.facility.findUnique({
      where: { id },
      include: {
        _count: { select: { shipments: true } },
      },
    });

    if (!facility) {
      throw new AppError('Fasilitas kesehatan tidak ditemukan', 404);
    }

    res.json({
      success: true,
      message: 'Detail fasilitas kesehatan berhasil diambil',
      data: facility,
    });
  } catch (error) {
    next(error);
  }
}

export async function createFacility(req, res, next) {
  try {
    const { name, type, city, address } = req.validated.body;

    const facility = await prisma.facility.create({
      data: { name, type, city, address },
    });

    res.status(201).json({
      success: true,
      message: 'Fasilitas kesehatan berhasil ditambahkan',
      data: facility,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateFacility(req, res, next) {
  try {
    const { id } = req.validated.params;
    const payload = req.validated.body;

    const existing = await prisma.facility.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Fasilitas kesehatan tidak ditemukan', 404);
    }

    const updated = await prisma.facility.update({
      where: { id },
      data: payload,
    });

    res.json({
      success: true,
      message: 'Fasilitas kesehatan berhasil diperbarui',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteFacility(req, res, next) {
  try {
    const { id } = req.validated.params;

    const existing = await prisma.facility.findUnique({
      where: { id },
      include: { _count: { select: { shipments: true } } },
    });

    if (!existing) {
      throw new AppError('Fasilitas kesehatan tidak ditemukan', 404);
    }

    if (existing._count.shipments > 0) {
      throw new AppError(
        `Fasilitas "${existing.name}" tidak dapat dihapus karena masih memiliki ${existing._count.shipments} riwayat pengiriman.`,
        409
      );
    }

    await prisma.facility.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Fasilitas kesehatan berhasil dihapus',
      data: { id },
    });
  } catch (error) {
    next(error);
  }
}
