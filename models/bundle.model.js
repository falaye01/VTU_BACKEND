import mongoose from "mongoose";

const dataBundleSchema = new mongoose.Schema({
  network: {
    type: String,
    required: true,
    enum: ['MTN', 'GLO', 'AIRTEL', '9MOBILE'],
  },
  planType: {
    type: String,
    required: true,
    enum: ['SME', 'CG', 'GIFTING'],
  },
  planName: {
    type: String,
    required: true,
  },
  volume: {
    type: String,
    required: true,
  },
  validity: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  planCode: {
    type: String,
    required: true,
    unique: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const Bundle = mongoose.model('Bundle', dataBundleSchema);
export default Bundle;
