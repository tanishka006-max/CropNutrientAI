import { getRedis } from "../config/redis";

export class RedisService {
  private readonly redis = getRedis();

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.redis.setex(key, ttlSeconds, value);
    } else {
      await this.redis.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async incr(key: string): Promise<number> {
    return this.redis.incr(key);
  }

  async expire(key: string, seconds: number): Promise<void> {
    await this.redis.expire(key, seconds);
  }

  async blacklistToken(token: string, ttlSeconds: number): Promise<void> {
    await this.set(`token:blacklist:${token}`, "1", ttlSeconds);
  }

  async storeOtp(email: string, otp: string, ttlSeconds: number): Promise<void> {
    await this.set(`otp:${email}`, otp, ttlSeconds);
  }

  async verifyOtp(email: string, otp: string): Promise<boolean> {
    const stored = await this.get(`otp:${email}`);
    return stored === otp;
  }

  async cacheAnalysis(analysisId: string, data: string, ttlSeconds = 300): Promise<void> {
    await this.set(`analysis:cache:${analysisId}`, data, ttlSeconds);
  }

  async getCachedAnalysis(analysisId: string): Promise<string | null> {
    return this.get(`analysis:cache:${analysisId}`);
  }
}

export const redisService = new RedisService();
