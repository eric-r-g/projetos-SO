import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Escalonador from "./pages/Escalonador/Escalonador"
import Armazenamento from './pages/Armazenamento/Armazenamento';
import Pager from './pages/Paginacao/Pager';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Escalonador />} />
        <Route path="/escalonador" element={<Escalonador />} />
        <Route path="/armazenamento" element={<Armazenamento />} />
        <Route path="/paginacao" element={<Pager />} />
      </Routes>
    </BrowserRouter>
  );
}
