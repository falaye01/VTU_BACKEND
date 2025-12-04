import { airtimePlanSchema } from "../middleware/validator.middleware.js";
import Airtime from "../models/airtime.model.js";
export const createAirtimePlan = async (req, res) => {
  const { network, networkType } = req.body;
  try {
    const { error } = airtimePlanSchema.validate({ network, networkType });
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }
    const newPlan = new Airtime({network, networkType, user: req.user._id});
    await newPlan.save();
    res.status(201).json({success: true, message: "Airtime plan created successfully", data: newPlan});
  } catch (error) {
  console.error("Controller Error:", error);
  return res.status(500).json({ success: false, message: error.message || "Internal server error" });
  }
};
export const getAllAirtimePlan = async (req, res) => {
  try {
    const getPlan = await Airtime.find()
    if(!getPlan)
      return res.status(400).json({success: false, message: "No plan Found"})
    return res.status(200).json({success: true, data: getPlan})
  } catch (error) {
    console.log(error);
    return res.status(500).json({success: false, Message: "internal server error"})
  }

}
export const updateAirtimePlan = async (req, res) => {
  const { id } = req.params;
  try {
    const updatedPlan = await Airtime.findByIdAndUpdate(id, req.body, {new: true, runValidators: true});
    if (!updatedPlan) {
      return res.status(404).json({ success: false, message: "Plan not found" });
    }
    res.status(200).json({ success: true, data: updatedPlan });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error", error: err.message });
  }
};
export const deleteAirtimePlan = async (req, res) => {
  const {id} = req.params
  try {
    const deletePlan = await Airtime.findByIdAndDelete(id)
    if(!deletePlan){
      return res.status(404).json({success:false, message: "plan not found"})
    }
    return res.status(200).json({success: true, message: "plan successfully deleted"})
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }  
}