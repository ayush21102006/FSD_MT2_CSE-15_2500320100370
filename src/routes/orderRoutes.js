const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const orderController = require('../controllers/orderController');
const router = express.Router();

router.post('/', asyncHandler(orderController.placeOrder));
router.get('/', asyncHandler(orderController.getOrders));
router.get('/:id', asyncHandler(orderController.getOrderById));
router.put('/:id/status', asyncHandler(orderController.updateOrderStatus));

module.exports = router;
