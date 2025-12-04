import express from "express"
import {getAllDataTransaction} from "../controller/transaction.controller.js"
const transactionRouter = express.Router()

transactionRouter.get("/data", getAllDataTransaction)

export default transactionRouter