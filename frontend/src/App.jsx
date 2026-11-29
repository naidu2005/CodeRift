
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import CreateRift from "./pages/CreateRift";
import WaitingRoom from "./pages/WaitingRoom";
import Game from "./pages/Game";
import NotFound from "./pages/NotFound";

function DashboardWrapper() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/", { replace: true });
  };

  return <Dashboard onLogout={handleLogout} />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<DashboardWrapper />} />
        <Route path="/create-rift" element={<CreateRift />} />
        <Route path="/waiting-room/:roomCode" element={<WaitingRoom />} />
        <Route path="/game/:roomCode" element={<Game />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
