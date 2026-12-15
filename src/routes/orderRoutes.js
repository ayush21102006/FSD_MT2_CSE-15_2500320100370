const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  const { userName, products } = req.body;
  if (!userName || !Array.isArray(products) || products.length === 0) throw new HttpError(400, 'userName and a non-empty products array are required');
  const quantities = new Map();
  for (const entry of products) {
    if (!entry.productId || !Number.isInteger(entry.quantity) || entry.quantity <= 0) throw new HttpError(400, 'Each product requires productId and a positive integer quantity');
    if (!mongoose.isValidObjectId(entry.productId)) throw new HttpError(400, 'Invalid productId');
    quantities.set(String(entry.productId), (quantities.get(String(entry.productId)) || 0) + entry.quantity);
  }
  const snapshots = [];
  for (const [productId, quantity] of quantities) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );
    if (!product) {
      for (const reserved of snapshots) await Product.updateOne({ _id: reserved.productId }, { $inc: { stock: reserved.quantity } });
      const exists = await Product.exists({ _id: productId });
      throw new HttpError(exists ? 409 : 404, exists ? 'Insufficient product stock' : 'Product not found');
    }
    snapshots.push({ productId: product._id, quantity, productName: product.productName, price: product.price });
  }
  try {
    const order = await Order.create({
      userName: userName.trim(),
      products: snapshots.map(({ productId, quantity, productName, price }) => ({ productId, quantity, productName, price })),
      totalAmount: snapshots.reduce((sum, item) => sum + item.price * item.quantity, 0),
      orderStatus: 'Placed'
    });
    res.status(201).json(order);
  } catch (error) {
    for (const reserved of snapshots) await Product.updateOne({ _id: reserved.productId }, { $inc: { stock: reserved.quantity } });
    throw error;
  }
}));
router.get('/', asyncHandler(async (_req, res) => res.json(await Order.find().sort({ orderDate: -1 }))));
router.get('/:id', asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}));
router.put('/:id/status', asyncHandler(async (req, res) => {
  const allowed = ['Placed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(req.body.orderStatus)) throw new HttpError(400, `orderStatus must be one of: ${allowed.join(', ')}`);
  const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.orderStatus }, { new: true, runValidators: true });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}));

module.exports = router;
