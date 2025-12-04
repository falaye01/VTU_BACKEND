import { bundleValidationSchema } from "../middleware/validator.middleware.js";
import Bundle from "../models/bundle.model.js";

export const createPlan = async (req, res) => {
   const {network, planType, planName, volume, validity, price, planCode, isActive} = req.body;   
  try {
    const {error} = bundleValidationSchema.validate({network, planType, planName, volume, validity, price, planCode, isActive})
    if(error)
        return res.status(400).json({success: false, message: error.details[0].message})
    // Optional: validate that planCode doesn't exist already (you also have a unique index on it)
    const existingPlan = await Bundle.findOne({ planCode });
    if (existingPlan) {
      return res.status(400).json({ success: false, message: "Plan code already exists" });
    }
    const newPlan = new Bundle({network, planType, planName, volume, validity, price, planCode, isActive});
    await newPlan.save();
    res.status(201).json({success: true, message: "Data bundle plan created successfully", data: newPlan });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

export const getAllPlans = async (req, res) => {
    try {
        const existingPlan = await Bundle.find()
        if(!existingPlan || existingPlan < 1)
            return res.status(401).json({success: false, message: "No plan found"})
        return res.status(200).json({success:true, plan: existingPlan})
    } catch (error) {
        console.log(error);
        return res.status(500).json({message: "server error"})
    }   
}
export const getPlanByNetwork = async (req, res) => {
  try {
    const network = req.params.network.toUpperCase();
    const existingPlans = await Bundle.find({ network });
    if (!existingPlans || existingPlans.length === 0) {
      return res.status(404).json({success: false, message: `No plans found for network: ${network}`});
    }
    return res.status(200).json({success: true, data: existingPlans});
  } catch (error) {
    console.error(error);
    return res.status(500).json({success: false, message: "An error occurred"});
  }
};

export const updatePlan = async (req, res) => {
  const { id } = req.params;
  try {
    const updatedPlan = await Bundle.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedPlan) {
      return res.status(404).json({success: false, message: "Plan not found or update failed"});
    }
    return res.status(200).json({success: true, message: "Plan updated successfully", data: updatedPlan});
  } catch (error) {
    console.error(error);
    return res.status(500).json({success: false, message: "Something went wrong"
    });
  }
};

export const deletePlan = async (req, res) => {
    const {id} = req.params
    try {
    const deletedPlan = await Bundle.findByIdAndDelete(id);
    if (!deletedPlan) {
      return res.status(404).json({success: false, message: "Plan not found or delete failed"});
    }
    return res.status(200).json({success: true, message: "Plan deleted successfully", data: deletedPlan});
    } catch (error) {
    console.error(error);
    return res.status(500).json({success: false, message: "Something went wrong"});    
    }
    
}