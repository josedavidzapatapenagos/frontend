import React, { useState, useCallback, useEffect} from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import {
  CurrencyDollarIcon,
  FireIcon,
  TruckIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  ArrowRightOnRectangleIcon,
  MapPinIcon,
  AcademicCapIcon,
  SparklesIcon,
  UserIcon,
} from "@heroicons/react/24/solid";
import { Transition } from "@headlessui/react";

// --- CONFIGURACIÓN DE API ---
const API_BASE_URL = "http://localhost:8080/api";
const CAR_SEARCH_ENDPOINT = "/v1/cars/get-all";
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// --- DEFINICIONES DE TIPOS ---
interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: string;
  category: string;
  description: string;
  imageUrl: string;
  transmissionType?: string;
  doors?: number;
}

interface CarCriteria {
  minPrice?: number;
  maxPrice?: number;
  category?: string;
  fuelType?: string;
  brandId?: string;
  model?: string;
  isActive?: boolean;
  doors?: number;
  transmissionType?: string;
}

interface PageableResponse<T> {
  data?: {
    content: T[];
    pageNumber: number;
    pageSize: number;
    totalElements: number;
    totalPages: number;
  };
  message?: string;
  status?: string;
}

// --- FUNCIÓN DE BÚSQUEDA ---
const searchCars = async (
  criteria: CarCriteria,
  pageNumber = 0,
  pageSize = 10
): Promise<Car[]> => {
  // Filtrar los campos vacíos
  const params: Record<string, any> = {};
  Object.entries(criteria).forEach(([key, value]) => {
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      !(typeof value === "number" && isNaN(value))
    ) {
      params[key] = value;
    }
  });

  // Agregar paginación
  params.pageNumber = pageNumber;
  params.pageSize = pageSize;

  console.log("🚀 Enviando parámetros GET:", params);

  try {
    const response = await api.get<PageableResponse<Car>>(CAR_SEARCH_ENDPOINT, {
      params,
    });

    console.log("✅ Respuesta API:", response.data);
    return response.data?.data?.content ?? [];
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error("❌ Error Axios:", error.message);
      console.error("❌ Detalle:", error.response?.data);
    } else {
      console.error("❌ Error desconocido:", error);
    }
    return [];
  }
};

// --- LOGOUT SIMULADO ---
const logoutUser = async (): Promise<void> => {
  console.log("Logout simulado...");
  return new Promise((resolve) => setTimeout(resolve, 100));
};

// --- ICONO DE CARACTERÍSTICA ---
const FeatureIcon: React.FC<{ Icon: React.ElementType; label: string }> = ({
  Icon,
  label,
}) => (
  <div className="flex flex-col items-center text-center w-1/4">
    <Icon className="h-5 w-5 text-blue-400 mb-1" />
    <span className="text-xs text-gray-400 truncate w-full">{label}</span>
  </div>
);

// --- TARJETA DE AUTO ---
const CarCard: React.FC<Car> = ({
  make,
  model,
  price,
  mileage,
  fuelType,
  imageUrl,
  category,
  transmissionType,
  doors,
}) => {
  const pricePerDay = (price / 30).toFixed(0);
  const formattedCategory = category
    ? category.charAt(0).toUpperCase() + category.slice(1).toLowerCase()
    : "Sedán";

  return (
    <div className="bg-gray-700 rounded-xl p-4 shadow-xl hover:shadow-blue-500/50 transition">
      <div className="h-40 flex items-center justify-center mb-4">
        <img
          src={imageUrl}
          alt={`${make} ${model}`}
          className="w-full h-full object-contain"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = `https://placehold.co/400x200/374151/white?text=${make}+${model}`;
          }}
        />
      </div>
      <div>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xl font-bold text-blue-300 truncate">{make}</h3>
          <p className="text-lg font-extrabold text-green-400">${pricePerDay}</p>
        </div>
        <p className="text-gray-400 text-sm mb-4 border-b border-gray-600 pb-2">
          {formattedCategory} | {model}
        </p>
        <div className="flex justify-around text-sm text-gray-300 mb-4">
          <FeatureIcon Icon={AcademicCapIcon} label={transmissionType || "Manual"} />
          <FeatureIcon Icon={SparklesIcon} label={fuelType || "Gasolina"} />
          <FeatureIcon Icon={MapPinIcon} label={`${mileage} km`} />
          <FeatureIcon Icon={UserIcon} label={`${doors || 4} Puertas`} />
        </div>
        <button
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition"
          onClick={() => console.log(`Ver detalles de ${make} ${model}`)}
        >
          Ver Detalles
        </button>
      </div>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL ---
