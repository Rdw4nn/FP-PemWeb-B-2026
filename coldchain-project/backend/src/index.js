import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './config/db.js';
import shipmentRoutes from './routes/shipment.routes.js'; // Ridwan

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
app.use('/api/shipments', shipmentRoutes); // Ridwan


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