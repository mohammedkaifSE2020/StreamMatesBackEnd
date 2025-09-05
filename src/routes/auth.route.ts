import express from "express";
import { login, logout, onboard, signup } from "../controllers/auth.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const authRouter = express.Router();

authRouter.post('/signup',signup);
authRouter.post('/login',login);
authRouter.post('/logout',logout);

authRouter.post("/onboarding", protectRoute, onboard);

authRouter.get("/me", protectRoute, (req:any, res:any) => {
  try {
    res.status(200).json({ success: true, user: req.user });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch User details from request" });
  }
});

export default authRouter;
