import { useState, useEffect } from "react";
import axios from "axios";
import { useSearchParams, useNavigate } from "react-router-dom";

export default function Dashboard() {
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const restaurantId = searchParams.get("restaurantId");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await axios.get("http://localhost:5000/bookings", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data);
    } catch {
      setMessage("Ошибка загрузки броней");
    } finally {
      setLoadingBookings(false);
    }
  };

  const book = async () => {
    if (!date) { setMessage("Выберите дату и время"); return; }
    setLoading(true);
    setMessage("");
    try {
      await axios.post("http://localhost:5000/book",
        { date, restaurantId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage("✅ Бронирование успешно!");
      setDate("");
      fetchBookings();
    } catch {
      setMessage("❌ Ошибка бронирования");
    } finally {
      setLoading(false);
    }
  };

  const cancel = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/bookings/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(prev => prev.filter(b => b._id !== id));
    } catch {
      setMessage("Ошибка отмены брони");
    }
  };

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
      <h1 style={{ fontSize: "26px", color: "#fff", marginBottom: "6px" }}>Мои бронирования</h1>
      <p style={{ color: "#8892A4", marginBottom: "2rem" }}>Управляйте своими столиками</p>

      <div style={{ background: "#1A1D27", border: "1px solid #2A2D3A", borderRadius: "12px", padding: "1.5rem", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "16px", color: "#fff", marginBottom: "1rem", marginTop: 0 }}>Новое бронирование</h2>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <input
            type="datetime-local"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={{
              flex: 1, minWidth: "200px", background: "#0F1117", border: "1px solid #2A2D3A",
              borderRadius: "8px", padding: "10px 14px", color: "#fff", fontSize: "14px"
            }}
          />
          <button onClick={book} disabled={loading} style={{
            background: loading ? "#2A2D3A" : "#00BFA5", color: loading ? "#8892A4" : "#0F1117",
            border: "none", padding: "10px 24px", borderRadius: "8px", fontSize: "14px",
            fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer"
          }}>
            {loading ? "Сохранение..." : "Забронировать"}
          </button>
        </div>
        {message && (
          <p style={{ marginTop: "12px", color: message.includes("✅") ? "#00BFA5" : "#f87171", fontSize: "14px" }}>
            {message}
          </p>
        )}
      </div>

      <h2 style={{ fontSize: "16px", color: "#fff", marginBottom: "1rem" }}>Активные брони</h2>
      {loadingBookings ? (
        <p style={{ color: "#8892A4" }}>Загрузка...</p>
      ) : bookings.length === 0 ? (
        <div style={{ background: "#1A1D27", border: "1px solid #2A2D3A", borderRadius: "12px", padding: "2rem", textAlign: "center", color: "#8892A4" }}>
          У вас пока нет бронирований
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {bookings.map(b => (
            <div key={b._id} style={{
              background: "#1A1D27", border: "1px solid #2A2D3A", borderRadius: "10px",
              padding: "1rem 1.2rem", display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <div>
                <div style={{ color: "#fff", fontSize: "15px", fontWeight: "500" }}>
                  📅 {new Date(b.date).toLocaleString("ru-RU", { dateStyle: "long", timeStyle: "short" })}
                </div>
                <div style={{ color: "#8892A4", fontSize: "12px", marginTop: "4px" }}>
                  ID: {b._id.slice(-8)}
                </div>
              </div>
              <button onClick={() => cancel(b._id)} style={{
                background: "transparent", color: "#f87171", border: "1px solid #f8717150",
                padding: "6px 14px", borderRadius: "6px", fontSize: "13px", cursor: "pointer"
              }}>
                Отменить
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}