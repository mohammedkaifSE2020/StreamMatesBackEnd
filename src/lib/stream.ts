import { StreamChat } from "stream-chat";   
import "dotenv/config";

const apiKey = process.env.STREAM_API_KEY || "";
const apiSecret = process.env.STREAM_SECRET_KEY || "";

if(!apiKey || !apiSecret) {
    throw new Error("Stream API key and secret must be set in environment variables");
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser = async (userData:any) => {
    try {
        const { id } = userData;
        if (!id) {
            throw new Error("User ID is required to upsert a Stream user");
        }

        const response = await streamClient.upsertUser({
            id,
            ...userData,
        });

        return response;
    } catch (error) {
        console.error("Error upserting Stream user:", error);
        throw error;
    }
}

export const generateStreamToken = (userId: string) => {
    try {
        if (!userId) {
            throw new Error("User ID is required to generate a Stream token");
        }
        const token = streamClient.createToken(userId);
        return token;
    } catch (error) {
        console.error("Error generating Stream token:", error);
        throw error;
    }
};

