import express from "express"
import { createAirtimePlan, deleteAirtimePlan, getAllAirtimePlan, updateAirtimePlan } from "../controller/airtime.controller.js"
import { verifyToken } from "../middleware/verifytoken.middleware.js"
import { authorizeUserOrAdmin } from "../middleware/authorizeuseroradmin.js"
const airtimeRouter = express.Router()
airtimeRouter.post("/", verifyToken, authorizeUserOrAdmin, createAirtimePlan)
airtimeRouter.get("/", verifyToken, authorizeUserOrAdmin, getAllAirtimePlan)
airtimeRouter.put("/:id", verifyToken, authorizeUserOrAdmin, updateAirtimePlan)
airtimeRouter.delete("/:id", verifyToken, authorizeUserOrAdmin, deleteAirtimePlan)
export default airtimeRouter