// assetService.ts - Varlık (Asset) servisi

import apiClient from "./api";

export interface Asset {
  id: string;
  symbol: string;
  quantity: number;
  currentPrice: number;
  totalValue: number;
}

export const assetService = {
  getAllAssets: async (): Promise<Asset[]> => {
    const response = await apiClient.get<Asset[]>("/assets");
    return response.data;
  },

  getAssetById: async (id: string): Promise<Asset> => {
    const response = await apiClient.get<Asset>(`/assets/${id}`);
    return response.data;
  },

  createAsset: async (assetData: Partial<Asset>): Promise<Asset> => {
    const response = await apiClient.post<Asset>("/assets", assetData);
    return response.data;
  },

  updateAsset: async (id: string, assetData: Partial<Asset>): Promise<Asset> => {
    const response = await apiClient.put<Asset>(`/assets/${id}`, assetData);
    return response.data;
  },

  deleteAsset: async (id: string): Promise<void> => {
    await apiClient.delete(`/assets/${id}`);
  },
};
