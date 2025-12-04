import express from "express"
import  {registration, changePassword, loginUser, logOut, sendForgotPasswordCode, sendVerificationCode, verifyForgotPasswordCode, verifyVerificationCode } from "../controller/auth.controller.js"
import { verifyToken } from "../middleware/verifytoken.middleware.js"

const authRouter = express.Router()

authRouter.post("/register", registration)
authRouter.post("/login", loginUser)
authRouter.post("/logout", verifyToken, logOut)
authRouter.patch("/change-password/:userId",verifyToken, changePassword)
authRouter.patch("/send-forget-password", sendForgotPasswordCode)
authRouter.patch("/verify-forget-password", verifyForgotPasswordCode)
authRouter.patch("/send-verification-code", verifyToken,  sendVerificationCode)
authRouter.patch("/verify-verification-code", verifyToken, verifyVerificationCode)
export default authRouter