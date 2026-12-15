const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const productController = require('../controllers/productController');
const router = express.Router();

router.post('/', asyncHandler(productController.createProduct));
router.get('/', asyncHandler(productController.getProducts));
router.get('/:id', asyncHandler(productController.getProductById));
router.put('/:id', asyncHandler(productController.updateProduct));
router.delete('/:id', asyncHandler(productController.deleteProduct));

module.exports = router;
