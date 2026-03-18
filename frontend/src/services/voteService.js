import api from './api';

export const getCandidatesRequest = async () => {
  const { data } = await api.get('/api/candidates');
  return data;
};

export const castVoteRequest = async (candidateId) => {
  const { data } = await api.post('/api/vote', { candidateId });
  return data;
};

export const getTransactionRequest = async (hash) => {
  const { data } = await api.get(`/api/tx/${hash}`);
  return data;
};
