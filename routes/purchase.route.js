import express from "express"
import  {verifyToken} from "../middleware/verifytoken.middleware.js"
import { dataPurchase } from "../controller/purchase.controller.js"
const purchaseRouter = express.Router()

purchaseRouter.post("/",  dataPurchase)
export default purchaseRouter