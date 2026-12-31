import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export const isApiConfigured = Boolean(API_BASE_URL);

/**
 * Normalized API error returned by all failed Axios requests.
 */
export class ApiError extends Error {
  constructor({
    message,
    status = null,
    code = null,
    details = null,
    isNetworkError = false,
    isTimeout = false,
    raw = null,
  }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.isNetworkError = isNetworkError;
    this.isTimeout = isTimeout;
    this.raw = raw;
  }
}

const DEFAULT_STATUS_MESSAGES = {
  400: 'Invalid request. Please check the submitted details.',
  401: 'Authentication required. Please sign in to continue.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested resource was not found.',
  409: 'This request conflicts with existing data.',
  422: 'Validation failed. Please review the form fields.',
  500: 'Server error. Please try again later.',
  502: 'Bad gateway. The server is temporarily unavailable.',
  503: 'Service unavailable. Please try again shortly.',
};

/**
 * Converts any Axios/network failure into a consistent ApiError instance.
 */
export function normalizeApiError(error) {
  if (error instanceof ApiError) {
    return error;
  }

  if (error?.code === 'ECONNABORTED') {
    return new ApiError({
      message: 'Request timed out. Please check your connection and try again.',
      code: 'TIMEOUT',
      isTimeout: true,
      raw: error,
    });
  }

  if (error?.response) {
    const { status, data } = error.response;
    const serverMessage =
      (typeof data?.message === 'string' && data.message) ||
      (typeof data?.error === 'string' && data.error) ||
      null;

    return new ApiError({
      message:
        serverMessage ||
        DEFAULT_STATUS_MESSAGES[status] ||
        `Request failed with status ${status}.`,
      status,
      code: data?.code || `HTTP_${status}`,
      details: data?.errors || data?.details || null,
      raw: error,
    });
  }

  if (error?.request) {
    return new ApiError({
      message: 'Unable to reach the server. Please verify the API is running.',
      code: 'NETWORK_ERROR',
      isNetworkError: true,
      raw: error,
    });
  }

  return new ApiError({
    message: error?.message || 'An unexpected error occurred while preparing the request.',
    code: 'UNKNOWN_ERROR',
    raw: error,
  });
}

/**
 * Shared Axios instance configured from VITE_API_URL.
 * Authentication token handling is intentionally deferred until backend auth is ready.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error))
);

export default api;
