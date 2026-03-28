import { Redis } from "ioredis";


export const redisConnection = new Redis({
  host: process.env.REDIS_HOST,
  port: Number(process.env.REDIS_PORT),
  password: process.env.REDIS_PASSWORD,
});

redisConnection.on("connect", () => console.log("Redis Connected to Server"));
redisConnection.on("error", (err) => console.error("Redis Error:", err.message));