interface CarSearchProps {
  onLogoutSuccess: () => void;
}

const CarSearch: React.FC<CarSearchProps> = ({ onLogoutSuccess }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [criteria, setCriteria] = useState<CarCriteria>({
    category: "",
    fuelType: "",
    brandId: "",
    model: "",
    isActive: true,
    minPrice: undefined,
    maxPrice: undefined,
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    let val: string | number | boolean | undefined = value;
    if (["minPrice", "maxPrice"].includes(name)) {
      val = value ? Number(value) : undefined;
    }
    setCriteria((prev) => ({ ...prev, [name]: val }));
  };

  const handleSearch = useCallback(async () => {
    setLoading(true);
    try {
      const data = await searchCars(criteria);
      setCars(data);
    } finally {
      setLoading(false);
    }
  }, [criteria]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const handleLogout = async () => {
    await logoutUser();
    onLogoutSuccess();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 text-white p-6">
      <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-3">
        <h1 className="text-2xl font-bold text-blue-400">Catálogo J2P</h1>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
        >
          <ArrowRightOnRectangleIcon className="h-5 w-5" /> Cerrar Sesión
        </button>
      </div>

      <div className="flex justify-end mb-4">
        <button
          onClick={() => setShowFilters((p) => !p)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
        >
          <ChevronDownIcon
            className={`h-5 w-5 transform transition-transform ${
              showFilters ? "rotate-180" : ""
            }`}
          />
          {showFilters ? "Ocultar filtros" : "Mostrar filtros"}
        </button>
      </div>

      <Transition
        show={showFilters}
        enter="transition-all duration-300 ease-in-out"
        enterFrom="opacity-0 -translate-y-4"
        enterTo="opacity-100 translate-y-0"
        leave="transition-all duration-300 ease-in-out"
        leaveFrom="opacity-100 translate-y-0"
        leaveTo="opacity-0 -translate-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6 bg-gray-800 p-4 rounded-xl border border-gray-700">
          <StyledInput
            Icon={CurrencyDollarIcon}
            name="minPrice"
            type="number"
            value={criteria.minPrice ?? ""}
            onChange={handleChange}
            placeholder="Precio mínimo"
          />
          <StyledInput
            Icon={CurrencyDollarIcon}
            name="maxPrice"
            type="number"
            value={criteria.maxPrice ?? ""}
            onChange={handleChange}
            placeholder="Precio máximo"
          />
          <StyledSelect
            Icon={TruckIcon}
            name="category"
            value={criteria.category ?? ""}
            onChange={handleChange}
            options={["SEDAN", "SUV", "TRUCK", "CONVERTIBLE"]}
          />
          <StyledSelect
            Icon={FireIcon}
            name="fuelType"
            value={criteria.fuelType ?? ""}
            onChange={handleChange}
            options={["GASOLINA", "DIESEL", "ELECTRICO", "HIBRIDO"]}
          />
        </div>
      </Transition>

      <div className="flex justify-center mb-6">
        <button
          onClick={handleSearch}
          disabled={loading}
          className={`flex items-center gap-2 px-8 py-2 rounded-lg ${
            loading ? "bg-gray-500" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          <MagnifyingGlassIcon className="h-6 w-6" />
          {loading ? "Buscando..." : "Buscar Vehículos"}
        </button>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 shadow-inner border border-gray-700">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Cargando...</div>
        ) : cars.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cars.map((car) => (
              <CarCard key={car.id} {...car} />
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 py-12">
            😔 No se encontraron vehículos.
          </div>
        )}
      </div>
    </div>
  );
};

// --- COMPONENTES REUTILIZABLES ---
const StyledInput = ({
  Icon,
  ...props
}: {
  Icon?: React.ElementType;
  [key: string]: any;
}) => (
  <div className="relative flex items-center">
    {Icon && <Icon className="absolute left-3 h-5 w-5 text-gray-400" />}
    <input
      {...props}
      className="pl-10 pr-3 py-2 w-full rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500"
    />
  </div>
);

const StyledSelect = ({
  Icon,
  options,
  ...props
}: {
  Icon?: React.ElementType;
  options: string[];
  [key: string]: any;
}) => (
  <div className="relative flex items-center">
    {Icon && <Icon className="absolute left-3 h-5 w-5 text-gray-400" />}
    <select
      {...props}
      className="pl-10 pr-3 py-2 w-full rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500"
    >
      <option value="">-- Selecciona --</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
    <ChevronDownIcon className="absolute right-3 h-4 w-4 text-gray-400" />
  </div>
);

export default CarSearch;
