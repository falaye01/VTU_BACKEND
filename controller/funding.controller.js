import User from '../models/user.model.js';
import Transaction from '../models/transaction.model.js';
import { v4 as uuidv4 } from 'uuid';
import { manualFundingSchema, paymentSchema } from '../middleware/validator.middleware.js';

export const manualFunding = async (req, res) => {
  const { email, amount, message } = req.body;
  const {error} = manualFundingSchema.validate({email, amount, message})
  if (error) {
    return res.status(400).json({ success: false, message: error.details[0].message });
    }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({success: false, message: "User not found"});
    }
    user.walletBalance = (user.walletBalance || 0) + Number(amount);
    await user.save();
    // Create transaction record
    const transaction = new Transaction({
      user: user._id,
      transactionType: 'wallet-fund',
      amount: amount,
      reference: uuidv4(),
      status: 'successful',
      apiResponse: {
        message: message || 'Manual wallet funding by admin',
        fundedBy: req.user?.email || 'system'
      }
    });
    await transaction.save();
    return res.status(200).json({success: true, message: `Wallet funded with ₦${amount}`,
      user: {email: user.email, walletBalance: user.walletBalance}, transaction});
  } catch (error) {
    console.error("Manual funding error:", error);
    return res.status(500).json({message: "Server error", error: error.message});
  }
};
export const automatedFunding = async (req, res) => {
  const {amount} = req.body
  const {userId} = req.params
  try {
    const {error} = paymentSchema.validate({amount})
    if(error){
        return res.status(400).json({ success: false, message: error.details[0].message });
    }
    const existingUser = await User.findById(userId)
    if(!existingUser){
      return res.status(404).json({success: false, message: "user not found"})
    }
    await initiateTransaction({amount, customerEmail:existingUser.email, paymentRef, customerName: existingUser.username})
  } catch (error) {
    console.log("error", error);
    return res.status(500).json({message: "server error kindly try again"})
  }
}