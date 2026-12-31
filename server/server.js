const path = require("path");
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const { DATA_FILE, MENU_ITEMS, loadDb, saveDb, makeId } = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "baytak2026";
const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash("sha256").update(`baytak-masry:${ADMIN_PASSWORD}`).digest("hex");
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || "*";
const DELIVERY_FEE = 25;
const FREE_DELIVERY_THRESHOLD = 350;

const ROOT_DIR = path.resolve(__dirname, "..");

const menuById = new Map(MENU_ITEMS.map((item) => [item.id, item]));

// Middleware
app.use(
  cors({
    origin:
      ALLOWED_ORIGINS === "*"
        ? true
        : ALLOWED_ORIGINS.split(",").map((s) => s.trim()),
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json({ limit: "256kb" }));

// Validation helpers
function cleanText(val, maxLen = 300) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

function isValidEgyptPhone(phone) {
  const digits = String(phone || "").replace(/[\s\-()]/g, "");
  return /^(?:\+?20)?0?1[0125]\d{8}$/.test(digits);
}

function normalizeEgyptPhone(phone) {
  let digits = String(phone || "").replace(/[\s\-()]/g, "");
  if (digits.startsWith("+20")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("20") && digits.length === 12) digits = "0" + digits.slice(2);
  else if (digits.length === 10 && digits.startsWith("1")) digits = "0" + digits;
  return digits;
}

// HMAC session tokens (stateless so restarts keep valid tokens if SESSION_SECRET is set)
function signToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expected = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const verified = verifyToken(token);
  if (!verified || verified.role !== "admin") {
    return res.status(401).json({ error: "غير مصرح لك بالدخول. يرجى تسجيل الدخول أولاً." });
  }
  req.admin = verified;
  next();
}

function safePasswordMatch(input, expected) {
  const a = Buffer.from(String(input || ""), "utf8");
  const b = Buffer.from(String(expected || ""), "utf8");
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

// CSV helper with UTF-8 BOM for proper Arabic display in Excel
function csvEscape(value) {
  const str = String(value ?? "").replace(/\r?\n/g, " ");
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function sendCsv(res, filename, headers, rows) {
  const lines = [
    headers.map(csvEscape).join(","),
    ...rows.map((row) => row.map(csvEscape).join(",")),
  ];
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send("\uFEFF" + lines.join("\r\n"));
}

// ========================
// Public API Endpoints
// ========================

app.get("/api/health", (_req, res) => {
  const db = loadDb();
  res.json({
    ok: true,
    service: "بيتك مصري - API",
    storage: "JSON File (Persistent)",
    dataFile: path.basename(DATA_FILE),
    timestamp: new Date().toISOString(),
    counts: {
      menuItems: MENU_ITEMS.length,
      orders: db.orders.length,
      reservations: db.reservations.length,
      messages: db.messages.length,
    },
  });
});

app.get("/api/menu", (req, res) => {
  const category = cleanText(req.query.category, 40);
  const items =
    category && category !== "الكل"
      ? MENU_ITEMS.filter((item) => item.category === category)
      : MENU_ITEMS;
  res.json({
    items,
    categories: ["الكل", "فطار", "غدا", "حلويات", "مشروبات"],
    deliveryFee: DELIVERY_FEE,
    freeDeliveryThreshold: FREE_DELIVERY_THRESHOLD,
  });
});

// Create Order
app.post("/api/orders", (req, res) => {
  const body = req.body || {};
  const customerName = cleanText(body.name, 100);
  const rawPhone = cleanText(body.phone, 30);
  const orderType = body.orderType === "استلام" ? "استلام" : "توصيل";
  const address = cleanText(body.address, 250);
  const notes = cleanText(body.notes, 400);
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (customerName.length < 2) {
    return res.status(400).json({ error: "من فضلك اكتب اسمك بالكامل." });
  }
  if (!isValidEgyptPhone(rawPhone)) {
    return res.status(400).json({ error: "من فضلك أدخل رقم موبايل مصري صحيح (مثال: 01012345678)." });
  }
  if (orderType === "توصيل" && address.length < 5) {
    return res.status(400).json({ error: "من فضلك اكتب عنوان التوصيل بالتفصيل." });
  }
  if (!rawItems.length) {
    return res.status(400).json({ error: "السلة فارغة! أضف طبق واحد على الأقل." });
  }

  // Recompute items & prices authoritatively from server menu
  const normalizedItems = [];
  let subtotal = 0;
  for (const entry of rawItems.slice(0, 40)) {
    const id = cleanText(entry && entry.id, 60);
    const qty = Math.floor(Number(entry && entry.qty));
    const dish = menuById.get(id);
    if (!dish || !Number.isFinite(qty) || qty < 1 || qty > 50) continue;
    const lineTotal = dish.price * qty;
    subtotal += lineTotal;
    normalizedItems.push({
      id: dish.id,
      name: dish.name,
      category: dish.category,
      price: dish.price,
      qty,
      lineTotal,
    });
  }

  if (!normalizedItems.length) {
    return res.status(400).json({ error: "الأصناف المختارة غير صالحة." });
  }

  const deliveryFee =
    orderType === "توصيل" && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const order = {
    id: makeId("ORD"),
    name: customerName,
    phone: normalizeEgyptPhone(rawPhone),
    orderType,
    address: orderType === "توصيل" ? address : "استلام من المطعم",
    notes,
    items: normalizedItems,
    subtotal,
    deliveryFee,
    total,
    status: "جديد",
    createdAt: new Date().toISOString(),
  };

  const db = loadDb();
  db.orders.unshift(order);
  saveDb(db);

  res.status(201).json({
    ok: true,
    message: "تم استلام طلبك بنجاح! هنتواصل معاك فوراً لتأكيد الطلب.",
    order,
  });
});

// Create Reservation
app.post("/api/reservations", (req, res) => {
  const body = req.body || {};
  const name = cleanText(body.name, 100);
  const rawPhone = cleanText(body.phone, 30);
  const date = cleanText(body.date, 20);
  const time = cleanText(body.time, 20);
  const guests = Math.floor(Number(body.guests));
  const notes = cleanText(body.notes, 400);

  if (name.length < 2) {
    return res.status(400).json({ error: "من فضلك أدخل الاسم بالكامل." });
  }
  if (!isValidEgyptPhone(rawPhone)) {
    return res.status(400).json({ error: "من فضلك أدخل رقم موبايل مصري صحيح (يبدأ بـ 010 أو 011 أو 012 أو 015)." });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: "من فضلك اختر تاريخ الحجز." });
  }
  if (!time) {
    return res.status(400).json({ error: "من فضلك اختر وقت الحجز." });
  }
  if (!Number.isFinite(guests) || guests < 1 || guests > 20) {
    return res.status(400).json({ error: "عدد الأفراد يجب أن يكون بين 1 و 20." });
  }

  const reservation = {
    id: makeId("RES"),
    name,
    phone: normalizeEgyptPhone(rawPhone),
    date,
    time,
    guests,
    notes,
    status: "جديد",
    createdAt: new Date().toISOString(),
  };

  const db = loadDb();
  db.reservations.unshift(reservation);
  saveDb(db);

  res.status(201).json({
    ok: true,
    message: "تم تأكيد طلب حجز الترابيزة! مستنينك تنورنا في بيتك مصري.",
    reservation,
  });
});

// Create Contact Message
app.post("/api/messages", (req, res) => {
  const body = req.body || {};
  const name = cleanText(body.name, 100);
  const phone = cleanText(body.phone, 40);
  const email = cleanText(body.email, 120);
  const subject = cleanText(body.subject, 120) || "رسالة عامة";
  const message = cleanText(body.message, 1200);

  if (name.length < 2) {
    return res.status(400).json({ error: "من فضلك اكتب اسمك." });
  }
  if (!phone && !email) {
    return res.status(400).json({ error: "من فضلك اكتب رقم موبايل أو بريد إلكتروني للتواصل معاك." });
  }
  if (phone && !isValidEgyptPhone(phone)) {
    return res.status(400).json({ error: "رقم الموبايل غير صحيح." });
  }
  if (message.length < 5) {
    return res.status(400).json({ error: "من فضلك اكتب رسالتك (5 حروف على الأقل)." });
  }

  const entry = {
    id: makeId("MSG"),
    name,
    phone: phone ? normalizeEgyptPhone(phone) : "",
    email,
    subject,
    message,
    status: "جديد",
    createdAt: new Date().toISOString(),
  };

  const db = loadDb();
  db.messages.unshift(entry);
  saveDb(db);

  res.status(201).json({
    ok: true,
    message: "رسالتك وصلت بنجاح! فريقنا هيرد عليك في أقرب وقت.",
    entry,
  });
});

// ========================
// Admin API Endpoints
// ========================

app.post("/api/admin/login", (req, res) => {
  const password = (req.body && req.body.password) || "";
  if (!safePasswordMatch(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: "كلمة المرور غير صحيحة." });
  }
  const token = signToken({
    role: "admin",
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  });
  res.json({ ok: true, token });
});

