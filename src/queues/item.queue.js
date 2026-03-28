import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.js";

const itemQueue = new Queue("item-processing", {
    connection: redisConnection,
    defaultJobOptions: {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: true,
        removeOnFail: false,
    },
});

export default itemQueue;