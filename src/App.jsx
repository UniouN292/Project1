import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import Home from "./pages/home";
import Login from "./pages/login";
import Register from "./pages/register";
import Dashboard from "./pages/dashboard";
import "./App.css";

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav style={{
      background: "#1A1D27", borderBottom: "1px solid #2A2D3A",
      padding: "0 2rem", display: "flex", alignItems: "center",
      justifyContent: "space-between", height: "60px", position: "sticky", top: 0, zIndex: 100
    }}>
      <Link to="/" style={{ color: "#00BFA5", fontWeight: "bold", fontSize: "18px", textDecoration: "none" }}>
        🍽 TableBook
      </Link>
      <div style={{ display: "flex", gap: "12px" }}>
        <Link to="/" style={navLink}>Рестораны</Link>
        {token ? (
          <>
            <Link to="/dashboard" style={navLink}>Мои брони</Link>
            <button onClick={logout} style={btnOutline}>Выйти</button>
          </>
        ) : (
          <>
            <Link to="/login" style={navLink}>Войти</Link>
            <Link to="/register" style={btnGreen}>Регистрация</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const navLink = { color: "#8892A4", textDecoration: "none", fontSize: "14px", padding: "6px 12px" };
const btnGreen = { background: "#00BFA5", color: "#0F1117", padding: "7px 16px", borderRadius: "6px", textDecoration: "none", fontSize: "14px", fontWeight: "bold" };
const btnOutline = { background: "transparent", color: "#8892A4", border: "1px solid #2A2D3A", padding: "7px 16px", borderRadius: "6px", fontSize: "14px", cursor: "pointer" };

function App() {
  return (
    <Router>
      <div style={{ minHeight: "100vh", background: "#0F1117", color: "#fff", fontFamily: "system-ui, sans-serif" }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;