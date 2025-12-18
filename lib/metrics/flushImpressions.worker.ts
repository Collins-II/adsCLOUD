import { Worker } from "bullmq";
import Redis from "ioredis";
import { flushImpressions } from "@/lib/queues/workers/flushImpressions";
import {
  recordFlushSuccess,
  recordFlushFailure,
} from "@/lib/metrics/flushMetrics";

const connection = new Redis(process.env.REDIS_URL!);

export const impressionFlushWorker = new Worker(
  "impression-flush",
  async () => {
    const start = Date.now();

    try {
      const keysProcessed = await flushImpressions();
      const duration = Date.now() - start;

      await recordFlushSuccess(duration, keysProcessed);
    } catch (err) {
      await recordFlushFailure(err);
      throw err;
    }
  },
  { connection }
);
