import { toNumber } from '~/utilities/config';

export const APP_ENVIRONMENT = process.env.APP_ENVIRONMENT || process.env.NODE_ENV || 'development';
export const APP_HOST = process.env.APP_HOST || '0.0.0.0';
export const APP_LOG_LEVEL = process.env.APP_LOG_LEVEL || (APP_ENVIRONMENT === 'development' ? 'debug' : 'info');
export const APP_NAME = 'fastpi';
export const APP_PORT = toNumber(process.env.APP_PORT, 42000);
export const APP_SHUTDOWN_TIMEOUT = toNumber(process.env.APP_SHUTDOWN_TIMEOUT, 15000);
