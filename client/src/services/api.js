import axios from 'axios';
import { getStoredToken } from '../utils/authStorage';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const isApiConfigured = Boolean(API_BASE_URL);

let unauthorizedHandler = null;

/**
 * Allows AuthContext to react to 401 responses on protected endpoints
 * (e.g., clear expired/invalid tokens and redirect to /login).
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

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

function isAuthCredentialEndpoint(url = '') {
  return url.includes('/auth/login') || url.includes('/auth/register');
}

/**
 * Shared Axios instance configured from VITE_API_URL.
 *
 * Bearer token storage trade-off (hackathon MVP):
 * Tokens are persisted in localStorage via utils/authStorage.js and sent in
 * the Authorization header. For production deployments, HttpOnly Secure
 * cookies are preferable to reduce XSS token-theft exposure.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(normalizeApiError(error))
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    const requestUrl = error?.config?.url || '';

    if (
      normalized.status === 401 &&
      !isAuthCredentialEndpoint(requestUrl) &&
      unauthorizedHandler
    ) {
      unauthorizedHandler(normalized);
    }

    return Promise.reject(normalized);
  }
);

export default api;
