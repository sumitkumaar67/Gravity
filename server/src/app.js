import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import authRoute from "./routes/authRoute.js";
import contentRoute from "./routes/contentRoute.js"
import adminRoute from "./routes/adminRoute.js";
import noticeAndLibraryRoute from "./routes/noticeAndLibraryRoute.js";
import rateLimit from "express-rate-limit";
import mentorRoute from "./routes/mentorRoute.js";
import studentRoute from "./routes/studentRoute.js";
import connectionRoute from "./routes/connectionRequestRoutes.js";
import recentRoute from "./routes/recentRoute.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
const app = express(); 
app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({
  origin:process.env.CLIENT_URL,
  credentials: true
}));
app.use(express.json());
app.use(morgan("dev"));

const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again after 15 minutes.",
  },
});

app.use("/api", globalRateLimiter);

app.get("/api/health",(req,res)=>{
    res.json({status:"ok"});
});
app.get("/",(req,res)=>{
    res.send("Hare Krishna, Hare Krishna, Krishna Krishna Hare Hare , Hare Rama Hare Rama , Rama Rama Hare Hare ");
});
app.use("/api",contentRoute);
app.use("/api",adminRoute);
app.use("/api/auth", authRoute);
app.use("/api", noticeAndLibraryRoute);
app.use("/api", mentorRoute);
app.use("/api",studentRoute);
app.use("/api",connectionRoute);
app.use("/api", recentRoute);


app.use(notFound);
app.use(errorHandler);
export default app;
