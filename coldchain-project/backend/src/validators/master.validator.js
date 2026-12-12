import { z } from 'zod';

const emptyToUndefined = (val) => (val === '' || val === null ? undefined : val);

export const idParamSchema = z.object({
  id: z.coerce
    .number({ invalid_type_error: 'ID harus berupa angka' })
    .int('ID harus berupa bilangan bulat')
    .positive('ID harus lebih dari 0'),
});

// ==================== VACCINE PRODUCT ====================

export const createProductSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama produk vaksin minimal 2 karakter'),
    manufacturer: z.string().trim().min(2, 'Nama produsen minimal 2 karakter'),
    minTemp: z.coerce.number({ invalid_type_error: 'Suhu minimum harus berupa angka' }),
    maxTemp: z.coerce.number({ invalid_type_error: 'Suhu maksimum harus berupa angka' }),
  })
  .refine((data) => data.minTemp < data.maxTemp, {
    message: 'Suhu minimum harus lebih kecil dari suhu maksimum',
    path: ['maxTemp'],
  });

export const updateProductSchema = z
  .object({
    name: z.string().trim().min(2, 'Nama produk vaksin minimal 2 karakter').optional(),
    manufacturer: z.string().trim().min(2, 'Nama produsen minimal 2 karakter').optional(),
    minTemp: z.coerce.number({ invalid_type_error: 'Suhu minimum harus berupa angka' }).optional(),
    maxTemp: z.coerce.number({ invalid_type_error: 'Suhu maksimum harus berupa angka' }).optional(),
  })
  .refine(
    (data) => {
      if (data.minTemp !== undefined && data.maxTemp !== undefined) {
        return data.minTemp < data.maxTemp;
      }
      return true;
    },
    {
      message: 'Suhu minimum harus lebih kecil dari suhu maksimum',
      path: ['maxTemp'],
    }
  );

export const listProductsQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
});

// ==================== VACCINE BATCH ====================

export const batchQaStatusEnum = z.enum(['RELEASED', 'QUARANTINED', 'EXPIRED']);

const validDateSchema = z.coerce.date().refine((d) => !Number.isNaN(d.getTime()), {
  message: 'Format tanggal kedaluwarsa tidak valid (gunakan ISO YYYY-MM-DD)',
});

export const createBatchSchema = z.object({
  productId: z.coerce
    .number({ invalid_type_error: 'ID produk harus berupa angka' })
    .int()
    .positive('ID produk tidak valid'),
  batchNumber: z.string().trim().min(3, 'Nomor batch minimal 3 karakter'),
  expiryDate: validDateSchema,
  availableQty: z.coerce
    .number({ invalid_type_error: 'Jumlah stok harus berupa angka' })
    .int('Jumlah stok harus bilangan bulat')
    .min(0, 'Jumlah stok tidak boleh negatif'),
  qaStatus: batchQaStatusEnum.optional().default('RELEASED'),
});

export const updateBatchSchema = z.object({
  productId: z.coerce.number().int().positive('ID produk tidak valid').optional(),
  batchNumber: z.string().trim().min(3, 'Nomor batch minimal 3 karakter').optional(),
  expiryDate: validDateSchema.optional(),
  availableQty: z.coerce
    .number()
    .int('Jumlah stok harus bilangan bulat')
    .min(0, 'Jumlah stok tidak boleh negatif')
    .optional(),
  qaStatus: batchQaStatusEnum.optional(),
});

export const listBatchesQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  productId: z.preprocess(emptyToUndefined, z.coerce.number().int().positive().optional()),
  qaStatus: z.preprocess(emptyToUndefined, batchQaStatusEnum.optional()),
});

// ==================== FACILITY ====================

export const facilityTypeEnum = z.enum(['RUMAH_SAKIT', 'PUSKESMAS', 'KLINIK']);

export const createFacilitySchema = z.object({
  name: z.string().trim().min(2, 'Nama fasilitas kesehatan minimal 2 karakter'),
  type: facilityTypeEnum,
  city: z.string().trim().min(2, 'Nama kota minimal 2 karakter'),
  address: z.string().trim().min(5, 'Alamat lengkap minimal 5 karakter'),
});

export const updateFacilitySchema = z.object({
  name: z.string().trim().min(2, 'Nama fasilitas kesehatan minimal 2 karakter').optional(),
  type: facilityTypeEnum.optional(),
  city: z.string().trim().min(2, 'Nama kota minimal 2 karakter').optional(),
  address: z.string().trim().min(5, 'Alamat lengkap minimal 5 karakter').optional(),
});

export const listFacilitiesQuerySchema = z.object({
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  type: z.preprocess(emptyToUndefined, facilityTypeEnum.optional()),
  city: z.preprocess(emptyToUndefined, z.string().trim().optional()),
});
