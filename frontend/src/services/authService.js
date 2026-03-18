import api from './api';

export const registerRequest = async (payload) => {
  const { data } = await api.post('/api/auth/register', payload);
  return data;
};

export const loginRequest = async (payload) => {
  const { data } = await api.post('/api/auth/login', payload);
  return data;
};

export const getProfileRequest = async () => {
  const { data } = await api.get('/api/user/profile');
  return data;
};
