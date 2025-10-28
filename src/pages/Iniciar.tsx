import React, { useState } from "react";
import { registerUser, authenticateUser } from "../services/userService";

interface IniciarProps {
  onLoginSuccess: () => void;
}

const Iniciar: React.FC<IniciarProps> = ({ onLoginSuccess }) => {
  const [cedula, setCedula] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");

    if (!email || !password || (mode === "register" && (!cedula || !firstName || !lastName))) {
      setMessage("Por favor, completa todos los campos. ⚠️");
      return;
    }

    try {
      let res;

      if (mode === "register") {
        // ✅ pasamos un solo objeto como espera la función
        res = await registerUser({
          cedula,
          firstName,
          lastName,
          email,
          password,
        });
      } else {
        // ✅ esta función ya espera dos parámetros
        res = await authenticateUser(email, password);
      }

      if (res.error) {
        setMessage(res.error);
      } else {
        if (mode === "login") {
          onLoginSuccess(); // la cookie ya fue guardada en userService.ts
          return;
        }

        // Limpieza tras registro
        setCedula("");
        setFirstName("");
        setLastName("");
        setEmail("");
        setPassword("");
        setMode("login");
        setMessage("Registro exitoso ✅. ¡Ahora inicia sesión!");
      }
    } catch (error: any) {
      setMessage("Error en la conexión con el servidor ❌");
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-xl w-96">
        <h2 className="text-2xl font-bold mb-4 text-center">
          {mode === "register" ? "Registrarse" : "Iniciar sesión"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <input
                type="text"
                placeholder="Cédula"
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring focus:ring-blue-500 focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Nombre"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring focus:ring-blue-500 focus:border-blue-500"
              />
              <input
                type="text"
                placeholder="Apellido"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring focus:ring-blue-500 focus:border-blue-500"
              />
            </>
          )}

          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring focus:ring-blue-500 focus:border-blue-500"
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-2 rounded bg-gray-700 border border-gray-600 focus:ring focus:ring-blue-500 focus:border-blue-500"
          />

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 p-2 rounded font-semibold transition shadow-md"
          >
            {mode === "register" ? "Registrar" : "Iniciar sesión"}
          </button>
        </form>

        <p className="mt-4 text-sm text-center text-gray-400">
          {mode === "register" ? (
            <>
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                className="text-blue-400 hover:underline font-medium"
                onClick={() => setMode("login")}
              >
                Inicia sesión
              </button>
            </>
          ) : (
            <>
              ¿No tienes cuenta?{" "}
              <button
                type="button"
                className="text-blue-400 hover:underline font-medium"
                onClick={() => setMode("register")}
              >
                Regístrate
              </button>
            </>
          )}
        </p>

        {message && (
          <p
            className={`mt-4 text-center p-2 rounded ${
              message.includes("✅") || message.includes("🚀")
                ? "text-green-400 bg-green-900/30"
                : "text-red-400 bg-red-900/30"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default Iniciar;
