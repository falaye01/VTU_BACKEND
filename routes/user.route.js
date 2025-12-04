import express from "express"
import { deleteUserByEmail, deleteUserById, getAllUsers,  getUserByEmail,  getUserById, updateCurrentUser, updateUserByAdmin } from "../controller/user.controller.js"
import { authorizeUserOrAdmin } from "../middleware/authorizeuseroradmin.js"
import { verifyToken } from "../middleware/verifytoken.middleware.js";
import { resetTransactionPin, setNewTransactionPin, transactionPin, verifyResetCode } from "../controller/user.transactionpin.controller.js";

const userRouter = express.Router()

//SELF
userRouter.patch("/update", authorizeUserOrAdmin, updateCurrentUser);
userRouter.delete("/delete", authorizeUserOrAdmin, deleteUserById); // or create `deleteSelfAccount`

// ADMIN
userRouter.get("/:userId", verifyToken, authorizeUserOrAdmin, getAllUsers);
userRouter.get("/search", verifyToken, authorizeUserOrAdmin, getUserByEmail);
userRouter.get("/:userId", verifyToken, authorizeUserOrAdmin, getUserById);
userRouter.patch("/:userId/update", verifyToken, authorizeUserOrAdmin, updateUserByAdmin);
userRouter.delete("/:userId", verifyToken, authorizeUserOrAdmin, deleteUserById);
userRouter.delete("/search", verifyToken, authorizeUserOrAdmin, deleteUserByEmail);
userRouter.post("/:userId/set-transactionPin", verifyToken, transactionPin)
userRouter.post("/i:userId/reset-Transaction-Pin", verifyToken, resetTransactionPin)
userRouter.post("/:userId/verify-Reset-Code", verifyToken, verifyResetCode)
userRouter.post("/userId/set-NewTransaction-Pin", verifyToken, setNewTransactionPin)
export default userRouter