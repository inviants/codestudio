import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { getDSARoutes } from "./dsaprob";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {getDSARoutes()}

        <Route path="/" element={<Navigate to="/code-studio" replace />} />
        <Route path="*" element={<Navigate to="/code-studio" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
