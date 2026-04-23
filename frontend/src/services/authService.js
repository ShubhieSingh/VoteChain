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

export const updateProfileRequest = async (payload) => {
  const formData = new FormData();

  if (payload.name !== undefined) {
    formData.append('name', payload.name);
  }

  if (payload.photo) {
    formData.append('photo', payload.photo);
  }

  const { data } = await api.patch('/api/user/profile', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
};
