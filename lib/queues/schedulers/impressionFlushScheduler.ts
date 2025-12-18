import { impressionFlushQueue } from "../impressionFlushQueue";

/**
 * Register repeatable job ONCE
 * This should only run in a single process (startup or deploy)
 */
export async function registerImpressionFlushScheduler() {
  await impressionFlushQueue.add(
    "flush",
    {},
    {
      repeat: {
        every: 5 * 60 * 1000, // every 5 minutes
      },
      removeOnComplete: true,
      removeOnFail: true,
    }
  );
}
