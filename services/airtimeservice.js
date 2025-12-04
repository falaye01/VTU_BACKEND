import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import Transaction from "../models/transaction.model.js";
import User from "../models/user.model.js";
import { airtimePurchaseSchema } from "../middleware/validator.middleware.js";

// ------------------------
// Helper Functions
// ------------------------

const validateAirtimePurchaseInput = ({ network, amount, mobile_number, transactionPin, airtime_type }) => {
  const { error } = airtimePurchaseSchema.validate({ network, amount, mobile_number, transactionPin, airtime_type });
  if (error) {
    throw new Error(error.details[0].message);
  }
};
const checkWalletBalance = async (userId, amount) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");
  if (user.walletBalance < amount) {
    throw new Error(`Insufficient balance. Your wallet balance is ₦${user.walletBalance}`);
  }
  return user;
};

const deductBalance = async (user, amount) => {
  user.walletBalance -= amount;
  await user.save();
};
const refundBalance = async (user, amount) => {
  user.walletBalance += amount;
  await user.save();
};
const sendAirtimeToExternalAPI = async ({ network, amount, mobile_number, Ported_number, airtime_type }) => {
  try {
    const payload = {
      network,
      amount: amount.toString(),
      mobile_number,
      Ported_number ,
      airtime_type
    };
    const headers = { Authorization: `Token ${process.env.COOL_SUB_API_KEY}`, "Content-Type": "application/json"};
    const response = await axios.post(`${process.env.COOL_SUB_BASE_URL}/api/topup/`, payload, { headers });
    return response.data;
  } catch (error) {
    console.error("Airtime API Error:", error.response?.data || error.message);
    throw error;
  }
};

// ------------------------
// Main Controller
// ------------------------

export const airtimePurchase = async (req, res) => {
  const { network, amount, transactionPin, mobile_number, Ported_number, airtime_type } = req.body;
  try {
    validateAirtimePurchaseInput({ network, amount, mobile_number, transactionPin, airtime_type });

    const user = await checkWalletBalance(req.user._id, amount);
    await deductBalance(user, amount);

    const newTransaction = new Transaction({
      user: user._id,
      phoneNumber: mobile_number,
      network: "MTN",
      transactionType: "airtime",
      amount,
      reference: uuidv4(),
      status: "pending"
    });

    await newTransaction.save();

    const apiResponse = await sendAirtimeToExternalAPI({ network, amount, mobile_number, Ported_number, airtime_type });
    const isSuccess = apiResponse?.Status?.toLowerCase() === "successful" || apiResponse?.status?.toLowerCase() === "successful" || apiResponse?.error?.Status?.toLowerCase() === "successful";
    if (isSuccess) {
      newTransaction.status = "successful";
      newTransaction.apiResponse = apiResponse;
      await newTransaction.save();
      return res.status(200).json({success: true, message: "Airtime purchase successful", transaction: newTransaction, newWalletBalance: user.walletBalance});
    } else {
      await refundBalance(user, amount);
      newTransaction.status = "failed";
      newTransaction.apiResponse = apiResponse;
      await newTransaction.save();

      return res.status(400).json({
        success: false,
        message: "Airtime purchase failed",
        error: apiResponse,
        transaction: newTransaction
      });
    }
  } catch (error) {
    console.error("Airtime purchase error:", {
      message: error.message,
      stack: error.stack,
      response: error.response?.data
    });

    return res.status(500).json({ success: false, message: "SERVER ERROR!" });
  }
};




export const getAllAirtimeTransaction = async (req, res) => {
  try {
    const airtimeTransactions = await Transaction.find({ transactionType: "airtime"});
    if (airtimeTransactions.length === 0) {
      return res.status(404).json({success: false, message: "No Airtime transactions found"});
    }
    return res.status(200).json({ success: true, transactions: airtimeTransactions});
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};