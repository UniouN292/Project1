import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const submit = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) { setMessage("Введите корректный email"); return; }
    if (password.length < 6) { setMessage("Пароль минимум 6 символов"); return; }
    if (password !== confirmPassword) { setMessage("Пароли не совпадают"); return; }
    setLoading(true);
    try {
      await axios.post("http://localhost:5000/register", { email, password });
      navigate("/login");
    } catch (err) {
      setMessage(err.response?.data || "Ошибка регистрации");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
      <div style={{ background: "#1A1D27", border: "1px solid #2A2D3A", borderRadius: "16px", padding: "2.5rem", width: "100%", maxWidth: "400px" }}>
        <h2 style={{ color: "#fff", marginBottom: "6px", marginTop: 0 }}>Регистрация</h2>
        <p style={{ color: "#8892A4", marginBottom: "1.5rem", fontSize: "14px" }}>Создайте аккаунт для бронирования</p>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} />
          <input type="password" placeholder="Пароль" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} />
          <input type="password" placeholder="Повторите пароль" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputStyle} />
          <button type="submit" disabled={loading} style={{
            background: loading ? "#2A2D3A" : "#00BFA5", color: loading ? "#8892A4" : "#0F1117",
            border: "none", padding: "12px", borderRadius: "8px", fontSize: "15px",
            fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", marginTop: "4px"
          }}>
            {loading ? "Регистрация..." : "Зарегистрироваться"}
          </button>
        </form>
        {message && <p style={{ color: "#f87171", marginTop: "12px", fontSize: "14px" }}>{message}</p>}
        <p style={{ color: "#8892A4", textAlign: "center", marginTop: "1.5rem", fontSize: "14px" }}>
          Уже есть аккаунт? <Link to="/login" style={{ color: "#00BFA5" }}>Войти</Link>
        </p>
      </div>
    </div>
  );
}

const inputStyle = {
  background: "#0F1117", border: "1px solid #2A2D3A", borderRadius: "8px",
  padding: "11px 14px", color: "#fff", fontSize: "14px", outline: "none"
};