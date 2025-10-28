// Estructura de la solicitud de registro de usuario
export interface UserRegisterRequest {
  cedula: string;
  firstname: string;
  lastname: string;
  email: string;
  password: string;
}

// Estructura de la respuesta del servidor (ajusta según lo real)
export interface RegisterResponse {
  id?: number; 
  cedula: string;
  email: string;
  firstname: string;
  lastname: string;
}