app.get("/api/admin/summary", requireAdmin, (_req, res) => {
  const db = loadDb();
  const totalRevenue = db.orders
    .filter((o) => o.status !== "ملغي")
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const pendingOrders = db.orders.filter((o) => o.status === "جديد").length;
  const pendingReservations = db.reservations.filter((r) => r.status === "جديد").length;
  const unreadMessages = db.messages.filter((m) => m.status === "جديد").length;

  res.json({
    ok: true,
    summary: {
      ordersCount: db.orders.length,
      reservationsCount: db.reservations.length,
      messagesCount: db.messages.length,
      totalRevenue,
      pendingOrders,
      pendingReservations,
      unreadMessages,
    },
    orders: db.orders,
    reservations: db.reservations,
    messages: db.messages,
  });
});

const ORDER_STATUSES = ["جديد", "قيد التحضير", "في الطريق", "مكتمل", "ملغي"];
const RESERVATION_STATUSES = ["جديد", "مؤكد", "مكتمل", "ملغي"];
const MESSAGE_STATUSES = ["جديد", "تمت القراءة", "تم الرد"];

app.patch("/api/admin/orders/:id", requireAdmin, (req, res) => {
  const status = cleanText(req.body && req.body.status, 30);
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: "حالة الطلب غير صالحة." });
  }
  const db = loadDb();
  const item = db.orders.find((o) => o.id === req.params.id);
  if (!item) return res.status(404).json({ error: "الطلب غير موجود." });
  item.status = status;
  item.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ ok: true, order: item });
});

