import mongoose from 'mongoose';

const airtimeSchema = new mongoose.Schema(
  {
    network: {
      type: String,
      required: [true, 'Network is required'],
      enum: ['MTN', 'GLO', 'AIRTEL', '9MOBILE'],
    },
    networkType: {
      type: String,
      required: [true, 'Network is required'],
      enum: ['SNS', 'VTU', 'AWUF'],
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

const Airtime = mongoose.model('Airtime', airtimeSchema);
export default Airtime
