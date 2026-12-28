import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface PublicRegistrationData {
  firstName: string;
  lastName: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  isMarried?: boolean;
  anniversary?: string;
  connectedSince?: string;
}

export const publicRegisterApi = async (data: PublicRegistrationData) => {
  const { data: response } = await axios.post(`${API_URL}/public/register`, data);
  return response;
};
