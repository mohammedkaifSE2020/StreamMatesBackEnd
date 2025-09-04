import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import {
    getMyFriends,
    getRecommendedUsers,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    getPendingFriendRequests,
    getAcceptedFriendRequest,
    getSentFriendRequests
} from "../controllers/user.controller.js";

const userRouter = express.Router();

userRouter.use(protectRoute);

userRouter.get('/', getRecommendedUsers)
userRouter.get('/friends', getMyFriends);
userRouter.post('/friend-request/:id', sendFriendRequest);
userRouter.put('/friend-request/:id/accept', acceptFriendRequest);
userRouter.put('/friend-request/:id/reject', rejectFriendRequest);
userRouter.get('/friend-requests/pending', getPendingFriendRequests);   
userRouter.get('/friend-requests/accepted', getAcceptedFriendRequest);
userRouter.get('/friend-requests/sent', getSentFriendRequests);

export default userRouter;