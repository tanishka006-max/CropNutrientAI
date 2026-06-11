process.env.NODE_ENV = "test";
process.env.PORT = "4000";
process.env.API_PREFIX = "/api/v1";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
process.env.REDIS_URL = "redis://localhost:6379";
process.env.JWT_ACCESS_SECRET = "test-access-secret-minimum-32-characters";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-minimum-32-characters";
process.env.JWT_ACCESS_EXPIRES_IN = "15m";
process.env.JWT_REFRESH_EXPIRES_IN = "7d";
process.env.AWS_S3_BUCKET = "test-bucket";
process.env.AI_SERVICE_URL = "http://localhost:8000";

import { resetEnvCache } from "../src/config/app-config";
resetEnvCache();
