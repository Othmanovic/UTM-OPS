const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  
  status: {
    type: String,
    default: 'pending',
    enum: ['pending','accepted', 'denied']
  },
  numPages: {
    type: String,
  },
  filename: {
    type: String,
  },
  matricNo: {
    type: String,
  },
  totalPrice: {
    type: String,
  },

  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'customer'
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'product'
  },
  shopOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'shop'
  },
  totalPrice: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("order", OrderSchema);