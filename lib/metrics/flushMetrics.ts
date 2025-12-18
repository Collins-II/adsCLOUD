import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL!);

const METRIC_PREFIX = "metrics:flush";

export async function recordFlushSuccess(durationMs: number, keys: number) {
  await Promise.all([
    redis.incr(`${METRIC_PREFIX}:success`),
    redis.incrby(`${METRIC_PREFIX}:keys`, keys),
    redis.lpush(`${METRIC_PREFIX}:durations`, durationMs),
    redis.ltrim(`${METRIC_PREFIX}:durations`, 0, 100), // rolling window
    redis.set(`${METRIC_PREFIX}:last_success`, Date.now()),
  ]);
}

export async function recordFlushFailure(error: unknown) {
  await Promise.all([
    redis.incr(`${METRIC_PREFIX}:failure`),
    redis.set(`${METRIC_PREFIX}:last_failure`, Date.now()),
    redis.lpush(
      `${METRIC_PREFIX}:errors`,
      JSON.stringify({ at: Date.now(), error: String(error) })
    ),
    redis.ltrim(`${METRIC_PREFIX}:errors`, 0, 50),
  ]);
}
