import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    transactionType: {
      type: String,
      enum: ['airtime', 'data', 'wallet-fund'],
      required: true,
    },

    network: {
      type: String,
      enum: ['MTN', 'AIRTEL', 'GLO', '9MOBILE'],
      required: function () {
        return this.transactionType !== 'wallet-fund';
      },
    },

    phoneNumber: {
      type: String,
      required: function () {
        return this.transactionType !== 'wallet-fund';
      },
    },

    amount: {
      type: Number,
      required: true,
      min: [1, 'Amount must be at least 1 NGN'],
    },

    planCode: {
      type: String,
      required: function () {
        return this.transactionType === 'data';
      },
    },

    status: {
      type: String,
      enum: ['pending', 'successful', 'failed'],
      default: 'pending',
    },

    reference: {
      type: String,
      required: true,
      unique: true,
    },

    apiResponse: {
      type: Object,
    },
  },
  {
    timestamps: true, 
  }
);

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
