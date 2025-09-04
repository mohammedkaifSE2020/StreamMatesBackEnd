import FriendRequest from "../models/FriendRequest.mode.js";
import User from "../models/User.model.js";

export const getRecommendedUsers = async (req: any, res: any) => {
    try {
        const userId = req.user.id;
        const user = req.user;

        const recommendedFriiends = await User.find({
            $and: [
                { _id: { $ne: userId } },
                { _id: { $nin: user.friends } },
                { isOnboarded: true }
            ]
        })

        res.status(200).json({
            success: true,
            data: recommendedFriiends
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error Fetching Recommended friends for the User"
        })
    }

}

export const getMyFriends = async (req: any, res: any) => {
    try {
        const userId = req.user.id;
        const user = req.user;

        const myFriends = await User.find({
            _id: { $in: user.friends }
        })

        res.status(200).json({
            success: true,
            data: myFriends
        })


    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error Fetching Users Friends"
        })
    }
}

export async function sendFriendRequest(req: any, res: any) {
    try {
        const userId = req.user.id;;
        const { id: recepientId } = req.params;

        if (userId === recepientId) {
            return res.status(400).json({
                success: false,
                message: "You cannot send friend request to yourself"
            })
        }

        const recepient = await User.findById(recepientId);

        if (!recepient) {
            return res.status(404).json({
                success: false,
                message: "Recepient User not found"
            })
        }

        const alreadyFriends = recepient.friends.includes(userId);

        if (alreadyFriends) {
            return res.status(400).json({
                success: false,
                message: "You are already friends with this user"
            })
        }

        const existingRequest = await FriendRequest.findOne({
            $or: [
                { sender: userId, recepient: recepientId },
                { sender: recepientId, recepient: userId }
            ]
        })

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: "A friend request already exists between you and this user"
            })
        }

        const newFriendRequest = await FriendRequest.create({
            sender: userId,
            recepient: recepientId
        })

        res.status(200).json({
            success: true,
            data: newFriendRequest
        })


    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error Sending Friend Request"
        })
    }
}

export async function acceptFriendRequest(req: any, res: any) {
    try {
        const { id: requestId } = req.params;

        const frendRequest = await FriendRequest.findById(requestId);

        if (!frendRequest) {
            return res.status(404).json({
                success: false,
                message: "Friend Request not found"
            })
        }

        if (frendRequest.recepient.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to accept this friend request"
            })
        }

        frendRequest.status = 'accepted';
        await frendRequest.save();

        await User.findByIdAndUpdate(frendRequest.sender, {
            $addToSet: { friends: frendRequest.recepient },
        });

        await User.findByIdAndUpdate(frendRequest.recepient, {
            $addToSet: { friends: frendRequest.sender },
        });

        res.status(200).json({
            success: true,
            message : "Friend Request accepted",
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error Accepting Friend Request"
        })
    }
}

export async function rejectFriendRequest(req: any, res: any) {
    try {
        const { id: requestId } = req.params;

        const frendRequest = await FriendRequest.findById(requestId);

        if (!frendRequest) {
            return res.status(404).json({
                success: false,
                message: "Friend Request not found"
            })
        }

        if (frendRequest.recepient.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to reject this friend request"
            })
        }

        frendRequest.status = 'rejected';
        await frendRequest.save();

        res.status(200).json({
            success: true,
            message: "Friend Request rejected",
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error Rejecting Friend Request"
        })
    }
}

export async function getPendingFriendRequests(req:any, res:any){
    try {
        const friendrequests = await FriendRequest.find({
            recepient : req.user.id,
            status : 'pending'
        }).populate('sender', 'fullName profilePic bio learningLanguage nativeLanguage location');

        if(!friendrequests){
            return res.status(404).json({
                success : false,
                message : "No Friend Requests Found"
            })
        }
        res.status(200).json({
            success : true,
            data : friendrequests
        })
    } catch (error) {
        res.status(500).json({
            success : false,
            message : "Error Fetching Friend Requests"
        })
    }
}

export async function getAcceptedFriendRequest(req:any, res:any){
    try {
        const friendrequests = await FriendRequest.find({
            recepient : req.user.id,
            status : 'accepted'
        }).populate('sender', 'fullName profilePic bio learningLanguage nativeLanguage location');

        if(!friendrequests){
            return res.status(404).json({
                success : false,
                message : "No Accepted Friend Requests Found"
            })
        }
        res.status(200).json({
            success : true,
            data : friendrequests
        })
    } catch (error) {
        res.status(500).json({
            success : false,
            message : "Error Fetching Accepted Friend Requests"
        })
    }
}

export async function getSentFriendRequests(req:any, res:any){
    try {
        const friendrequests = await FriendRequest.find({
            sender : req.user.id,
            status : 'pending'
        }).populate('recepient', 'fullName profilePic bio learningLanguage nativeLanguage location');

        if(!friendrequests){
            return res.status(404).json({
                success : false,
                message : "No Sent Friend Requests Found"
            })
        }
        res.status(200).json({
            success : true,
            data : friendrequests
        })
    } catch (error) {
        res.status(500).json({
            success : false,
            message : "Error Fetching Sent Friend Requests"
        })
    }
}