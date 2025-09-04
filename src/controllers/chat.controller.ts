import { generateStreamToken } from "../lib/stream.js";


export async function getStreamToken(req:any,res:any){
    try {
        const token = generateStreamToken(req.user.id);

        if(!token){
            return res.status(500).json({
                success:false,
                message:"Error generating stream token"
            })
        }

        res.status(200).json({
            success:true,
            token
        })
    } catch (error) {
        res.status(500).json({
            success:false,
            message:"Server Error while generating stream token"
        })
    }   
}