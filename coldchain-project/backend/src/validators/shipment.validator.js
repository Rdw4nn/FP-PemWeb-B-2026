import { z } from 'zod';

const emptyToUndefined = (val) => (val === '' || val === null ? undefined : val);

export const shipmentStatusEnum = z.enum([
  'DRAFT',
  'PENDING_QA',
  'APPROVED',
  'QUARANTINED',
  'DELIVERED',
]);

const shipmentItemInputSchema = z.object({
  batchId: z.coerce
    .number({ invalid_type_error: 'ID batch harus berupa angka' })
    .int()
    .positive('ID batch tidak valid'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Jumlah dosis harus berupa angka' })
    .int('Jumlah dosis harus bilangan bulat')
    .min(1, 'Jumlah dosis minimal 1'),
});

const uniqueBatchesRefinement = (items) => {
  const ids = items.map((item) => item.batchId);
  return new Set(ids).size === ids.length;
};

export const createShipmentSchema = z.object({
  shipmentCode: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(3, 'Kode pengiriman minimal 3 karakter').optional()
  ),
  facilityId: z.coerce
    .number({ invalid_type_error: 'ID faskes harus berupa angka' })
    .int()
    .positive('ID faskes tidak valid'),
  actorName: z.preprocess(
    emptyToUndefined,
    z.string().trim().min(2, 'Nama petugas minimal 2 karakter').optional()
  ),
  notes: z.string().trim().optional().nullable(),
  items: z
    .array(shipmentItemInputSchema)
    .min(1, 'Minimal harus memilih 1 batch vaksin dalam pengiriman')
    .refine(uniqueBatchesRefinement, {
      message: 'Tidak boleh memilih batch vaksin yang sama lebih dari satu kali dalam satu pengiriman',
    }),
});

export const updateShipmentSchema = z.object({
  facilityId: z.coerce.number().int().positive('ID faskes tidak valid').optional(),
  notes: z.string().trim().optional().nullable(),
  items: z
    .array(shipmentItemInputSchema)
    .min(1, 'Minimal harus memilih 1 batch vaksin dalam pengiriman')
    .refine(uniqueBatchesRefinement, {
      message: 'Tidak boleh memilih batch vaksin yang sama lebih dari satu kali dalam satu pengiriman',
    })
    .optional(),
});

export const listShipmentsQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  status: z.preprocess(emptyToUndefined, shipmentStatusEnum.optional()),
  facilityId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  sortBy: z.preprocess(
    emptyToUndefined,
    z.enum(['createdAt', 'updatedAt', 'shipmentCode', 'status']).optional().default('createdAt')
  ),
  sortOrder: z.preprocess(
    emptyToUndefined,
    z.enum(['asc', 'desc']).optional().default('desc')
  ),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).optional().default(1)),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(100).optional().default(10)
  ),
});

export const optionsBatchesQuerySchema = z.object({
  productId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
});

export const dashboardStatsQuerySchema = z.object({
  criticalThreshold: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(0).optional().default(20)
  ),
});
