import express from 'express';
import authRouter from './src/routes/auth.routes.js';
import itemRouter from "./src/routes/item.routes.js"
import graphRouter from "../backend/src/routes/graph.routes.js"
import seachRouter from "../backend/src/routes/search.routes.js"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import cookieParser from 'cookie-parser'
import errorMiddleware from './src/middlewares/error.middleware.js';
import dotenv from "dotenv";
dotenv.config();
const app = express()

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use(cookieParser())
app.use(helmet())
app.use(morgan("dev"))
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}))



// Checkup Routes
app.get('/', (req, res) => {
  res.send('Server is running!');
});

app.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});


// Main Routes
app.use("/api/auth", authRouter)
// Item Routes
app.use("/api/item",itemRouter)
// seachRouter
app.use("/api/search",seachRouter)
// graphRouter
app.use("/api/graph",graphRouter)





// Errors Middelwares
app.use(errorMiddleware.notFound);
app.use(errorMiddleware.errorHandler);


export default app;
