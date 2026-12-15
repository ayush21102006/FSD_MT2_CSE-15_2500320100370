const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  userName: { type: String, required: true, trim: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  addedAt: { type: Date, default: Date.now }
}, { versionKey: false });
cartItemSchema.index({ userName: 1, productId: 1 }, { unique: true });

module.exports = mongoose.model('CartItem', cartItemSchema);
