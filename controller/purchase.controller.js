import axios from "axios";
import { v4 as uuidv4 } from "uuid";
import Transaction from "../models/transaction.model.js";
import User from "../models/user.model.js";
import { dataPurchaseSchema } from "../middleware/validator.middleware.js";
// ------------------------
// Helper Functions
// ------------------------
const validateDataPurchaseInput = ({network, planType, dataPlan, phoneNumber,transactionPin, price}) => {
  const { error } = dataPurchaseSchema.validate({network, planType, dataPlan, phoneNumber, transactionPin, price});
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
  user.walletBalance += amount
  await user.save();
};
const sendDataToExternalAPI = async ({ network, phoneNumber, dataPlan }) => {
  const payload = {network, mobile_number: phoneNumber, plan: dataPlan, Ported_number: true};
  const headers = {Authorization: `Token ${process.env.COOL_SUB_API_KEY}`, "Content-Type": "application/json"};
  const response = await axios.post(`${process.env.COOL_SUB_BASE_URL}/api/data/`, payload, { headers });
  return response.data;
}
const ibTechDataAPI = async ({ network,  phoneNumber, dataPlan}) => {
  const payload = {network, plan: dataPlan, mobile_number: phoneNumber};
  const headers = {Authorization: `Token ${process.env.IBTECH_API_KEY}`, "Content-Type": "application/json"};  
  const response = await axios.get(`${process.env.IBTECH_BASE_URL}`, payload, { headers });
  return response.data;
};
const vtuConnectDataApi = async ({network, phoneNumber, dataPlan})=>{
  const payload = {network, mobile_number: phoneNumber, plan: dataPlan, Ported_number: true};
  const headers = {Authorization: `Token ${process.env.VTUCONNECT_API_KEY}`, "Content-Type": "application/json"};
  const response = await axios.post(`${process.env.VTUCONNECT_BASE_URL}`, payload, { headers });
  return response.data;
}
// ------------------------
// Main Controller
// ------------------------
export const dataPurchase = async (req, res) => {
  const { network, planType, dataPlan, phoneNumber, transactionPin, price } = req.body;
  try {
    // 1. Validate input
    validateDataPurchaseInput({ network, planType, dataPlan, phoneNumber, transactionPin, price });
    // 2. Check user & balance
    const user = await checkWalletBalance(req.user._id, price);
    // 3. Deduct balance
    await deductBalance(user, price);
    // 4. Create pending transaction
    const newTransaction = new Transaction({
      user: user._id, phoneNumber, network, transactionType: "data", planCode: dataPlan, amount: price,reference: uuidv4(),
      status: "pending"});
    await newTransaction.save();
    // 5. Send data
    const apiResponse = await vtuConnectDataApi({ network, phoneNumber, dataPlan });
    const isSuccess = apiResponse?.Status?.toLowerCase() === "successful" ||
      apiResponse?.error?.Status?.toLowerCase() === "successful";
    if (isSuccess) {
      // 6a. Mark successful
      newTransaction.status = "successful";
      newTransaction.apiResponse = apiResponse;
      await newTransaction.save();
      return res.status(200).json({success: true, message: "Data purchase successful", transaction: newTransaction,
        newWalletBalance: user.walletBalance});
    } else {
      // 6b. Refund on failure
      await refundBalance(user, price);
      newTransaction.status = "failed";
      newTransaction.apiResponse = apiResponse;
      await newTransaction.save();
      return res.status(400).json({success: false, message: "Data purchase failed", error: apiResponse,transaction: newTransaction});
    }
  } catch (error) {
  console.error("Data purchase error:", {
    message: error.message, stack: error.stack, response: error.response?.data});
  return res.status(500).json({
    success: false, message: "SERVER ERROR!....."});
}
};