app.delete("/api/admin/orders/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  const prev = db.orders.length;
  db.orders = db.orders.filter((o) => o.id !== req.params.id);
  if (db.orders.length === prev) return res.status(404).json({ error: "الطلب غير موجود." });
  saveDb(db);
  res.json({ ok: true });
});

app.patch("/api/admin/reservations/:id", requireAdmin, (req, res) => {
  const status = cleanText(req.body && req.body.status, 30);
  if (!RESERVATION_STATUSES.includes(status)) {
    return res.status(400).json({ error: "حالة الحجز غير صالحة." });
  }
  const db = loadDb();
  const item = db.reservations.find((r) => r.id === req.params.id);
  if (!item) return res.status(404).json({ error: "الحجز غير موجود." });
  item.status = status;
  item.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ ok: true, reservation: item });
});

app.delete("/api/admin/reservations/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  const prev = db.reservations.length;
  db.reservations = db.reservations.filter((r) => r.id !== req.params.id);
  if (db.reservations.length === prev) return res.status(404).json({ error: "الحجز غير موجود." });
  saveDb(db);
  res.json({ ok: true });
});

app.patch("/api/admin/messages/:id", requireAdmin, (req, res) => {
  const status = cleanText(req.body && req.body.status, 30);
  if (!MESSAGE_STATUSES.includes(status)) {
    return res.status(400).json({ error: "حالة الرسالة غير صالحة." });
  }
  const db = loadDb();
  const item = db.messages.find((m) => m.id === req.params.id);
  if (!item) return res.status(404).json({ error: "الرسالة غير موجودة." });
  item.status = status;
  item.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ ok: true, message: item });
});

app.delete("/api/admin/messages/:id", requireAdmin, (req, res) => {
  const db = loadDb();
  const prev = db.messages.length;
  db.messages = db.messages.filter((m) => m.id !== req.params.id);
  if (db.messages.length === prev) return res.status(404).json({ error: "الرسالة غير موجودة." });
  saveDb(db);
  res.json({ ok: true });
});

app.get("/api/admin/export/:type", requireAdmin, (req, res) => {
  const db = loadDb();
  const type = req.params.type;
  if (type === "orders") {
    return sendCsv(
      res,
      "baytak-masry-orders.csv",
      ["رقم الطلب", "الاسم", "الموبايل", "النوع", "العنوان", "الأصناف", "الإجمالي (ج.م)", "الحالة", "ملاحظات", "التاريخ"],
      db.orders.map((o) => [
        o.id,
        o.name,
        o.phone,
        o.orderType,
        o.address,
        (o.items || []).map((i) => `${i.name} × ${i.qty}`).join(" | "),
        o.total,
        o.status,
        o.notes || "",
        o.createdAt,
      ])
    );
  }
  if (type === "reservations") {
    return sendCsv(
      res,
      "baytak-masry-reservations.csv",
      ["رقم الحجز", "الاسم", "الموبايل", "التاريخ", "الوقت", "عدد الأفراد", "الحالة", "ملاحظات", "تاريخ التسجيل"],
      db.reservations.map((r) => [
        r.id,
        r.name,
        r.phone,
        r.date,
        r.time,
        r.guests,
        r.status,
        r.notes || "",
        r.createdAt,
      ])
    );
  }
  if (type === "messages") {
    return sendCsv(
      res,
      "baytak-masry-messages.csv",
      ["رقم الرسالة", "الاسم", "الموبايل", "البريد", "الموضوع", "الرسالة", "الحالة", "التاريخ"],
      db.messages.map((m) => [
        m.id,
        m.name,
        m.phone,
        m.email,
        m.subject,
        m.message,
        m.status,
        m.createdAt,
      ])
    );
  }
  res.status(400).json({ error: "نوع التصدير غير صالح." });
});

// Favicon handler to avoid 404 console noise
app.get("/favicon.ico", (_req, res) => res.status(204).end());

// ========================
// Static Frontend Serving
// ========================
app.use(
  express.static(ROOT_DIR, {
    index: "index.html",
    extensions: ["html"],
    setHeaders(res, filePath) {
      if (filePath.includes(`${path.sep}server${path.sep}`)) {
        res.status(403).end();
      }
    },
  })
);

// Block direct access to server internals
app.use("/server", (_req, res) => {
  res.status(403).json({ error: "ممنوع الوصول لهذا المسار." });
});

// 404 fallback
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "المسار غير موجود." });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Baytak Masry server running on http://localhost:${PORT}`);
  console.log(`Data store: ${DATA_FILE}`);
});
