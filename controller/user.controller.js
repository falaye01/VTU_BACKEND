import mongoose from "mongoose";
import { checkEmailSchema, checkUsernameAndPhoneNumber } from "../middleware/validator.middleware.js";
import User from "../models/user.model.js";

export const getAllUsers = async (req, res) => {
  try {
    if(!req.user.id === req.params){
      return res.status(401).json({message: "Access Denied"})
    }
    const existingUsers = await User.find();
    if (!existingUsers || existingUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No users found"
      });
    }
    const users = existingUsers.map(user => ({
      id: user._id,
      username: user.username,
      email: user.email,
      phoneNumber: user.phoneNumber,
      walletBalance: user.walletBalance,
      isVerified: user.isVerified,
      role: user.role,
      createdAt: user.createdAt
    }));

    return res.status(200).json({
      success: true,
      message: "User details retrieved successfully",
      users
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while getting users"
    });
  }
};

export const getUserById = async (req, res) => {
  const { userId } = req.params;
  try {
    if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ success: false, message: "Invalid userId format" });
    }
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const users = {
      id: user._id,
      username: user.username,
      email: user.email,
      phoneNumber: user.phoneNumber,
      walletBalance: user.walletBalance,
      isVerified: user.isVerified,
      role: user.role,
      createdAt: user.createdAt
    };
    return res.status(200).json({ success: true, message: "User found", users});
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({success: false, message: "Internal server error"});
  }
};

export const getUserByEmail = async (req, res) => {
  const { email } = req.query;
  try {
    const {error} = checkEmailSchema.validate({email})
    if(error){
        return res.status(401).json({success: false, message: error.details[0].message})
    }
    const user = await User.findOne({email}).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const users = {
      id: user._id,
      username: user.username,
      email: user.email,
      phoneNumber: user.phoneNumber,
      walletBalance: user.walletBalance,
      isVerified: user.isVerified,
      role: user.role,
      createdAt: user.createdAt
    };
    return res.status(200).json({ success: true, message: "User found", users});
  } catch (error) {
    console.error("Error fetching user:", error);
    return res.status(500).json({success: false, message: "Internal server error"});
  }
};

export const deleteUserById = async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(400).json({ success: false, message: "Invalid userId format" });
  }
  try {
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({success: true, message: "User deleted successfully",
      user: {id: deletedUser._id, username: deletedUser.username, email: deletedUser.email},
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the user",
    });
  }
};
export const deleteUserByEmail = async (req, res) => {
  const { email } = req.params;
  const {error} = checkEmailSchema.validate({email})
  if(error){
    return res.status(401).json({success: false, message: error.details[0].message})
    }
  try {
    const deletedUser = await User.findOneAndDelete({email});
    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({success: true, message: "User deleted successfully",
      user: {id: deletedUser._id, username: deletedUser.username, email: deletedUser.email},
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while deleting the user",
    });
  }
};

export const updateCurrentUser = async (req, res) => {
  const userId = req.user.id; // from JWT
  const { username, phoneNumber } = req.body;
  try {
    const updatedUser = await User.findByIdAndUpdate(userId, { username, phoneNumber }).select("-password");
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

export const updateUserByAdmin = async (req, res) => {
  const { userId } = req.params;
  const { username, phoneNumber, role, walletBalance } = req.body;
  try {
    const {error} = checkUsernameAndPhoneNumber.validate({username, phoneNumber})
    if(error){
        return res.status(401).json({success: false, message: error.details[0].message})
    }
    const updatedUser = await User.findByIdAndUpdate(userId,{ username, phoneNumber, role, walletBalance }).select("-password");
    if (!updatedUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({success: true, message: "User updated successfully", user: updatedUser});
  } catch (error) {
    console.error("Admin update error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
