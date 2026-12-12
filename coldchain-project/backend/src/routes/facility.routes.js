import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import {
  idParamSchema,
  createFacilitySchema,
  updateFacilitySchema,
  listFacilitiesQuerySchema,
} from '../validators/master.validator.js';
import {
  getAllFacilities,
  getFacilityById,
  createFacility,
  updateFacility,
  deleteFacility,
} from '../controllers/facility.controller.js';

const router = Router();

router.get('/', validate({ query: listFacilitiesQuerySchema }), getAllFacilities);
router.get('/:id', validate({ params: idParamSchema }), getFacilityById);
router.post('/', validate({ body: createFacilitySchema }), createFacility);
router.put('/:id', validate({ params: idParamSchema, body: updateFacilitySchema }), updateFacility);
router.delete('/:id', validate({ params: idParamSchema }), deleteFacility);

export default router;
