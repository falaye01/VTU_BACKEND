import  {registrationSchema, acceptPasswordCode, changePasswordSchema, loginUserSchema, acceptCodeSchema } from "../middleware/validator.middleware.js";
import User from "../models/user.model.js";
import { doHash, hmacHash, isPasswordMatch } from "../utils/hashpassword.js";
import jwt from "jsonwebtoken";
import { forgotPasswordTemplate, getVerificationEmailHTML, getWelcomeEmailHTML } from "../utils/sendemailtemplate.js";
import { transporter } from "../middleware/sendmail.middleware.js";

export const registration = async(req, res)=>{
    const {username, email, password, phoneNumber, transactionPin} = req.body
    try {
        const {error} = registrationSchema.validate({username, email, password, phoneNumber, transactionPin})
        if (error) {
        console.log("Validation Error:", error.details[0].message);
        return res.status(400).json({ success: false, message: error.details[0].message });
        }
        const existingUser = await User.findOne({email})
        if(existingUser){
            return res.status(409).json({ message: 'User already exists' });
        }
        const hashTransactionPin = await doHash(transactionPin, 12)
        const hashPassword = await doHash(password, 12)
        const newUser = new User({username, email, password: hashPassword, phoneNumber, transactionPin: hashTransactionPin})
        await newUser.save()
        try {
        await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: newUser.email,
        subject: "WELCOME TO VTU_BACKEND",
        html: getWelcomeEmailHTML({
        username: newUser.username, dashboardLink: "https://your-vtu-platform.com/dashboard", supportEmail: "support@your-vtu-platform.com"})
       });
        } catch (error) {
          console.error("Email sending error:", error);
        if (error.code === "ETIMEDOUT" || error.code === "ESOCKET") {
         return res.status(500).json({success: false,message: "Network issue: Unable to connect to email server. Try again later."})}
         return res.status(500).json({success: false, message: "Failed to send email. Please try again."});
        }
        const userWithoutPassword = {
         _id: newUser._id,
         username: newUser.username,
         email: newUser.email,
         phoneNumber: newUser.phoneNumber,
         createdAt: newUser.createdAt}
        return res.status(201).json({success: true, user: userWithoutPassword})
    } catch (error) {
        console.log(error);
        return res.status(500).json({message: "Something went wrong while creating the account"})
    }
}

export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const { error } = loginUserSchema.validate({ email, password });
    if (error) {
      console.log("Validation Error:", error.details[0].message);
      return res.status(400).json({ success: false, message: error.details[0].message });
    }
    const existingUser = await User.findOne({ email }).select("+password");
    if (!existingUser) {
      return res.status(401).json({ success: false, message: "User not found" });
    }
    const isMatch = await isPasswordMatch(password, existingUser.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {userId: existingUser._id, email: existingUser.email, role: existingUser.role},process.env.TOKEN_SECRET,{ expiresIn: "8h" });
    res.cookie("Authorization", `Bearer ${token}`, {httpOnly: process.env.NODE_ENV === "production",
      secure: process.env.NODE_ENV === "production", maxAge: 8 * 60 * 60 * 1000, // 8 hours
    });
    return res.status(200).json({ success: true, token, message: "Login successful" });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong while logging in." });
  }
};

