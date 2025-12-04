import express from "express"
import { verifyToken } from "../middleware/verifytoken.middleware.js"
import { authorizeUserOrAdmin } from "../middleware/authorizeuseroradmin.js"
import { manualFunding } from "../controller/funding.controller.js"
const fundingRouter = express.Router()

fundingRouter.post("/", verifyToken, authorizeUserOrAdmin, manualFunding)
export default fundingRouter