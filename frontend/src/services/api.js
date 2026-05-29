import awsConfig from '../config'
import { getIdToken } from './auth'

const API_BASE = awsConfig.apiGateway.endpoint

async function apiRequest(method, body = null) {
  try {
    const token = await getIdToken()

    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
      },
    }

    if (body) {
      options.body = JSON.stringify(body)
    }

    console.log('API Request:', { method, url: `${API_BASE}/tasks`, body })

    const response = await fetch(`${API_BASE}/tasks`, options)

    console.log('API Response:', { status: response.status, statusText: response.statusText })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: `HTTP ${response.status}: ${response.statusText}` }))
      throw new Error(error.message || `Request failed with status ${response.status}`)
    }

    const data = await response.json()
    console.log('API Data:', data)
    return data
  } catch (err) {
    console.error('API Error:', err)
    throw err
  }
}

export function getTasks() {
  return apiRequest('GET')
}

export function createTask(taskData) {
  // Handle both old string format and new object format for compatibility
  const body = typeof taskData === 'string' 
    ? { description: taskData }
    : taskData
  return apiRequest('POST', body)
}

export function updateTask(taskId, updates) {
  return apiRequest('PUT', { taskId, ...updates })
}

export function deleteTask(taskId) {
  return apiRequest('DELETE', { taskId })
}