export const logOut = async(req, res)=>{
    return res.clearCookie("Authorization").json({success: true, message: "logout successfully"})
}
export const changePassword = async(req, res)=>{
    const {userId} = req.params
    const {oldPassword, newPassword} = req.body
    try {
        const {error} = changePasswordSchema.validate({oldPassword, newPassword})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        const existingUser = await User.findOne({_id: userId}).select("+password")
        if(!existingUser){
            return res.status(401).json({success: false, message: "user does not exist"})
        }
        const hashPassword = await doHash(newPassword, 12)
        existingUser.password = hashPassword
        await existingUser.save()
        return res.status(200).json({success: true, message: "password successfully changed"})
    } catch (error) {
        console.log(error);
    }
}
export const sendForgotPasswordCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    if (existingUser.isVerified) {
      return res.status(400).json({ message: "You are already logged in" });
    }
    const codeValue = Math.floor(Math.random() * 100000).toString();
    let message;
    try {
      message = await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: existingUser.email,
        subject: "Forgot Password Code",
        html: forgotPasswordTemplate(existingUser.username, codeValue),
      });
    } catch (error) {
      console.error("Email sending error:", error);
      if (error.code === "ETIMEDOUT" || error.code === "ESOCKET") {
        return res.status(500).json({success: false,message: "Network issue: Unable to connect to email server. Try again later."});
      }
      return res.status(500).json({success: false, message: "Failed to send email. Please try again."});
    }
    // Only run this if email was accepted
    if (message.accepted && message.accepted[0] === existingUser.email) {
      const hashCodeValue = hmacHash(codeValue, process.env.HMAC_SECRET);
      existingUser.forgotPasswordCode = hashCodeValue;
      existingUser.forgotPasswordCodeValidation = Date.now();
      await existingUser.save();
      return res.status(200).json({ success: true, message: "Code sent" });
    }
    return res.status(400).json({ success: false, message: "Code send failed" });
  } catch (error) {
    console.error("Unexpected server error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const verifyForgotPasswordCode = async(req, res)=>{
    const {email, providedCode, newPassword} = req.body
    try {
        const {error} = acceptPasswordCode.validate({email, providedCode, newPassword})
        if(error){
            return res.status(401).json({success: false, message: error.details[0].message})
        }
        const codeValue = providedCode.toString()
        const existingUser = await User.findOne({email}).select("+forgotPasswordCode +forgotPasswordCodeValidation  ")
        if(!existingUser){
            return res.status(404).json({message: "user not found"})
        }
        if(!existingUser.forgotPasswordCode || !existingUser.forgotPasswordCodeValidation){
            return res.status(400).json({message: "something went wrong with the code"})
        }
        if(Date.now()- existingUser.forgotPasswordCodeValidation > 5*60*1000){
            return res.status(400).json({message: "code has expired"})
        }
        const hashedCodeValue = hmacHash(codeValue, process.env.HMAC_SECRET)
        if(hashedCodeValue === existingUser.forgotPasswordCode){
            existingUser.isVerified = true
            existingUser.forgotPasswordCode = undefined
            existingUser.forgotPasswordCodeValidation = undefined
            await existingUser.save()
            return res.status(200).json({success: true, message: "your password has been changed successfully"})
        }
        return res.status(400).json({message: "unexpected error occur"})
    } catch (error) {
        console.log(error);
        return res.status(500).json({success: false, message: "something went wrong"})
    }
}

export const sendVerificationCode = async (req, res) => {
  const { email } = req.body;
  try {
    const existingUser = await User.findOne({ email }).select("+verificationCode +verificationCodeExpiresAt");
    if (!existingUser) {
      return res.status(404).json({ message: "User not found" });
    }
    if (existingUser.isVerified) {
      return res.status(400).json({ message: "You are already verified" });
    }
    const codeValue = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit code
    const message = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: existingUser.email,
      subject: "Email Verification Code",
      html: getVerificationEmailHTML({
        username: existingUser.username,
        verifyLink: `https://your-vtu-platform.com/verify-email?token=${codeValue}`,
        product: "VTU Backend"
      }),
    });
    if (message.accepted && message.accepted[0] === existingUser.email) {
      const hashedCode = hmacHash(codeValue, process.env.HMAC_SECRET);
      existingUser.verificationCode = hashedCode; 
      existingUser.verificationCodeExpiresAt = Date.now() + 5 * 60 * 1000; 
      await existingUser.save();
      return res.status(200).json({ success: true, message: "Verification code sent successfully" });
    }
    return res.status(400).json({ success: false, message: "Failed to send verification email" });
  } catch (error) {
    console.error("Send Verification Error:", error);
    return res.status(500).json({ message: "Server error, please try again later" });
  }
};
export const verifyVerificationCode = async (req, res) => {
  const { email, providedCode } = req.body;

  const { error } = acceptCodeSchema.validate({ email,  providedCode });
  if (error) {
    return res.status(400).json({ success: false, message: error.details[0].message });
  }
  try {
    const existingUser = await User.findOne({ email }).select("+verificationCode +verificationCodeExpiresAt +isVerified");
    if (!existingUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (existingUser.isVerified) {
      return res.status(400).json({ success: false, message: "Account is already verified" });
    }
    // ✅ Step 4: Check if code and expiry exist
    if (!existingUser.verificationCode || !existingUser.verificationCodeExpiresAt) {
      return res.status(400).json({ success: false, message: "Verification code is missing or invalid" });
    }
    // ✅ Step 5: Check for expiration (5 minutes)
    if (Date.now() - existingUser.verificationCodeExpiresAt > 5 * 60 * 1000) {
      return res.status(400).json({ success: false, message: "Verification code has expired" });
    }
    const hashedCodeValue = hmacHash(providedCode, process.env.HMAC_SECRET);
    if (hashedCodeValue !== existingUser.verificationCode) {
      return res.status(400).json({ success: false, message: "Invalid verification code" });
    }
    existingUser.isVerified = true;
    existingUser.verificationCode = undefined;
    existingUser.verificationCodeExpiresAt = undefined;
    await existingUser.save();
    return res.status(200).json({ success: true, message: "Your account has been verified successfully" });
  } catch (err) {
    console.error("Verification Error:", err);
    return res.status(500).json({ success: false, message: "Something went wrong during verification" });
  }
};