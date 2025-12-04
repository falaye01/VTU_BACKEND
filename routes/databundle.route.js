import express from "express"
import { createPlan, deletePlan, getAllPlans, getPlanByNetwork, updatePlan } from "../controller/databundle.controller.js"
import { verifyToken } from "../middleware/verifytoken.middleware.js"
import { authorizeUserOrAdmin } from "../middleware/authorizeuseroradmin.js"
const dataBundleRouter = express.Router()

dataBundleRouter.post("/bundle",verifyToken, authorizeUserOrAdmin, createPlan)
dataBundleRouter.get("/", verifyToken, authorizeUserOrAdmin, getAllPlans)
dataBundleRouter.get("/:networkId", verifyToken, authorizeUserOrAdmin, getPlanByNetwork)
dataBundleRouter.put("/:id", verifyToken, authorizeUserOrAdmin, updatePlan)
dataBundleRouter.delete("/:id", verifyToken, authorizeUserOrAdmin, deletePlan)
export default dataBundleRouter