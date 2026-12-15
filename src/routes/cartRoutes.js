const express = require('express');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const HttpError = require('../utils/httpError');
const router = express.Router();

router.post('/', asyncHandler(async (req, res) => {
  const { userName, productId, quantity } = req.body;
  if (!userName || !productId || !Number.isInteger(quantity) || quantity <= 0) throw new HttpError(400, 'userName, productId and a positive integer quantity are required');
  const product = await Product.findById(productId);
  if (!product) throw new HttpError(404, 'Product not found');
  if (product.stock < quantity) throw new HttpError(409, 'Insufficient product stock');
  const item = await CartItem.findOneAndUpdate(
    { userName: userName.trim(), productId },
    { $inc: { quantity }, $setOnInsert: { addedAt: new Date() } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  res.status(201).json(item);
}));
router.get('/:userName', asyncHandler(async (req, res) => {
  const items = await CartItem.find({ userName: req.params.userName }).populate('productId');
  res.json(items);
}));
router.put('/:id', asyncHandler(async (req, res) => {
  const quantity = req.body.quantity;
  if (!Number.isInteger(quantity) || quantity <= 0) throw new HttpError(400, 'quantity must be a positive integer');
  const item = await CartItem.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Cart item not found');
  const product = await Product.findById(item.productId);
  if (!product) throw new HttpError(404, 'Product no longer exists');
  if (quantity > product.stock) throw new HttpError(409, 'Insufficient product stock');
  item.quantity = quantity;
  await item.save();
  res.json(item);
}));
router.delete('/:id', asyncHandler(async (req, res) => {
  const item = await CartItem.findByIdAndDelete(req.params.id);
  if (!item) throw new HttpError(404, 'Cart item not found');
  res.json({ message: 'Cart item removed', item });
}));

module.exports = router;
