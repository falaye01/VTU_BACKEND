import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import cookieParser from "cookie-parser"
import connectMongoDB from "./mongoDB/mongoDB.js"
import authRouter from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
// import User from "./models/user.model.js"
import dataBundleRouter from "./routes/databundle.route.js"
import purchaseRouter from "./routes/purchase.route.js"
import airtimeRouter from "./routes/airtime.route.js"
import fundingRouter from "./routes/funding.route.js"
import airtimePurchaseRouter from "./routes/airtimepurchase.route.js"
import transactionRouter from "./routes/transaction.route.js"
import User from "./models/user.model.js"
const app = express()
dotenv.config()
const port = process.env.PORT || 6000
app.use(helmet())
app.use(morgan("dev"))
app.use(cors())
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser())
app.use("/api/auth", authRouter)
app.use("/api/users", userRouter)
app.use("/api/data-plan", dataBundleRouter)
app.use("/api/airtime-plan", airtimeRouter)
app.use("/api/data-purchase", purchaseRouter)
app.use("/api/wallet-funding", fundingRouter); 
app.use("/api/airtime-purchase", airtimePurchaseRouter)
app.use("/api/transaction", transactionRouter)

// Example Express route
app.get('/api/users', async (req, res) => {
  const users = await User.find(); // assuming you have a User model
  res.json(users);
});


// const upgradeAdmin = async () => {
//     await User.updateOne({ email: "vtutest@gmail.com" },{ $set: { role: "admin" }});
// console.log("You are now admin")}
// upgradeAdmin()


// const deleteUser = async () => {
//   const emailToDelete = "falayeojo32@gamil.com";
//   const result = await User.findOneAndDelete({ email: emailToDelete });
//   if (result.deletedCount > 0) {
//     console.log(`User with email ${emailToDelete} has been deleted.`);
//   } else {
//     console.log(`No user found with email ${emailToDelete}.`)}
// };
// deleteUser();
connectMongoDB()
app.listen(port, ()=>{
    console.log(`The server is running on localhost:${port}`);
})

