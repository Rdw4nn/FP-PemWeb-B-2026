import { Router } from 'express';
import { transitionShipmentStatus } from '../controllers/shipmentTransition.controller.js';

const router = Router();

// Endpoint utama transaksi & state machine (Orang 1)
router.patch('/:id/transition', transitionShipmentStatus);

// TODO Orang 2: Tambahkan GET /, GET /:id, POST /, PUT /:id di sini

export default router;