import { z } from 'zod';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
});

export default envSchema;
