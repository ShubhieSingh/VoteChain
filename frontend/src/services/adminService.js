import api from './api';

export const getAdminOverviewRequest = async () => {
  const { data } = await api.get('/api/admin/overview');
  return data;
};

export const getAdminTransactionsRequest = async () => {
  const { data } = await api.get('/api/admin/transactions');
  return data;
};

export const getAdminUsersRequest = async () => {
  const { data } = await api.get('/api/admin/users');
  return data;
};

export const createAdminUserRequest = async (payload) => {
  const { data } = await api.post('/api/admin/users', payload);
  return data;
};

export const deleteAdminUserRequest = async (userId) => {
  const { data } = await api.delete(`/api/admin/users/${userId}`);
  return data;
};

export const updateAdminUserRoleRequest = async (userId, role) => {
  const { data } = await api.patch(`/api/admin/users/${userId}/role`, { role });
  return data;
};

export const updateAdminUserProfileRequest = async (userId, payload) => {
  const { data } = await api.patch(`/api/admin/users/${userId}`, payload);
  return data;
};
