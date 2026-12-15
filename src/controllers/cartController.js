const mongoose = require('mongoose');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const HttpError = require('../utils/httpError');

async function addCartItem(req, res) {
  const { userName, productId, quantity } = req.body || {};
  const normalizedUserName = typeof userName === 'string' ? userName.trim() : '';
  if (!normalizedUserName || !mongoose.isValidObjectId(productId) || !Number.isInteger(quantity) || quantity <= 0) {
    throw new HttpError(400, 'A userName, valid productId and positive integer quantity are required');
  }

  const product = await Product.findById(productId);
  if (!product) throw new HttpError(404, 'Product not found');

  const existingItem = await CartItem.findOne({ userName: normalizedUserName, productId });
  const newQuantity = (existingItem?.quantity || 0) + quantity;
  if (newQuantity > product.stock) throw new HttpError(409, 'Requested cart quantity exceeds available product stock');

  if (existingItem) {
    existingItem.quantity = newQuantity;
    await existingItem.save();
    return res.json(existingItem);
  }

  const item = await CartItem.create({ userName: normalizedUserName, productId, quantity });
  res.status(201).json(item);
}

async function getUserCart(req, res) {
  const items = await CartItem.find({ userName: req.params.userName }).populate('productId');
  res.json(items);
}

async function updateCartItem(req, res) {
  const quantity = req.body?.quantity;
  if (!Number.isInteger(quantity) || quantity <= 0) throw new HttpError(400, 'quantity must be a positive integer');
  const item = await CartItem.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Cart item not found');
  const product = await Product.findById(item.productId);
  if (!product) throw new HttpError(404, 'Product no longer exists');
  if (quantity > product.stock) throw new HttpError(409, 'Requested cart quantity exceeds available product stock');
  item.quantity = quantity;
  await item.save();
  res.json(item);
}

async function deleteCartItem(req, res) {
  const item = await CartItem.findByIdAndDelete(req.params.id);
  if (!item) throw new HttpError(404, 'Cart item not found');
  res.json({ message: 'Cart item removed', item });
}

module.exports = { addCartItem, getUserCart, updateCartItem, deleteCartItem };
