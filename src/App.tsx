import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LayoutAdmin } from "./components/layout/LayoutAdmin";
import { RotaProtegida } from "./components/layout/RotaProtegida";
import AcoesEsg from "./pages/AcoesEsg";
import Beneficios from "./pages/Beneficios";
import ConfirmarUso from "./pages/ConfirmarUso";
import Importar from "./pages/Importar";
import Login from "./pages/Login";
import NaoEncontrada from "./pages/NaoEncontrada";
import Regras from "./pages/Regras";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<RotaProtegida><LayoutAdmin /></RotaProtegida>}>
          <Route index element={<Beneficios />} />
          <Route path="importar" element={<Importar />} />
          <Route path="confirmar" element={<ConfirmarUso />} />
          <Route path="esg" element={<AcoesEsg />} />
          <Route path="regras" element={<Regras />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
