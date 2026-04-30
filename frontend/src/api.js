const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const getHeaders = (token) => ({
  'Content-Type': 'application/json',
  ...(token && { Authorization: `Bearer ${token}` }),
});

// Auth
export const registerUser = (data) =>
  fetch(`${BASE_URL}/auth/register`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then((r) => r.json());

export const loginUser = (data) =>
  fetch(`${BASE_URL}/auth/login`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(data) }).then((r) => r.json());

// Subscriptions
export const getSubscriptions = (token) =>
  fetch(`${BASE_URL}/subscriptions`, { headers: getHeaders(token) }).then((r) => r.json());

export const createSubscription = (data, token) =>
  fetch(`${BASE_URL}/subscriptions`, { method: 'POST', headers: getHeaders(token), body: JSON.stringify(data) }).then((r) => r.json());

export const updateSubscription = (id, data, token) =>
  fetch(`${BASE_URL}/subscriptions/${id}`, { method: 'PUT', headers: getHeaders(token), body: JSON.stringify(data) }).then((r) => r.json());

export const deleteSubscription = (id, token) =>
  fetch(`${BASE_URL}/subscriptions/${id}`, { method: 'DELETE', headers: getHeaders(token) }).then((r) => r.json());

// Alert System (Core FinTech Logic)
export const getAlerts = (token) =>
  fetch(`${BASE_URL}/subscriptions/alerts`, { headers: getHeaders(token) }).then((r) => r.json());
