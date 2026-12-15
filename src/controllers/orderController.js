const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const HttpError = require('../utils/httpError');

async function placeOrder(req, res) {
  const { userName, products } = req.body || {};
  const normalizedUserName = typeof userName === 'string' ? userName.trim() : '';
  if (!normalizedUserName || !Array.isArray(products) || products.length === 0) {
    throw new HttpError(400, 'userName and a non-empty products array are required');
  }

  const quantities = new Map();
  for (const entry of products) {
    if (!entry || !mongoose.isValidObjectId(entry.productId) || !Number.isInteger(entry.quantity) || entry.quantity <= 0) {
      throw new HttpError(400, 'Each product requires a valid productId and positive integer quantity');
    }
    const key = String(entry.productId);
    quantities.set(key, (quantities.get(key) || 0) + entry.quantity);
  }

  const reservedProducts = [];
  for (const [productId, quantity] of quantities) {
    const product = await Product.findOneAndUpdate(
      { _id: productId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );
    if (!product) {
      await restoreStock(reservedProducts);
      const exists = await Product.exists({ _id: productId });
      throw new HttpError(exists ? 409 : 404, exists ? 'Insufficient product stock' : 'Product not found');
    }
    reservedProducts.push({ productId: product._id, quantity, productName: product.productName, price: product.price });
  }

  try {
    const order = await Order.create({
      userName: normalizedUserName,
      products: reservedProducts.map(({ productId, quantity, productName, price }) => ({ productId, quantity, productName, price })),
      totalAmount: reservedProducts.reduce((sum, item) => sum + item.price * item.quantity, 0),
      orderStatus: 'Placed'
    });
    res.status(201).json(order);
  } catch (error) {
    await restoreStock(reservedProducts);
    throw error;
  }
}

async function restoreStock(products) {
  for (const item of products) {
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } });
  }
}

async function getOrders(_req, res) {
  res.json(await Order.find().sort({ orderDate: -1 }));
}

async function getOrderById(req, res) {
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}

async function updateOrderStatus(req, res) {
  const allowedStatuses = ['Placed', 'Shipped', 'Delivered', 'Cancelled'];
  const orderStatus = req.body?.orderStatus;
  if (!allowedStatuses.includes(orderStatus)) {
    throw new HttpError(400, `orderStatus must be one of: ${allowedStatuses.join(', ')}`);
  }
  const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true, runValidators: true });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}

module.exports = { placeOrder, getOrders, getOrderById, updateOrderStatus };
