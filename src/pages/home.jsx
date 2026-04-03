import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    axios.get("http://localhost:5000/restaurants")
      .then(res => { setRestaurants(res.data); setLoading(false); })
      .catch(() => { setMessage("Ошибка загрузки ресторанов"); setLoading(false); });
  }, []);

  const handleBook = (id) => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }
    navigate(`/dashboard?restaurantId=${id}`);
  };

  if (loading) return (
    <div style={{ textAlign: "center", padding: "4rem", color: "#8892A4" }}>
      <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>⏳</div>
      Загрузка ресторанов...
    </div>
  );

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "2rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#fff", margin: 0 }}>Рестораны</h1>
        <p style={{ color: "#8892A4", marginTop: "6px" }}>Выберите заведение и забронируйте столик</p>
      </div>
      {message && <p style={{ color: "#f87171", marginBottom: "1rem" }}>{message}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "20px" }}>
        {restaurants.map(r => (
          <div key={r._id} style={{
            background: "#1A1D27", border: "1px solid #2A2D3A", borderRadius: "12px",
            overflow: "hidden", transition: "border-color 0.2s"
          }}>
            <div style={{ background: "#2A2D3A", height: "140px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>
              🍽
            </div>
            <div style={{ padding: "1.2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <h3 style={{ margin: 0, fontSize: "17px", color: "#fff" }}>{r.name}</h3>
                {r.rating && (
                  <span style={{ background: "#00BFA520", color: "#00BFA5", padding: "3px 10px", borderRadius: "20px", fontSize: "13px" }}>
                    ⭐ {r.rating}
                  </span>
                )}
              </div>
              <p style={{ color: "#8892A4", fontSize: "14px", margin: "0 0 1rem", lineHeight: "1.5" }}>{r.description}</p>
              <button onClick={() => handleBook(r._id)} style={{
                width: "100%", background: "#00BFA5", color: "#0F1117", border: "none",
                padding: "10px", borderRadius: "8px", fontSize: "14px", fontWeight: "bold", cursor: "pointer"
              }}>
                Забронировать столик
              </button>
            </div>
          </div>
        ))}
      </div>
      {restaurants.length === 0 && !message && (
        <div style={{ textAlign: "center", padding: "4rem", color: "#8892A4" }}>
          Рестораны пока не добавлены
        </div>
      )}
    </div>
  );
}