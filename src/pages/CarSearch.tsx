import React, { useState, useCallback, useEffect } from "react";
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
}

// ** CORRECCIÓN: Interfaz extendida para incluir todos los campos que el backend espera (según Swagger) **
interface CarCriteria {
    minPrice?: number | null; 
    maxPrice?: number | null; 
    category?: string | null; 
    fuelType?: string | null; 
    
    // Nuevos campos del API
    brandId?: string | null;
    model?: string | null;
    isActive?: boolean | null; 
    doors?: number | null;
    transmissionType?: string | null;
}

interface PageableRequest {
    pageNumber: number;
    pageSize: number;
}

interface PageableResponse<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
    data?: PageableResponse<T>; 
}

/**
 * Función para buscar carros. Usa axios para llamar a tu API de backend.
 * **CORRECCIÓN CLAVE:** Los criterios se aplanan para ser compatibles con Spring Boot.
 */
const searchCars = async (criteria: CarCriteria, pageable: PageableRequest): Promise<PageableResponse<Car>> => {
    
    // Función de ayuda para limpiar valores: convierte undefined o "" en null (o un valor por defecto)
    const sanitizeValue = (value: any, defaultValue: any = null): any => {
        // Mantiene el valor si es booleano, número (que no sea 0), o string no vacío.
        if (value === undefined || value === "") {
            return defaultValue;
        }
        // Exclusión especial: si es 0 y es minPrice (aunque la lógica de null lo debería manejar)
        if (typeof value === 'number' && value === 0) {
            // Devolver 0 si es un precio, o null si quieres omitirlo. Devolvemos 0 para no perderlo.
            return value; 
        }
        return value;
    }

    // 1. Construcción de criterios finales, asegurando que todos los campos esperados estén presentes (con valor o null)
    const finalCriteria: CarCriteria = {
        minPrice: sanitizeValue(criteria.minPrice),
        maxPrice: sanitizeValue(criteria.maxPrice),
        category: sanitizeValue(criteria.category),
        fuelType: sanitizeValue(criteria.fuelType),
        // Nuevos campos del API
        brandId: sanitizeValue(criteria.brandId),
        model: sanitizeValue(criteria.model),
        isActive: sanitizeValue(criteria.isActive, true), // Asumiendo 'true' por defecto
        doors: sanitizeValue(criteria.doors),
        transmissionType: sanitizeValue(criteria.transmissionType),
    };
    
    // 2. **CORRECCIÓN CLAVE:** Aplanamiento de parámetros para compatibilidad con Spring Boot
    const finalParams = {
        // Criterios de búsqueda (criteriaRequest.campo=valor)
        'criteriaRequest.minPrice': finalCriteria.minPrice,
        'criteriaRequest.maxPrice': finalCriteria.maxPrice,
        'criteriaRequest.category': finalCriteria.category,
        'criteriaRequest.fuelType': finalCriteria.fuelType,
        'criteriaRequest.brandId': finalCriteria.brandId,
        'criteriaRequest.model': finalCriteria.model,
        'criteriaRequest.isActive': finalCriteria.isActive,
        'criteriaRequest.doors': finalCriteria.doors,
        'criteriaRequest.transmissionType': finalCriteria.transmissionType,
        
        // Paginación (pageableRequest.campo=valor)
        'pageableRequest.pageNumber': pageable.pageNumber,
        'pageableRequest.pageSize': pageable.pageSize,
    };

    // 3. Realizar la solicitud a la API usando axios
    try {
        // Usamos finalParams
        const response = await api.get<PageableResponse<Car>>(CAR_SEARCH_ENDPOINT, { params: finalParams });
        
        return response.data?.data || response.data; 

    } catch (error) {
        if (axios.isAxiosError(error)) {
            console.error("Error de Axios al buscar carros:", error.message, error.response?.data);
        } else {
            console.error("Error desconocido al buscar carros:", error);
        }

        // Devolvemos un resultado vacío en caso de error para no romper la UI
        return {
            content: [],
            totalPages: 0,
            totalElements: 0,
            size: 10,
            number: 0,
            first: true,
            last: true,
        };
    }
};

// --- SIMULACIÓN DE USER SERVICE (Sin cambios) ---
const logoutUser = async (): Promise<void> => {
    console.log("Logout simulado...");
    return new Promise(resolve => setTimeout(resolve, 100));
};
// -----------------------------------

