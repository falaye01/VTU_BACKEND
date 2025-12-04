import Transaction from "../models/transaction.model.js";

export const getAllDataTransaction = async (req, res) => {
  try {
    console.log("Incoming request to /api/transaction/data");
    const transactions = await Transaction.find({ transactionType: "data" });
    console.log("Fetched transactions:", transactions.length);
    if (transactions.length === 0) {
      return res.status(404).json({ message: "No transactions were found." });
    }
    return res.status(200).json({ success: true, transactions });
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return res.status(500).json({ message: "Server error, kindly retry." });
  }
};
