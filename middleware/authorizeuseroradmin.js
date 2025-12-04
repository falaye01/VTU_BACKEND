export const authorizeUserOrAdmin = (req, res, next) => {
  try {
    // 🔍 Debug logs
    console.log("req.user:", req.user);
    console.log("req.params:", req.params);

    if (!req.user || !req.user._id || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: Missing user data in request.",
      });
    }
    const loggedInUserId = req.user._id.toString();
    const targetUserId = req.params.userId;

    if (req.user.role === "admin" || loggedInUserId === targetUserId.toString()) {
      return next();
    }

    return res.status(403).json({
      success: false,
      message: "Access denied. You can only access your own account or must be an admin.",
    });
  } catch (error) {
    console.error("Authorization error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error in authorization.",
    });
  }
};