// --- COMPONENTE CarCard (Sin cambios) ---
const CarCard: React.FC<Car> = ({ make, model, year, price, mileage, fuelType, imageUrl, description }) => {
    return (
        <div className="bg-gray-700 rounded-xl overflow-hidden shadow-2xl transition duration-300 hover:shadow-blue-500/50 hover:scale-[1.02] flex flex-col">
            <div className="relative h-40">
                <img
                    src={imageUrl}
                    alt={`${make} ${model}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.currentTarget.onerror = null; 
                        e.currentTarget.src = `https://placehold.co/400x225/334155/white?text=${make}+${model}`;
                    }}
                />
                <span className="absolute top-2 right-2 bg-blue-600 text-white text-sm font-semibold px-3 py-1 rounded-full shadow-lg">
                    {year}
                </span>
            </div>

            <div className="p-4 flex flex-col justify-between flex-grow">
                <h3 className="text-xl font-bold text-blue-300 truncate">
                    {make} {model}
                </h3>
                <p className="text-2xl font-extrabold text-green-400 mt-1 mb-3">
                    ${price.toLocaleString()}
                </p>

                <div className="space-y-2 text-sm text-gray-300">
                    <div className="flex items-center gap-2">
                        <MapPinIcon className="h-4 w-4 text-blue-400" />
                        <span>{mileage.toLocaleString()} km</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <FireIcon className="h-4 w-4 text-blue-400" />
                        <span>{fuelType}</span>
                    </div>
                </div>
                
                <p className="text-gray-400 text-xs mt-3 line-clamp-2">
                    {description}
                </p>

                <button 
                    className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition duration-200 shadow-md"
                    onClick={() => console.log(`Ver detalles de ${make} ${model}`)}
                >
                    Ver Detalles
                </button>
            </div>
        </div>
    );
};
// -----------------------------------


// Interfaz reintroducida para resolver el error de tipado en App.tsx
interface CarSearchProps {
    onLogoutSuccess: () => void; 
}

