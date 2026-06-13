import express from 'express';
import cookieParser from 'cookie-parser';
// import all the routers here
import authRouter from './routes/auth.route.js';
import interviewRouter from "./routes/interview.route.js"
import subscriptionRouter from "./routes/subscription.route.js"
import mockInterviewRouter from "./routes/mockInterview.route.js"
import personalizationRouter from "./routes/personalization.route.js"
import practiceRouter from "./routes/practice.route.js"
import cors from "cors"
import { ApiError } from './utils/ApiError.js';
import { rateLimit } from './middlewares/rateLimit.middleware.js';
const app = express();

app.set("trust proxy", 1);

const allowedOrigins = (process.env.CLIENT_URLS || "http://localhost:5173")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cookieParser());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new ApiError(403, "CORS origin not allowed"));
  },
  credentials: true,
}))

// Rate limiting
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: "Too many auth attempts. Please try again in 15 minutes." }));
app.use("/api/interview", rateLimit({ windowMs: 60 * 1000, max: 10, message: "Too many requests. Please wait a moment." }));
app.use("/api/mock-interview", rateLimit({ windowMs: 60 * 1000, max: 15, message: "Too many mock interview requests. Please wait a moment." }));
app.use("/api/personalize", rateLimit({ windowMs: 60 * 1000, max: 10, message: "Too many requests. Please wait a moment." }));
app.use("/api/subscription", rateLimit({ windowMs: 60 * 1000, max: 20, message: "Too many requests. Please wait a moment." }));
app.use("/api/practice", rateLimit({ windowMs: 60 * 1000, max: 10, message: "Too many requests. Please wait a moment." }));


app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "The Server is healthy",
  });
});


// using all the routers here
app.use('/api/auth',authRouter);
app.use('/api/interview',interviewRouter)
app.use('/api/subscription',subscriptionRouter)
app.use('/api/mock-interview',mockInterviewRouter)
app.use('/api/personalize',personalizationRouter)
app.use('/api/practice',practiceRouter)

/* GLOBAL ERROR HANDLER — MUST BE LAST */
app.use((err, req, res, next) => {
  // Check if it's an ApiError instance
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: err.success,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors || [],
      data: err.data
    });
  }

  // Handle other errors
  const statusCode = err.statusCode || 500;
  const message = err.message || "Something went wrong";

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: [],
    data: null
  });
});

export default app; 
