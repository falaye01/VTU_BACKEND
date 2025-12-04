import { pinSchema } from "../middleware/validator.middleware.js";
import User from "../models/user.model.js";
import { doHash} from "../utils/hashpassword.js";

export const transactionPin = async (req, res) => {
    const {userId} = req.params
    const {pin, confirmPin} = req.body
    try {
        const existingUser = await User.findById(userId).select("+transactionPin");
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    const { error } = pinSchema.validate({ pin, confirmPin });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }
    if (pin !== confirmPin) {
      return res.status(400).json({ success: false, message: "Pin and confirmPin do not match" });
    }
    const hashedPin = await doHash(pin, 12);
    existingUser.transactionPin = hashedPin;
    await existingUser.save();
    return res.status(200).json({ success: true, message: "Transaction PIN successfully saved" });
    } catch (error) {
        console.log(error);
        return res.status(500).json({success: false, message: "server error"})
    }
}


export const resetTransactionPin = async (req, res) => {
    const {userId} = req.params
    try {
      const existingUser =await User.findById(userId)
      if(!existingUser)
        return res.status(404).json({message: "user not found"})
      const resetCodeValue = Math.floor(10000 + Math.random() * 90000);
      existingUser.resetCode = resetCodeValue
      await existingUser.save()
      return res.status(200).json({success: true, message: "reset code successfully sent"})
    } catch (error) {
      console.log(error);
      return res.status(500).json({message: "server error"}) 
    }
}

export const verifyResetCode = async (req, res) => {
  const { userId } = req.params;
  const { resetCode } = req.body;
  try {
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!existingUser.resetCode || existingUser.resetCode.toString() !== resetCode.toString()) {
      return res.status(400).json({message:"Invalid or expired reset code"});
    }
    return res.status(200).json({ message:"Reset code verified successfully"});
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const setNewTransactionPin = async (req, res) => {
  const { userId } = req.params;
  const { newPin } = req.body;
  try {
    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!existingUser.resetCode) {
      return res.status(400).json({ message: "Reset code not verified" });
    }
    const hashedPin = await doHash(newPin, 12);
    existingUser.transactionPin = hashedPin;
    existingUser.resetCode = undefined; // Clear resetCode after success
    await existingUser.save();
    return res.status(200).json({ message: "Transaction PIN updated successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({message: "Server error"});
  }
};
