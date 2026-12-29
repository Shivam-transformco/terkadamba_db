import api from './axios';
import type { ApiResponse } from '@/types/api';

export interface OverviewData {
  total: number;
  active: number;
  inactive: number;
  ecsDonors: number;
  totalDonationAmount: number;
  married: number;
}

export interface DonationData {
  byFrequency: Array<{ frequency: string; count: number; totalAmount: number }>;
  donorVsNonDonor: Array<{ label: string; count: number }>;
  topDonors: Array<{ firstName: string; lastName: string; ecsAmount: number; donationFrequency: string }>;
}

export interface ChantingData {
  distribution: Array<{ range: string; count: number }>;
}

export interface LocationData {
  byCity: Array<{ city: string; count: number }>;
  byState: Array<{ state: string; count: number }>;
}

export interface OccupationData {
  distribution: Array<{ type: string; count: number }>;
}

export interface ConnectionData {
  distribution: Array<{ source: string; count: number }>;
}

export interface ConnectedSinceData {
  distribution: Array<{ year: number; count: number }>;
}

export const getOverviewApi = async () => {
  const { data } = await api.get<ApiResponse<OverviewData>>('/analytics/overview');
  return data;
};

export const getDonationsApi = async () => {
  const { data } = await api.get<ApiResponse<DonationData>>('/analytics/donations');
  return data;
};

export const getChantingApi = async () => {
  const { data } = await api.get<ApiResponse<ChantingData>>('/analytics/chanting');
  return data;
};

export const getLocationApi = async () => {
  const { data } = await api.get<ApiResponse<LocationData>>('/analytics/location');
  return data;
};

export const getOccupationApi = async () => {
  const { data } = await api.get<ApiResponse<OccupationData>>('/analytics/occupation');
  return data;
};

export const getConnectionApi = async () => {
  const { data } = await api.get<ApiResponse<ConnectionData>>('/analytics/connection');
  return data;
};

export const getConnectedSinceApi = async () => {
  const { data } = await api.get<ApiResponse<ConnectedSinceData>>('/analytics/connected-since');
  return data;
};
