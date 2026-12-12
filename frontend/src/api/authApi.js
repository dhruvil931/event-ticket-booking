import apiClient from './client.js';

// Sends login credentials and returns { token, user }.
export async function loginRequest(credentials) {
  const { data } = await apiClient.post('/auth/login', credentials);
  return data;
}

// Registers a new user account and returns { user }.
export async function registerRequest(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  return data;
}
