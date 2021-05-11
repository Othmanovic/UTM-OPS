const mongoose = require("mongoose");

const Shopchema = new mongoose.Schema({

  shopName: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    default: 'available',
    enum: ['available','closed']
  },
  verified: {
    type: Boolean,
    default: false
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user'
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("shop", Shopchema);