import { Router } from 'express';
import { validate } from '../middlewares/validate.js';
import {
  idParamSchema,
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} from '../validators/master.validator.js';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller.js';

const router = Router();

router.get('/', validate({ query: listProductsQuerySchema }), getAllProducts);
router.get('/:id', validate({ params: idParamSchema }), getProductById);
router.post('/', validate({ body: createProductSchema }), createProduct);
router.put('/:id', validate({ params: idParamSchema, body: updateProductSchema }), updateProduct);
router.delete('/:id', validate({ params: idParamSchema }), deleteProduct);

export default router;
