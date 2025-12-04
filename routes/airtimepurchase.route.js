import express from "express"
import { verifyToken } from "../middleware/verifytoken.middleware.js"
import { airtimePurchase, getAllAirtimeTransaction } from "../services/airtimeservice.js"
import { authorizeUserOrAdmin } from "../middleware/authorizeuseroradmin.js"

const airtimePurchaseRouter = express.Router()

airtimePurchaseRouter.get("/", verifyToken, authorizeUserOrAdmin, getAllAirtimeTransaction)
airtimePurchaseRouter.post("/", verifyToken, airtimePurchase)
export default airtimePurchaseRouter