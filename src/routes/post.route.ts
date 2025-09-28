import express from "express"
import { protectRoute } from "../middlewares/auth.middleware.js";
import { createPost } from "../controllers/post.controller.js";

const postRouter = express.Router();

postRouter.use(protectRoute);

postRouter.post("/createPost", createPost);

export default postRouter;