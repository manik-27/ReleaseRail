// Environment validation
import envSchema from './env.js';

const env = envSchema.safeParse(process.env);

if (!env.success) {
  console.error('Invalid environment variables:', env.error.flatten().fieldErrors);
  process.exit(1);
}

export default env.data;