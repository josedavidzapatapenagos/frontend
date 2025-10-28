// src/App.tsx
import { useState } from "react";
import Iniciar from "./pages/Iniciar";
import CarSearch from "./pages/CarSearch";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);

  return loggedIn ? (
    <CarSearch onLogoutSuccess={() => setLoggedIn(false)} />
  ) : (
    <Iniciar onLoginSuccess={() => setLoggedIn(true)} />
  );
}

export default App;
