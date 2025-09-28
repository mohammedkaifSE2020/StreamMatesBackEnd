import express from "express";
import cors from "cors"
import "dotenv/config"
import cookieParser from "cookie-parser";
import { connectDB } from "./lib/db.js";
import userRouter from "./routes/user.route.js";
import authRouter from "./routes/auth.route.js";
import chatRouter from "./routes/chat.route.js";
import postRouter from "./routes/post.route.js";

const app = express();
const PORT = process.env.PORT || 3000;
const frontendURL = process.env.NODE_ENV === "production" ? process.env.FRONTEND_URL : "http://localhost:5173"
//const frontendURL = "http://localhost:5173"

app.use(cors(
    {
        origin: frontendURL,
        credentials: true, // allow frontend to send cookies
    }
))
app.use(express.json())
app.use(cookieParser())

app.use('/api/user',userRouter);
app.use('/api/chat',chatRouter);
app.use('/api/auth',authRouter);
app.use('/api/post',postRouter);

app.get('/',(req:any,res:any)=>{
    res.json({
        message:"All is well"
    })
})

const port = PORT || 3000;

app.listen(port,() => {
    console.log(`Server is running at port http://localhost:3000`)
    connectDB(process.env.MONGODB_URI || "");
})