import axios from 'axios';

export const serverWakeupEvent = 'civicconnect:server-waking-up';

const baseURL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
).replace(/\/$/, '');

export const api = axios.create({
  baseURL,
  timeout: 60000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

const retryableStatuses = new Set([502, 503, 504]);
const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const config = error.config;
    const retryCount = config?.__coldStartRetryCount ?? 0;
    const isGet = config?.method?.toLowerCase() === 'get';
    const isRetryable = !error.response || retryableStatuses.has(error.response.status);

    if (isGet && isRetryable && retryCount === 0) {
      config.__coldStartRetryCount = 1;
      window.dispatchEvent(new Event(serverWakeupEvent));
      await wait(1500);
      return api(config);
    }

    return Promise.reject({
      statusCode: error.response?.status ?? 0,
      message:
        error.response?.data?.message ?? 'Unable to connect to CivicConnect. Please try again.',
      errors: error.response?.data?.errors ?? [],
    });
  },
);

export const apiUrl = (path = '') => `${baseURL}/${path.replace(/^\//, '')}`;
