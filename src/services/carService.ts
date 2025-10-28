// src/services/carService.ts
import api from "./api";
import type { AxiosResponse } from "axios";

export interface Car {
  id: string;
  brand: string;
  model: string;
  category: string;
  price: number;
  fuelType: string;
  transmissionType: string;
  seats: number;
  doors: number;
  isActive: boolean;

  // Opcionales para visualización
  files?: { url: { value: string } }[];
  pricePerDay?: { amount: number };
  extraInformation?: {
    fuelType?: string;
    transmissionType?: string;
    doors?: { value: number };
  };
}

export interface CarResponse {
  data: {
    content: Car[];
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
    empty: boolean;
  };
  message: string;
  at: string;
  status: string;
}

export interface CriteriaRequest {
  brandId?: string;
  category?: string;
  model?: string;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  seats?: number;
  fuelType?: string;
  doors?: number;
  transmissionType?: string;
}

export interface PageableRequest {
  pageNumber: number;
  pageSize: number;
}

export const getAllCars = async (
  criteriaRequest: CriteriaRequest,
  pageableRequest: PageableRequest
): Promise<CarResponse> => {
  try {
    const body = { criteriaRequest, pageableRequest };
    const res: AxiosResponse<CarResponse> = await api.post(
      "/v1/cars/get-all",
      body,
      { withCredentials: true } // ✅ Envía cookies si usas autenticación
    );
    return res.data;
  } catch (error: any) {
    console.error("❌ Error al obtener carros:", error.response?.data || error);
    throw error;
  }
};
