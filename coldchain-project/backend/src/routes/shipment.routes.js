import { Router } from 'express';
import { transitionShipmentStatus } from '../controllers/shipmentTransition.controller.js';
import {
  listShipments,
  getShipmentById,
  createShipment,
  updateShipment,
  deleteShipment,
} from '../controllers/shipment.controller.js';
import { validate } from '../middlewares/validate.js';
import { idParamSchema } from '../validators/master.validator.js';
import {
  createShipmentSchema,
  updateShipmentSchema,
  listShipmentsQuerySchema,
} from '../validators/shipment.validator.js';

const router = Router();

// Endpoint Query Engine & CRUD Dasar Shipment (Orang 2)
router.get('/', validate({ query: listShipmentsQuerySchema }), listShipments);
router.get('/:id', validate({ params: idParamSchema }), getShipmentById);
router.post('/', validate({ body: createShipmentSchema }), createShipment);
router.put('/:id', validate({ params: idParamSchema, body: updateShipmentSchema }), updateShipment);
router.delete('/:id', validate({ params: idParamSchema }), deleteShipment);

// Endpoint utama transaksi & state machine (Orang 1)
router.patch('/:id/transition', transitionShipmentStatus);

export default router;
