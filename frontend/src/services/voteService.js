import api from './api';

export const getCandidatesRequest = async () => {
  const { data } = await api.get('/api/candidates');
  return data;
};

export const getElectionsRequest = async () => {
  const { data } = await api.get('/api/elections');
  return data;
};

export const createElectionRequest = async (payload) => {
  const { data } = await api.post('/api/elections', payload);
  return data;
};

export const updateElectionStatusRequest = async (electionId, isActive) => {
  const { data } = await api.patch(`/api/elections/${electionId}/status`, { isActive });
  return data;
};

export const createCandidateRequest = async (payload) => {
  const formData = new FormData();
  formData.append('name', payload.name);
  formData.append('party', payload.party);
  formData.append('electionId', payload.electionId);
  formData.append('slogan', payload.slogan || '');
  formData.append('manifesto', payload.manifesto || '');

  if (payload.photo) {
    formData.append('photo', payload.photo);
  }

  if (payload.partySymbol) {
    formData.append('partySymbol', payload.partySymbol);
  }

  const { data } = await api.post('/api/candidates', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

export const deleteCandidateRequest = async (candidateId) => {
  const { data } = await api.delete(`/api/candidates/${candidateId}`);
  return data;
};

export const updateCandidateStatusRequest = async (candidateId, isActive) => {
  const { data } = await api.patch(`/api/candidates/${candidateId}/status`, { isActive });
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

export const getMyTransactionsRequest = async () => {
  const { data } = await api.get('/api/my-transactions');
  return data;
};
