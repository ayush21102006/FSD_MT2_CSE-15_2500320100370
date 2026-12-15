const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const cartController = require('../controllers/cartController');
const router = express.Router();

router.post('/', asyncHandler(cartController.addCartItem));
router.get('/:userName', asyncHandler(cartController.getUserCart));
router.put('/:id', asyncHandler(cartController.updateCartItem));
router.delete('/:id', asyncHandler(cartController.deleteCartItem));

module.exports = router;
