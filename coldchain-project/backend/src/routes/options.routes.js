import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import { optionsBatchesQuerySchema } from '../validators/shipment.validator.js';
import {
  getUsableBatchOptions,
  getFacilityOptions,
  getProductOptions,
} from '../controllers/options.controller.js';

const router = Router();

router.get('/batches', validate({ query: optionsBatchesQuerySchema }), getUsableBatchOptions);
router.get('/facilities', getFacilityOptions);
router.get('/products', getProductOptions);

export default router;
