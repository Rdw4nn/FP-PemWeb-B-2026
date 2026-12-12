import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import {
  idParamSchema,
  createBatchSchema,
  updateBatchSchema,
  listBatchesQuerySchema,
} from '../validators/master.validator.js';
import {
  getAllBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
} from '../controllers/batch.controller.js';

const router = Router();

router.get('/', validate({ query: listBatchesQuerySchema }), getAllBatches);
router.get('/:id', validate({ params: idParamSchema }), getBatchById);
router.post('/', validate({ body: createBatchSchema }), createBatch);
router.put('/:id', validate({ params: idParamSchema, body: updateBatchSchema }), updateBatch);
router.delete('/:id', validate({ params: idParamSchema }), deleteBatch);

export default router;
