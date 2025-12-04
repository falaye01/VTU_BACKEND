
import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  let token = null;
  // 1. Check Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }
  // 2. Fallback: Check cookies
  if (!token && req.cookies?.Authorization?.startsWith("Bearer ")) {
    token = req.cookies.Authorization.split(" ")[1];
  }
  if (!token) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }
  try {
    const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    req.user = {_id: decoded.userId, role: decoded.role, email: decoded.email};
    next();
  } catch (err) {
    console.error("JWT verification failed:", err);
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};
