/// <reference types="vite/client" />
import axios from 'axios'
import { isAccessTokenExpired } from '../lib/jwt'
import { getApiBaseUrl, redirectToLoginRoute } from '../lib/runtime'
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
      useAuthStore.getState().logout()
      redirectToLoginRoute()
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
      useAuthStore.getState().logout()
      redirectToLoginRoute()
    }
    return Promise.reject(error)
  }
)
