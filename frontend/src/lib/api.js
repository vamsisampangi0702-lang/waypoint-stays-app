const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error((data && data.error) || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),
  becomeHost: (token) => request('/auth/become-host', { method: 'POST', token }),

  searchListings: (params) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/listings${qs ? `?${qs}` : ''}`);
  },
  propertyTypes: () => request('/listings/property-types'),
  getListing: (id) => request(`/listings/${id}`),
  createListing: (payload, token) => request('/listings', { method: 'POST', body: payload, token }),
  updateListing: (id, payload, token) => request(`/listings/${id}`, { method: 'PUT', body: payload, token }),
  deleteListing: (id, token) => request(`/listings/${id}`, { method: 'DELETE', token }),

  createBooking: (payload, token) => request('/bookings', { method: 'POST', body: payload, token }),
  myTrips: (token) => request('/bookings/mine', { token }),
  cancelBooking: (id, token) => request(`/bookings/${id}/cancel`, { method: 'PATCH', token }),
  reviewBooking: (id, payload, token) => request(`/bookings/${id}/review`, { method: 'POST', body: payload, token }),

  hostListings: (token) => request('/host/listings', { token }),
  hostBookings: (token) => request('/host/bookings', { token }),
  hostStats: (token) => request('/host/stats', { token }),
};
