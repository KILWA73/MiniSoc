/// <reference types="vite/client" />
import axios from 'axios'
import { isAccessTokenExpired } from '../lib/jwt'
import { getApiBaseUrl } from '../lib/runtime'
import { clearAuthSession } from './authState'
import { useAuthStore } from '../store/useAuthStore'

export const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 10000,
})

// Request interceptor for API calls
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token && isAccessTokenExpired(token)) {
      clearAuthSession({ redirect: true })
      return Promise.reject(new axios.Cancel('MiniSOC session expired'))
    }
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for API calls
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    // Intercept 401 Unauthorized errors and force logout
    if (error.response?.status === 401) {
      clearAuthSession({ redirect: true })
    }
    return Promise.reject(error)
  }
)