const CarSearch: React.FC<CarSearchProps> = ({ onLogoutSuccess }) => {
    const [cars, setCars] = useState<Car[]>([]);
    const [loading, setLoading] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    // ** Inicializar todos los campos requeridos por el API **
    const [criteria, setCriteria] = useState<CarCriteria>({
        minPrice: undefined, 
        maxPrice: undefined, 
        category: "",
        fuelType: "",
        
        // Nuevos campos inicializados
        brandId: "",
        model: "",
        isActive: true, // Por defecto, buscar activos
        doors: undefined,
        transmissionType: "",
    });

    // Manejar cambios de los inputs
    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        
        let finalValue: string | number | boolean | undefined = value;
        
        if (name.includes('Price') || name === 'doors') {
            // Manejar la conversión a número, manteniendo undefined para string vacío
            const numValue = value === "" || isNaN(Number(value)) ? undefined : Number(value);
            finalValue = numValue;
        }

        // Si es un select y está vacío, usamos "" para el estado, que luego searchCars convierte a null
        if (e.target.type === 'select-one' && value === "") {
            finalValue = "";
        }
        
        // Manejar booleano si tuvieras un checkbox
        if (e.target.type === 'checkbox' && name === 'isActive') {
            finalValue = (e.target as HTMLInputElement).checked;
        }

        setCriteria((prev) => ({
            ...prev,
            [name]: finalValue,
        }));
    };

    // Buscar carros
    const handleSearch = useCallback(async () => {
        setLoading(true);
        // Ajustamos la paginación a 20 elementos para un mejor demo.
        const pageable: PageableRequest = { pageNumber: 0, pageSize: 20 }; 

        try {
            const res = await searchCars(criteria, pageable);
            setCars(res.content || []); 
        } catch (error) {
            setCars([]);
        } finally {
            setLoading(false);
        }
    }, [criteria]);

    // Ejecutar la búsqueda inicial al montar
    useEffect(() => {
        handleSearch();
    }, [handleSearch]);


    // Cerrar sesión
    const handleLogout = async () => {
        await logoutUser(); 
        console.log("Logout ejecutado");
        onLogoutSuccess(); 
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 text-white p-6 font-inter">
            {/* NAVBAR */}
            <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-4">
                <h1 className="text-2xl font-bold text-blue-400">Catálogo J2P</h1>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-white font-medium transition shadow-md"
                >
                    <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    Cerrar Sesión 
                </button>
            </div>

            {/* BOTÓN MOSTRAR FILTROS */}
            <div className="flex justify-end mb-4">
                <button
                    onClick={() => setShowFilters((prev) => !prev)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition shadow-md"
                >
                    <ChevronDownIcon
                        className={`h-5 w-5 transform transition-transform ${
                            showFilters ? "rotate-180" : ""
                        }`}
                    />
                    {showFilters ? "Ocultar filtros" : "Mostrar filtros"}
                </button>
            </div>

            {/* ANIMACIÓN DE FILTROS */}
            <Transition
                show={showFilters}
                enter="transition-all duration-300 ease-in-out"
                enterFrom="opacity-0 -translate-y-4"
                enterTo="opacity-100 translate-y-0"
                leave="transition-all duration-300 ease-in-out"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 -translate-y-4"
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-6 bg-gray-800 p-4 rounded-xl shadow-xl border border-gray-700">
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
                        options={["SEDAN", "SUV","TRUCK","CONVERTIBLE","HATCHBACK","MINIVAN","ELECTRIC","HYBRID","SPORT","PICKUP", "COUPE","WAGON"]}
                    />
                    <StyledSelect
                        Icon={FireIcon}
                        name="fuelType"
                        value={criteria.fuelType ?? ""}
                        onChange={handleChange}
                        options={["GASOLINA", "DIESEL", "ELÉCTRICO","HIBRIDO"]}
                    />
                    {/* Campos adicionales ocultos (puedes añadirles inputs reales si deseas filtrarlos) */}
                    <input type="hidden" name="brandId" value={criteria.brandId ?? ""} onChange={handleChange} />
                    <input type="hidden" name="model" value={criteria.model ?? ""} onChange={handleChange} />
                    <input type="hidden" name="doors" value={criteria.doors ?? ""} onChange={handleChange} />
                    <input type="hidden" name="transmissionType" value={criteria.transmissionType ?? ""} onChange={handleChange} />
                    <input type="hidden" name="isActive" value={criteria.isActive ? "true" : "false"} onChange={handleChange} />
                </div>
            </Transition>

            {/* BOTÓN BUSCAR */}
            <div className="flex justify-center mb-6">
                <button
                    onClick={handleSearch}
                    disabled={loading}
                    className={`flex items-center justify-center gap-2 px-8 py-2.5 rounded-lg transition shadow-lg text-lg font-semibold
                        ${loading 
                            ? 'bg-gray-500 cursor-not-allowed' 
                            : 'bg-green-600 hover:bg-green-700 transform hover:scale-[1.05] active:scale-[1.0]'
                        }`}
                >
                    <MagnifyingGlassIcon className="h-6 w-6" />
                    {loading ? "Buscando..." : "Buscar Vehículos"}
                </button>
            </div>

            {/* RESULTADOS */}
            <div className="bg-gray-800 rounded-xl p-6 mt-4 shadow-inner border border-gray-700">
                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                        <p className="text-gray-400 text-center text-xl ml-4">Cargando resultados...</p>
                    </div>
                ) : cars.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {cars.map((car) => (
                            <CarCard
                                key={car.id}
                                {...car}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 text-xl py-12">
                        <p>😔 No se encontraron vehículos que coincidan con los filtros.</p>
                        <p className="text-lg mt-2">Intenta con otros criterios o verifica que tu API esté disponible en `http://localhost:8080/api/v1/cars/get-all`.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- COMPONENTES REUTILIZABLES (Sin cambios) ---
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
            value={props.value === null || props.value === undefined ? "" : props.value}
            className="pl-10 pr-3 py-2 w-full rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 transition shadow-inner"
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
            className="pl-10 pr-3 py-2 w-full rounded-lg bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 appearance-none transition shadow-inner"
        >
            <option value="" disabled={props.required}>-- Selecciona --</option> 
            {options.map((opt) => (
                <option key={opt} value={opt}>
                    {opt}
                </option>
            ))}
        </select>
        <ChevronDownIcon className="absolute right-3 h-4 w-4 text-gray-400 pointer-events-none" /> 
    </div>
);

export default CarSearch;