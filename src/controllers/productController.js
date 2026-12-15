const Product = require('../models/Product');
const HttpError = require('../utils/httpError');

async function createProduct(req, res) {
  const product = await Product.create(req.body);
  res.status(201).json(product);
}

async function getProducts(_req, res) {
  res.json(await Product.find().sort({ createdAt: -1 }));
}

async function getProductById(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}

async function updateProduct(req, res) {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!product) throw new HttpError(404, 'Product not found');
  res.json(product);
}

async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, 'Product not found');
  res.json({ message: 'Product deleted', product });
}

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct };
