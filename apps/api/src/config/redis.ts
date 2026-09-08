// import { Redis } from "ioredis";

// const redis = new Redis(process.env.REDIS_URL!, {
//   maxRetriesPerRequest: null,
// });

// export default redis;


import "dotenv/config";
import { Redis } from "ioredis";

const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});

redis.on("connect", () => {
  console.log("Redis connected");
});

redis.on("error", (error) => {
  console.error("Redis connection error:", error);
});

export default redis;