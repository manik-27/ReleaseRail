import morgan from 'morgan';

// Use dev mode logger in development, combined in production
const logger = morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev');
export default logger;