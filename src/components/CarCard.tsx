import React from "react";
import {
  MapPinIcon,
  AcademicCapIcon,
  SparklesIcon,
  UserIcon,
} from "@heroicons/react/24/solid";

// --- Estructura adaptada al JSON del backend ---
interface Car {
  id: string;
  model: string;
  category: string;
  brandId: string;
  files: {
    id: { value: string };
    url: { value: string };
    type: string;
  }[];
  pricePerDay: { amount: number };
  extraInformation: {
    fuelType: string;
    transmissionType: string;
    doors: { value: number };
    seats?: { value: number };
    trunkCapacity?: { liters: number };
  };
}

// --- Tarjeta de vehículo ---
const CarCard: React.FC<Car> = ({ model, category, files, pricePerDay, extraInformation }) => {
  // Imagen principal (busca COVER_PHOTO o usa la primera)
  const imageUrl =
    files?.find((f) => f.type === "COVER_PHOTO")?.url?.value ||
    files?.[0]?.url?.value ||
    "https://placehold.co/400x200/374151/white?text=Sin+Imagen";

  // Precio por día (seguro)
  const price = pricePerDay?.amount ?? 0;

  // Datos extra
  const fuelType = extraInformation?.fuelType ?? "GASOLINA";
  const transmission = extraInformation?.transmissionType ?? "MANUAL";
  const doors = extraInformation?.doors?.value ?? 4;

  // Formato de categoría
  const formattedCategory =
    category?.charAt(0).toUpperCase() + category?.slice(1).toLowerCase();

  return (
    <div className="bg-gray-700 rounded-xl overflow-hidden shadow-2xl transition duration-300 hover:shadow-blue-500/50 hover:scale-[1.02] flex flex-col p-4">
      {/* Imagen */}
      <div className="relative h-40 flex items-center justify-center mb-4">
        <img
          src={imageUrl}
          alt={model}
          className="w-full h-full object-contain p-2"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "https://placehold.co/400x200/374151/white?text=No+Disponible";
          }}
        />
      </div>

      {/* Contenido principal */}
      <div className="flex flex-col flex-grow">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-xl font-bold text-blue-300 truncate">
            {model.charAt(0).toUpperCase() + model.slice(1)}
          </h3>
          <p className="text-lg font-extrabold text-green-400">${price}</p>
        </div>

        <div className="flex justify-between items-end mb-4 border-b border-gray-600 pb-2">
          <p className="text-gray-400 text-sm">{formattedCategory}</p>
          <p className="text-gray-400 text-xs">por día</p>
        </div>

        {/* Características */}
        <div className="flex justify-around items-center text-sm text-gray-300 mb-4">
          <FeatureIcon Icon={AcademicCapIcon} label={transmission} />
          <FeatureIcon Icon={SparklesIcon} label={fuelType} />
          <FeatureIcon Icon={MapPinIcon} label="-" />
          <FeatureIcon Icon={UserIcon} label={`${doors} Puertas`} />
        </div>

        {/* Botón */}
        <button
          className="mt-auto w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition duration-200 shadow-md text-lg"
          onClick={() => console.log(`Ver detalles de ${model}`)}
        >
          Ver Detalles
        </button>
      </div>
    </div>
  );
};

// --- Componente auxiliar ---
const FeatureIcon: React.FC<{ Icon: React.ElementType; label: string }> = ({
  Icon,
  label,
}) => (
  <div className="flex flex-col items-center text-center w-1/4">
    <Icon className="h-5 w-5 text-blue-400 mb-1" />
    <span className="text-xs text-gray-400 leading-none truncate w-full">
      {label}
    </span>
  </div>
);

export default CarCard;
