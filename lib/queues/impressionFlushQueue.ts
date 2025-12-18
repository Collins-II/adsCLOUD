import { Queue } from "bullmq";
import Redis from "ioredis";

export const redisConnection = new Redis(process.env.REDIS_URL!);

export const impressionFlushQueue = new Queue("impression-flush", {
  connection: redisConnection,
});
