import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './config/db.js';
import shipmentRoutes from './routes/shipment.routes.js'; // Ridwan
import productRoutes from './routes/product.routes.js';
import batchRoutes from './routes/batch.routes.js';
import facilityRoutes from './routes/facility.routes.js';
import optionsRoutes from './routes/options.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Rute utama (root)
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Selamat datang di Cold Chain MedTrack API',
    healthCheck: '/api/health',
  });
});

// Health check & verifikasi koneksi database Neon
app.get('/api/health', async (req, res, next) => {
  try {
    const batchCount = await prisma.vaccineBatch.count();
    res.json({
      success: true,
      message: 'Cold Chain API Ready',
      totalBatches: batchCount,
    });
  } catch (error) {
    next(error);
  }
});

// Routes Utama Aplikasi
app.use('/api/products', productRoutes);
app.use('/api/batches', batchRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/options', optionsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/shipments', shipmentRoutes); // Ridwan + Orang 2


// Handler jika endpoint tidak ditemukan (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// Global Error Handler terpusat (wajib paling bawah)
app.use((err, req, res, next) => {
  console.error(err);

  // Error JSON body tidak valid
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Format JSON pada request body tidak valid',
      errors: null,
    });
  }

  // Error Prisma (Unique constraint, FK constraint, Record not found)
  if (err?.code === 'P2002') {
    const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field unik';
    return res.status(409).json({
      success: false,
      message: `Data sudah terdaftar (duplikat pada ${target})`,
      errors: null,
    });
  }

  if (err?.code === 'P2003') {
    return res.status(409).json({
      success: false,
      message: 'Operasi ditolak karena data masih terhubung dengan data lain',
      errors: null,
    });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({
      success: false,
      message: 'Data yang diminta tidak ditemukan',
      errors: null,
    });
  }

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal pada server',
    errors: err.errors || null,
  });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});