import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

console.log("Сервер стартует...");

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/restaurant_db";
const JWT_SECRET = process.env.JWT_SECRET || "secret123";

console.log("MONGO_URI:", MONGO_URI);

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB подключена"))
  .catch((err) => console.log("Ошибка подключения:", err.message));

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
});

const restaurantSchema = new mongoose.Schema({
  name: String,
  description: String,
  rating: Number,
});

const bookingSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  restaurantId: mongoose.Schema.Types.ObjectId,
  date: String,
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);
const Restaurant = mongoose.model("Restaurant", restaurantSchema);
const Booking = mongoose.model("Booking", bookingSchema);

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json("Нет токена");
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json("Неверный токен");
  }
};

app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json("Пользователь уже существует");
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ email, password: hashed });
    res.json("Регистрация успешна");
  } catch (err) {
    console.log("Ошибка регистрации:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json("Такого пользователя не существует");
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json("Неверный пароль");
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token });
  } catch (err) {
    console.log("Ошибка входа:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.get("/restaurants", async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.json(restaurants);
  } catch (err) {
    console.log("Ошибка ресторанов:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.post("/restaurants", async (req, res) => {
  try {
    const restaurant = await Restaurant.create(req.body);
    res.json(restaurant);
  } catch (err) {
    console.log("Ошибка создания ресторана:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.delete("/restaurants/:id", async (req, res) => {
  try {
    await Restaurant.findByIdAndDelete(req.params.id);
    res.json("Ресторан удалён");
  } catch (err) {
    console.log("Ошибка удаления ресторана:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.post("/book", authMiddleware, async (req, res) => {
  try {
    const booking = await Booking.create({
      userId: req.user.id,
      restaurantId: req.body.restaurantId,
      date: req.body.date,
    });
    res.json(booking);
  } catch (err) {
    console.log("Ошибка бронирования:", err.message);
    res.status(500).json("Ошибка бронирования");
  }
});

app.get("/bookings", authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user.id });
    res.json(bookings);
  } catch (err) {
    console.log("Ошибка получения броней:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.delete("/bookings/:id", authMiddleware, async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json("Бронирование отменено");
  } catch (err) {
    console.log("Ошибка удаления брони:", err.message);
    res.status(500).json("Ошибка сервера");
  }
});

app.listen(5000, () => console.log("Сервер запущен на порту 5000"));