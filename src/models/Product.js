const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: [0.01, 'Price must be greater than zero'] },
  stock: { type: Number, required: true, min: [0, 'Stock cannot be negative'], validate: Number.isInteger },
  description: { type: String, trim: true, default: '' },
  createdAt: { type: Date, default: Date.now }
}, { versionKey: false });

module.exports = mongoose.model('Product', productSchema);
