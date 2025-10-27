import dotenv from 'dotenv';
dotenv.config();  // Load environment variables from .env file
import express from 'express';
import cors from "cors";
import cookieParser from "cookie-parser";


const app = express();

const corsOptions = {
  origin: process.env.ORIGIN_NAME || "http://localhost:5173", // Your frontend URL
  credentials: true, // Allow credentials
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
import userRouter from "./Routes/User.routes.js";
import adminRouter from "./Routes/Admin.routes.js";
import InstructorRouter from "./Routes/Instructor.routes.js"

// Declare routes
app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use("/instructor", InstructorRouter);
app.get("/", (req, res) => {
  res.send("OK");
});



export { app };

