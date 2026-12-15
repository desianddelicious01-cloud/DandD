const crypto = require("crypto");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { put, list, del } = require("@vercel/blob");
const BUNDLED_MENU = require("../data/menu.json");

const DATA_PREFIX = "dd-cms/";
const UPLOADS_PREFIX = "dd-uploads/";
const TMP_ROOT = path.join(os.tmpdir(), "dd-cms-store");
const TMP_UPLOADS_DIR = path.join(os.tmpdir(), "dd-cms-uploads");

const BUNDLED_IMAGE_FILES = [
  "cat-breakfast.jpg",
  "cat-burger-fries.jpg",
  "cat-chinese-combo.jpg",
  "cat-fried-rice.jpg",
  "cat-maggi.jpg",
  "cat-noodles.jpg",
  "cat-pasta.jpg",
  "cat-sandwich.jpg",
  "cat-south-indian.jpg",
  "cat-wraps.jpg",
  "dd-logo.jpg",
  "dish-aloo-bhurji.jpg",
  "dish-aloo-jeera.jpg",
  "dish-aloo-matar.jpg",
  "dish-biryani.jpg",
  "dish-butter-paneer.jpg",
  "dish-chana-bhatura.jpg",
  "dish-chana-masala.jpg",
  "dish-chana-rice.jpg",
  "dish-cheese-tomato.jpg",
  "dish-coffee.jpg",
  "dish-cold-coffee.jpg",
  "dish-cold-drinks.jpg",
  "dish-dal-bowl.jpg",
  "dish-dal-fry.jpg",
  "dish-dal-tadka.jpg",
  "dish-dosa-brass.jpg",
  "dish-dosa-cone.jpg",
  "dish-dosa-masala-real.jpg",
  "dish-dosa-paneer-real.jpg",
  "dish-dosa-paper.jpg",
  "dish-dosa-special.jpg",
  "dish-dum-aloo.jpg",
  "dish-fries-masala.jpg",
  "dish-fries-periperi.jpg",
  "dish-hakka-noodles.jpg",
  "dish-honey-chilli.jpg",
  "dish-idli-sambar.jpg",
  "dish-jeera-rice.jpg",
  "dish-kadai-paneer.jpg",
  "dish-kadhi-bowl.jpg",
  "dish-kitkat-krusher.jpg",
  "dish-lassi.jpg",
  "dish-maggi-real.jpg",
  "dish-matar-mushroom.jpg",
  "dish-matar-paneer.jpg",
  "dish-matar-pulao.jpg",
  "dish-mix-veg.jpg",
  "dish-mushroom-curry.jpg",
  "dish-mushroom-dopyaza.jpg",
  "dish-nutri-rice.jpg",
  "dish-onion-dosa.jpg",
  "dish-onion-masala-dosa.jpg",
  "dish-onion-uttapam.jpg",
  "dish-oreo-krusher.jpg",
  "dish-paneer-bhurji.jpg",
  "dish-paneer-biryani.jpg",
  "dish-paneer-bowl.jpg",
  "dish-paneer-chilli.jpg",
  "dish-paneer-dopyaza.jpg",
  "dish-paneer-dosa.jpg",
  "dish-paneer-fried-rice.jpg",
  "dish-paneer-uttapam.jpg",
  "dish-papad.jpg",
  "dish-paratha.jpg",
  "dish-paratha-aloo.jpg",
  "dish-paratha-gobhi.jpg",
  "dish-paratha-lachha.jpg",
  "dish-paratha-muli.jpg",
  "dish-paratha-plain.jpg",
  "dish-paratha-real.jpg",
  "dish-plain-maggi.jpg",
  "dish-punugullu.jpg",
  "dish-rajma-bowl.jpg",
  "dish-roti-butter.jpg",
  "dish-roti-plain.jpg",
  "dish-sambar-rice.jpg",
  "dish-sandwich-club.jpg",
  "dish-shahi-paneer.jpg",
  "dish-sweet-extra.jpg",
  "dish-tea.jpg",
  "dish-thali-budget.jpg",
  "dish-thali-full.jpg",
  "dish-thali-special.jpg",
  "dish-uttapam.jpg",
  "dish-uttapam-real.jpg",
  "dish-vada-sambar.jpg",
  "dish-veg-fried-rice.jpg",
  "dish-water-bottle.jpg"
];

const ROLE_CONFIG = {
  admin: {
    cookieName: "dd_admin_token",
    headerName: "x-admin-token",
    blobPrefix: `${DATA_PREFIX}auth/`,
    tmpFile: "auth.json",
    saltEnv: "ADMIN_SALT",
    hashEnv: "ADMIN_PASSWORD_HASH",
    defaultPassword: process.env.DEFAULT_ADMIN_PASSWORD || "DDAdmin@2026"
  },
  super: {
    cookieName: "dd_super_token",
    headerName: "x-super-token",
    blobPrefix: `${DATA_PREFIX}super-auth/`,
    tmpFile: "super-auth.json",
    saltEnv: "SUPER_ADMIN_SALT",
    hashEnv: "SUPER_ADMIN_PASSWORD_HASH",
    defaultPassword: process.env.DEFAULT_SUPER_PASSWORD || "DDSuper@2026"
  }
};

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const THEME_KEYS = [
  "bgPrimary",
  "bgSecondary",
  "cardBg",
  "goldLight",
  "goldSoft",
  "goldMain",
  "goldDeep",
  "navy",
  "navySecondary",
  "textDark",
  "textMuted"
];

function isBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function getStorageMode() {
  return isBlobConfigured() ? "vercel-blob" : "ephemeral-tmp";
}

function getSecretKey() {
  const raw = process.env.ADMIN_SESSION_SECRET || "dd-fallback-secret-change-me";
  return crypto.createHash("sha256").update(raw).digest();
}

function encryptJson(obj) {
  const key = getSecretKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plain = Buffer.from(JSON.stringify(obj), "utf8");
  const enc = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: enc.toString("base64")
  });
}

function decryptJson(payloadStr, fallback) {
  try {
    const parsed = JSON.parse(payloadStr);
    const key = getSecretKey();
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(parsed.iv, "base64"));
    decipher.setAuthTag(Buffer.from(parsed.tag, "base64"));
    const plain = Buffer.concat([decipher.update(Buffer.from(parsed.data, "base64")), decipher.final()]);
    return JSON.parse(plain.toString("utf8"));
  } catch {
    return fallback;
  }
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function readLatestData(keyPrefix, tmpFile) {
  if (isBlobConfigured()) {
    const { blobs } = await list({ prefix: keyPrefix });
    if (!blobs || blobs.length === 0) return null;
    blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    const res = await fetch(blobs[0].url, { cache: "no-store" });
    if (!res.ok) return null;
    return await res.text();
  }
  const full = path.join(TMP_ROOT, tmpFile);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, "utf8");
}

async function writeVersionedData(keyPrefix, tmpFile, content, contentType = "application/json") {
  if (isBlobConfigured()) {
    const existing = await list({ prefix: keyPrefix });
    const blob = await put(`${keyPrefix}v.json`, content, {
      access: "public",
      contentType,
      addRandomSuffix: true
    });
    if (existing && existing.blobs && existing.blobs.length > 0) {
      const oldUrls = existing.blobs.map((b) => b.url).filter((u) => u !== blob.url);
      if (oldUrls.length > 0) del(oldUrls).catch(() => {});
    }
    return blob;
  }
  ensureDir(TMP_ROOT);
  fs.writeFileSync(path.join(TMP_ROOT, tmpFile), content, "utf8");
  return { url: null };
}

async function getMenuData() {
  try {
    const raw = await readLatestData(`${DATA_PREFIX}menu/`, "menu.json");
    if (raw) return JSON.parse(raw);
  } catch {
    // Fall back to bundled menu snapshot
  }
  const bundled = JSON.parse(JSON.stringify(BUNDLED_MENU));
  try {
    if (isBlobConfigured()) {
      await writeVersionedData(`${DATA_PREFIX}menu/`, "menu.json", JSON.stringify(bundled));
    }
  } catch {
    // Non-fatal warm cache error
  }
  return bundled;
}

async function saveMenuData(menuObj) {
  await writeVersionedData(`${DATA_PREFIX}menu/`, "menu.json", JSON.stringify(menuObj));
}

async function getOrders() {
  const raw = await readLatestData(`${DATA_PREFIX}orders/`, "orders.json");
  if (!raw) return [];
  return decryptJson(raw, []);
}

async function saveOrders(orders) {
  await writeVersionedData(`${DATA_PREFIX}orders/`, "orders.json", encryptJson(orders));
}

async function getInquiries() {
  const raw = await readLatestData(`${DATA_PREFIX}inquiries/`, "inquiries.json");
  if (!raw) return [];
  return decryptJson(raw, []);
}

async function saveInquiries(inquiries) {
  await writeVersionedData(`${DATA_PREFIX}inquiries/`, "inquiries.json", encryptJson(inquiries));
}

function computeSaltedHash(salt, password) {
  return crypto.createHash("sha256").update(`${salt}:${password}`).digest("base64");
}

async function getRoleAuth(role) {
  const cfg = ROLE_CONFIG[role];
  const raw = await readLatestData(cfg.blobPrefix, cfg.tmpFile);
  if (raw) {
    const dec = decryptJson(raw, null);
    if (dec && dec.salt && dec.passwordHash) return dec;
  }
  if (process.env[cfg.saltEnv] && process.env[cfg.hashEnv]) {
    return {
      salt: process.env[cfg.saltEnv],
      passwordHash: process.env[cfg.hashEnv]
    };
  }
  // Initialize deterministic fallback hash from default password if no env/stored credential exists yet
  const fallbackSalt = `dd-init-${role}-salt`;
  return {
    salt: fallbackSalt,
    passwordHash: computeSaltedHash(fallbackSalt, cfg.defaultPassword)
  };
}

async function saveRoleAuth(role, authObj) {
  const cfg = ROLE_CONFIG[role];
  await writeVersionedData(cfg.blobPrefix, cfg.tmpFile, encryptJson(authObj));
}

function signToken(role) {
  const exp = Date.now() + 8 * 60 * 60 * 1000;
  const nonce = crypto.randomBytes(16).toString("hex");
  const payload = Buffer.from(JSON.stringify({ role, exp, nonce })).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecretKey()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token, expectedRole) {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = crypto.createHmac("sha256", getSecretKey()).update(payload).digest("base64url");
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return (
      parsed.role === expectedRole &&
      typeof parsed.exp === "number" &&
      Date.now() < parsed.exp
    );
  } catch {
    return false;
  }
}

function extractToken(req, role) {
  const cfg = ROLE_CONFIG[role];
  const hdr = req.headers[cfg.headerName];
  if (hdr) return String(hdr);
  const cookie = req.headers.cookie || "";
  for (const part of cookie.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === cfg.cookieName) return decodeURIComponent(rest.join("="));
  }
  return "";
}

function formatIstDateTime(date) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(date) + " IST";
  } catch {
    return date.toISOString();
  }
}

function applyCorsHeaders(req, res) {
  const origin = req.headers.origin || "";
  const allowed =
    /^https:\/\/([a-z0-9-]+\.)?desianddelicious\.com$/i.test(origin) ||
    /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin) ||
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  if (allowed) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Admin-Token, X-Super-Token");
}

function sendJson(res, status, data, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  for (const [k, v] of Object.entries(extraHeaders)) {
    res.setHeader(k, v);
  }
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body || "{}");
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 6 * 1024 * 1024) throw new Error("Payload exceeds 6 MB limit.");
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function getBundledImagesList() {
  return BUNDLED_IMAGE_FILES.map((name) => ({
    name,
    path: `assets/images/${name}`,
    sizeKB: 75,
    width: 680,
    height: 510
  }));
}

async function listAllImages() {
  const bundled = getBundledImagesList();
  let uploaded = [];
  if (isBlobConfigured()) {
    const blobList = await list({ prefix: UPLOADS_PREFIX });
    uploaded = (blobList.blobs || []).map((b) => ({
      name: b.pathname.replace(UPLOADS_PREFIX, ""),
      path: b.url,
      sizeKB: Math.round((b.size / 1024) * 10) / 10,
      width: 800,
      height: 600
    }));
  } else if (fs.existsSync(TMP_UPLOADS_DIR)) {
    uploaded = fs.readdirSync(TMP_UPLOADS_DIR).map((name) => {
      const stat = fs.statSync(path.join(TMP_UPLOADS_DIR, name));
      return {
        name,
        path: `/api/uploads?file=${encodeURIComponent(name)}`,
        sizeKB: Math.round((stat.size / 1024) * 10) / 10,
        width: 800,
        height: 600
      };
    });
  }
  return [...uploaded, ...bundled];
}

async function handleRoleAuthLifecycle(req, res, routePath, method, role, prefix) {
  const cfg = ROLE_CONFIG[role];
  if (routePath === `${prefix}/login` && method === "POST") {
    const body = await readBody(req);
    const password = String(body.password || "");
    if (!password) return sendJson(res, 400, { error: "Password is required." });

    const auth = await getRoleAuth(role);
    const computed = computeSaltedHash(auth.salt, password);
    if (
      auth.passwordHash &&
      computed.length === auth.passwordHash.length &&
      crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(auth.passwordHash))
    ) {
      const token = signToken(role);
      return sendJson(
        res,
        200,
        { authenticated: true, role, token },
        { "Set-Cookie": `${cfg.cookieName}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800` }
      );
    }
    return sendJson(res, 401, { error: "Incorrect private password." });
  }

  if (routePath === `${prefix}/logout` && method === "POST") {
    return sendJson(
      res,
      200,
      { authenticated: false },
      { "Set-Cookie": `${cfg.cookieName}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
    );
  }

  if (routePath === `${prefix}/session` && method === "GET") {
    return sendJson(res, 200, { authenticated: verifyToken(extractToken(req, role), role), role });
  }

  return null;
}

async function handleRoleChangePassword(req, res, role) {
  const body = await readBody(req);
  const current = String(body.currentPassword || "");
  const next = String(body.newPassword || "");
  if (next.length < 6) {
    return sendJson(res, 400, { error: "New password must be at least 6 characters." });
  }
  const auth = await getRoleAuth(role);
  const currentHash = computeSaltedHash(auth.salt, current);
  if (currentHash.length !== auth.passwordHash.length || !crypto.timingSafeEqual(Buffer.from(currentHash), Buffer.from(auth.passwordHash))) {
    return sendJson(res, 403, { error: "Current password is incorrect." });
  }
  const newSalt = crypto.randomBytes(16).toString("base64");
  const newHash = computeSaltedHash(newSalt, next);
  await saveRoleAuth(role, { salt: newSalt, passwordHash: newHash, updatedAt: new Date().toISOString() });
  return sendJson(res, 200, { ok: true, message: "Password updated successfully." });
}

module.exports = async (req, res) => {
  try {
    const urlObj = new URL(req.url, "https://localhost");
    const routeParam = urlObj.searchParams.get("route");
    const routePath = routeParam
      ? `/api/${routeParam.replace(/^\/+/, "")}`
      : urlObj.pathname;
    const method = (req.method || "GET").toUpperCase();
    applyCorsHeaders(req, res);

    if (method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }

    // --- PUBLIC ROUTES ---
    if (routePath === "/api/health" && method === "GET") {
      const menu = await getMenuData();
      return sendJson(res, 200, {
        status: "ok",
        service: "Desi & Delicious Vercel Cloud API",
        categoriesCount: menu.categories.length,
        menuCount: menu.items.length,
        freeDeliveryThreshold: menu.config.freeDeliveryThreshold,
        blobConnected: isBlobConfigured(),
        storageMode: getStorageMode(),
        timestamp: new Date().toISOString()
      });
    }

    if (routePath === "/api/uploads" && method === "GET") {
      const rawFile = path.basename(String(urlObj.searchParams.get("file") || ""));
      if (!rawFile) return sendJson(res, 400, { error: "Missing file name." });
      const target = path.join(TMP_UPLOADS_DIR, rawFile);
      if (!fs.existsSync(target)) return sendJson(res, 404, { error: "Uploaded image not found." });
      const ext = path.extname(rawFile).toLowerCase();
      const mimeMap = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
      res.statusCode = 200;
      res.setHeader("Content-Type", mimeMap[ext] || "application/octet-stream");
      res.setHeader("Cache-Control", "public, max-age=3600");
      res.end(fs.readFileSync(target));
      return;
    }

    if (routePath === "/api/menu" && method === "GET") {
      const menu = await getMenuData();
      const cat = urlObj.searchParams.get("category");
      const q = (urlObj.searchParams.get("q") || "").trim().toLowerCase();
      if (!cat && !q) {
        return sendJson(res, 200, menu);
      }
      const filtered = menu.items.filter((it) => {
        const okCat = !cat || cat === "all" || it.categoryId === cat;
        const okQ = !q || it.name.toLowerCase().includes(q) || (it.description || "").toLowerCase().includes(q);
        return okCat && okQ;
      });
      return sendJson(res, 200, { categories: menu.categories, items: filtered, count: filtered.length });
    }

    if (routePath === "/api/orders" && method === "GET") {
      const id = urlObj.searchParams.get("id");
      const orders = await getOrders();
      if (id) {
        const found = orders.find((o) => o.orderId === id);
        return found ? sendJson(res, 200, found) : sendJson(res, 404, { error: "Order reference not found." });
      }
      return sendJson(res, 200, { count: orders.length });
    }

    if (routePath === "/api/orders" && method === "POST") {
      const body = await readBody(req);
      const customerName = String(body.customerName || "").trim();
      const customerPhone = String(body.customerPhone || "").replace(/[^0-9]/g, "");
      const deliveryAddress = String(body.deliveryAddress || "").trim();
      const notes = String(body.notes || "").trim();

      if (customerName.length < 2) return sendJson(res, 400, { error: "Please enter your full name." });
      if (customerPhone.length < 10 || customerPhone.length > 12) return sendJson(res, 400, { error: "Please enter a valid 10-digit mobile number." });
      if (!Array.isArray(body.items) || body.items.length === 0) return sendJson(res, 400, { error: "Your order basket is empty." });

      const menu = await getMenuData();
      const lookup = new Map(menu.items.map((i) => [i.id, i]));
      const verifiedItems = [];
      let subtotal = 0;

      for (const reqItem of body.items) {
        const item = lookup.get(String(reqItem.itemId));
        if (!item) return sendJson(res, 400, { error: `Unknown menu item: ${reqItem.itemId}` });
        const qty = Number(reqItem.qty);
        if (!Number.isInteger(qty) || qty < 1 || qty > 50) return sendJson(res, 400, { error: `Invalid quantity for ${item.name}` });

        let size = null;
        let unitPrice = 0;
        if (item.sizes && typeof item.sizes === "object" && Object.keys(item.sizes).length > 0) {
          const sizeKeys = Object.keys(item.sizes);
          const reqSizeRaw = String(reqItem.size || sizeKeys[0]).trim();
          const matchedKey = sizeKeys.find((k) => k.toLowerCase() === reqSizeRaw.toLowerCase());
          if (!matchedKey) return sendJson(res, 400, { error: `Invalid portion/size for ${item.name}.` });
          size = matchedKey;
          unitPrice = Number(item.sizes[matchedKey]);
        } else {
          unitPrice = Number(item.price);
        }
        const lineTotal = unitPrice * qty;
        subtotal += lineTotal;
        verifiedItems.push({ itemId: item.id, name: item.name, size, qty, unitPrice, lineTotal, mrpBased: Boolean(item.mrpBased || item.priceDisplay === "MRP") });
      }

      const now = new Date();
      const stamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
      const rand = Math.floor(1000 + Math.random() * 9000);
      const threshold = Number(menu.config.freeDeliveryThreshold || 150);
      const freeDelivery = subtotal >= threshold;
      const deliveryCharge = freeDelivery ? 0 : Number(menu.config.deliveryFee ?? 20);
      const total = subtotal + deliveryCharge;

      const orderRecord = {
        orderId: `DD-${stamp}-${rand}`,
        status: "Pending Kitchen Confirmation",
        customerName,
        customerPhone,
        deliveryAddress,
        notes,
        items: verifiedItems,
        subtotal,
        deliveryCharge,
        total,
        freeDelivery,
        storageMode: getStorageMode(),
        createdAt: now.toISOString(),
        createdAtDisplay: formatIstDateTime(now)
      };

      const orders = await getOrders();
      orders.push(orderRecord);
      await saveOrders(orders);
      return sendJson(res, 201, orderRecord);
    }

    if (routePath === "/api/inquiries" && method === "POST") {
      const body = await readBody(req);
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").replace(/[^0-9]/g, "");
      const message = String(body.message || "").trim();
      if (name.length < 2 || phone.length < 10 || message.length < 3) {
        return sendJson(res, 400, { error: "Please provide name, 10-digit phone, and message." });
      }
      const now = new Date();
      const inqRecord = {
        inquiryId: `INQ-${Date.now()}`,
        name,
        phone,
        message,
        createdAt: now.toISOString(),
        createdAtDisplay: formatIstDateTime(now)
      };
      const inqs = await getInquiries();
      inqs.push(inqRecord);
      await saveInquiries(inqs);
      return sendJson(res, 201, inqRecord);
    }

    // --- ADMIN AUTH & PROTECTED ROUTES (ORDER HISTORY & ORDER CANCELLATION ONLY) ---
    if (routePath.startsWith("/api/admin/")) {
      const authHandled = await handleRoleAuthLifecycle(req, res, routePath, method, "admin", "/api/admin");
      if (authHandled !== null) return authHandled;

      if (!verifyToken(extractToken(req, "admin"), "admin")) {
        return sendJson(res, 401, { error: "Admin authentication required." });
      }

      if (routePath === "/api/admin/overview" && method === "GET") {
        const orders = await getOrders();
        return sendJson(res, 200, {
          orders,
          blobConnected: isBlobConfigured(),
          storageMode: getStorageMode()
        });
      }

      if (routePath === "/api/admin/orders" && method === "PUT") {
        const body = await readBody(req);
        const orders = await getOrders();
        const nextStatus = String(body.status || "").trim();
        const cancelReason = body.cancelReason ? String(body.cancelReason).trim() : "";
        let updatedOrder = null;
        for (const o of orders) {
          if (o.orderId === body.orderId) {
            o.status = nextStatus;
            if (nextStatus === "Cancelled") {
              const now = new Date();
              o.cancelledAt = now.toISOString();
              o.cancelledAtDisplay = formatIstDateTime(now);
              if (cancelReason) o.cancelReason = cancelReason;
            }
            updatedOrder = o;
          }
        }
        if (!updatedOrder) return sendJson(res, 404, { error: "Order not found." });
        await saveOrders(orders);
        return sendJson(res, 200, { ok: true, order: updatedOrder });
      }

      return sendJson(res, 404, { error: "Admin endpoint not found." });
    }

    // --- SUPER ADMIN AUTH & PROTECTED ROUTES (LOGO, MENU, PDF IMPORT, PHOTOS, GALLERY, THEME, ADMIN PASSWORD) ---
    if (routePath.startsWith("/api/super-admin/")) {
      const authHandled = await handleRoleAuthLifecycle(req, res, routePath, method, "super", "/api/super-admin");
      if (authHandled !== null) return authHandled;

      if (!verifyToken(extractToken(req, "super"), "super")) {
        return sendJson(res, 401, { error: "Super Admin authentication required." });
      }

      if (routePath === "/api/super-admin/change-password" && method === "POST") {
        return await handleRoleChangePassword(req, res, "super");
      }

      if (routePath === "/api/super-admin/change-admin-password" && method === "POST") {
        const body = await readBody(req);
        const next = String(body.newPassword || "");
        if (next.length < 6) {
          return sendJson(res, 400, { error: "New Admin password must be at least 6 characters." });
        }
        const newSalt = crypto.randomBytes(16).toString("base64");
        const newHash = computeSaltedHash(newSalt, next);
        await saveRoleAuth("admin", { salt: newSalt, passwordHash: newHash, updatedAt: new Date().toISOString() });
        return sendJson(res, 200, { ok: true, message: "Admin panel password updated by Super Admin." });
      }

      if (routePath === "/api/super-admin/inquiries" && method === "DELETE") {
        const id = urlObj.searchParams.get("id");
        const inqs = (await getInquiries()).filter((q) => q.inquiryId !== id);
        await saveInquiries(inqs);
        return sendJson(res, 200, { ok: true });
      }

      if (routePath === "/api/super-admin/overview" && method === "GET") {
        const [menu, orders, inquiries, images] = await Promise.all([
          getMenuData(),
          getOrders(),
          getInquiries(),
          listAllImages()
        ]);
        return sendJson(res, 200, {
          menu,
          orders,
          inquiries,
          images,
          imageCount: images.length,
          blobConnected: isBlobConfigured(),
          storageMode: getStorageMode()
        });
      }

      if (routePath === "/api/super-admin/images" && method === "GET") {
        const images = await listAllImages();
        return sendJson(res, 200, { images });
      }

      if (routePath === "/api/super-admin/upload-image" && method === "POST") {
        const body = await readBody(req);
        const rawName = String(body.filename || "");
        const dataUrl = String(body.dataUrl || "");
        const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
        if (!rawName || !match) return sendJson(res, 400, { error: "Valid JPG, PNG, or WEBP image data is required." });

        const ext = match[1] === "jpeg" ? "jpg" : match[1];
        const buf = Buffer.from(match[2], "base64");
        if (buf.length < 100 || buf.length > 4 * 1024 * 1024) {
          return sendJson(res, 400, { error: "Image must be under 4 MB." });
        }
        const stem = path.basename(rawName, path.extname(rawName)).replace(/[^a-zA-Z0-9_-]/g, "-").replace(/^-+|-+$/g, "").toLowerCase() || "dish-photo";
        const safeName = `${stem}-${Date.now()}.${ext}`;

        if (isBlobConfigured()) {
          const blob = await put(`${UPLOADS_PREFIX}${safeName}`, buf, {
            access: "public",
            contentType: `image/${match[1] === "jpg" ? "jpeg" : match[1]}`
          });
          return sendJson(res, 201, {
            name: safeName,
            path: blob.url,
            sizeKB: Math.round((buf.length / 1024) * 10) / 10
          });
        }

        ensureDir(TMP_UPLOADS_DIR);
        fs.writeFileSync(path.join(TMP_UPLOADS_DIR, safeName), buf);
        return sendJson(res, 201, {
          name: safeName,
          path: `/api/uploads?file=${encodeURIComponent(safeName)}`,
          sizeKB: Math.round((buf.length / 1024) * 10) / 10
        });
      }

      if (routePath === "/api/super-admin/menu/item" && (method === "POST" || method === "PUT")) {
        const body = await readBody(req);
        const name = String(body.name || "").trim();
        const categoryId = String(body.categoryId || "").trim();
        const image = String(body.image || "").trim();
        const description = body.description ? String(body.description).trim() : undefined;
        if (name.length < 2 || !categoryId || !image) {
          return sendJson(res, 400, { error: "Dish name, category, and image are required." });
        }
        const cleanSizes = {};
        if (body.sizes && typeof body.sizes === "object") {
          for (const [k, v] of Object.entries(body.sizes)) {
            const num = Number(v);
            if (num > 0) cleanSizes[String(k).trim()] = num;
          }
        }
        const hasSizes = Object.keys(cleanSizes).length > 0;
        const newItem = {
          id: body.id ? String(body.id) : `dish-${Date.now()}`,
          categoryId,
          name
        };
        if (description) newItem.description = description;
        if (body.popular) newItem.popular = true;
        if (hasSizes) {
          newItem.sizes = cleanSizes;
        } else {
          const p = Number(body.price);
          if (!(p > 0)) return sendJson(res, 400, { error: "Price must be greater than 0." });
          newItem.price = p;
        }
        newItem.image = image;

        const menu = await getMenuData();
        const idx = menu.items.findIndex((i) => i.id === newItem.id);
        const updated = idx >= 0;
        if (updated) menu.items[idx] = newItem;
        else menu.items.push(newItem);
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true, item: newItem, updated });
      }

      if (routePath === "/api/super-admin/menu/bulk" && method === "PUT") {
        const body = await readBody(req);
        if (!Array.isArray(body.items) || body.items.length === 0) {
          return sendJson(res, 400, { error: "At least one parsed dish item is required." });
        }
        const menu = await getMenuData();
        if (Array.isArray(body.categories) && body.categories.length > 0) {
          menu.categories = body.categories;
        }
        menu.items = body.items;
        if (Array.isArray(body.specialDishIds)) menu.specialDishIds = body.specialDishIds;
        if (Array.isArray(body.cravings) && body.cravings.length > 0) menu.cravings = body.cravings;
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true, itemsCount: menu.items.length, categoriesCount: menu.categories.length });
      }

      if (routePath === "/api/super-admin/menu/item" && method === "DELETE") {
        const id = urlObj.searchParams.get("id");
        if (!id) return sendJson(res, 400, { error: "Missing item id." });
        const menu = await getMenuData();
        menu.items = menu.items.filter((i) => i.id !== id);
        menu.specialDishIds = (menu.specialDishIds || []).filter((sid) => sid !== id);
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true, deletedId: id });
      }

      if (routePath === "/api/super-admin/menu/category" && method === "POST") {
        const body = await readBody(req);
        const name = String(body.name || "").trim();
        if (name.length < 2) return sendJson(res, 400, { error: "Category name required." });
        const id = body.id ? String(body.id).trim() : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const shortDesc = body.shortDesc ? String(body.shortDesc).trim() : "Fresh 100% pure vegetarian selections";
        const image = body.image ? String(body.image).trim() : "assets/images/dish-thali-special.jpg";

        const menu = await getMenuData();
        const idx = menu.categories.findIndex((c) => c.id === id);
        if (idx >= 0) menu.categories[idx] = { id, name, shortDesc, image };
        else menu.categories.push({ id, name, shortDesc, image });
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true, categoryId: id });
      }

      if (routePath === "/api/super-admin/menu/category" && method === "DELETE") {
        const id = urlObj.searchParams.get("id");
        const menu = await getMenuData();
        if (menu.items.some((i) => i.categoryId === id)) {
          return sendJson(res, 400, { error: "Move or delete dishes in this category before deleting it." });
        }
        menu.categories = menu.categories.filter((c) => c.id !== id);
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true });
      }

      if (routePath === "/api/super-admin/config" && method === "PUT") {
        const body = await readBody(req);
        const menu = await getMenuData();
        if (body.brandName) menu.config.brandName = String(body.brandName);
        if (body.tagline) menu.config.tagline = String(body.tagline);
        if (body.subtitle) menu.config.subtitle = String(body.subtitle);
        if (body.logo) menu.config.logo = String(body.logo).trim();
        if (body.hours) menu.config.hours = String(body.hours);
        if (body.freeDeliveryThreshold !== undefined) menu.config.freeDeliveryThreshold = Number(body.freeDeliveryThreshold);
        if (body.address) menu.config.location.fullAddress = String(body.address);
        if (body.phone1) {
          const raw1 = String(body.phone1).replace(/[^0-9]/g, "");
          menu.config.phones[0] = { display: String(body.phone1), raw: raw1, whatsapp: `91${raw1}` };
        }
        if (body.phone2) {
          const raw2 = String(body.phone2).replace(/[^0-9]/g, "");
          menu.config.phones[1] = { display: String(body.phone2), raw: raw2, whatsapp: `91${raw2}` };
        }
        if (body.instagramHandle) {
          const clean = String(body.instagramHandle).replace(/^@/, "");
          menu.config.instagram = { handle: `@${clean}`, url: `https://www.instagram.com/${clean}/` };
        }
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true, config: menu.config });
      }

      if (routePath === "/api/super-admin/theme" && method === "PUT") {
        const body = await readBody(req);
        const menu = await getMenuData();
        const nextTheme = Object.assign({}, menu.config.theme || {});
        for (const k of THEME_KEYS) {
          if (body[k] !== undefined) {
            const v = String(body[k]).trim();
            if (!HEX_COLOR_RE.test(v)) {
              return sendJson(res, 400, { error: `Invalid hex color for ${k}` });
            }
            nextTheme[k] = v;
          }
        }
        menu.config.theme = nextTheme;
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true, theme: nextTheme });
      }

      if (routePath === "/api/super-admin/hero" && method === "PUT") {
        const body = await readBody(req);
        const menu = await getMenuData();
        menu.heroSlides = Array.isArray(body.heroSlides) ? body.heroSlides : [];
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true });
      }

      if (routePath === "/api/super-admin/specials" && method === "PUT") {
        const body = await readBody(req);
        const menu = await getMenuData();
        menu.specialDishIds = Array.isArray(body.specialDishIds) ? body.specialDishIds : [];
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true });
      }

      if (routePath === "/api/super-admin/gallery" && method === "PUT") {
        const body = await readBody(req);
        const menu = await getMenuData();
        menu.gallery = Array.isArray(body.gallery) ? body.gallery : [];
        await saveMenuData(menu);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: "Super Admin endpoint not found." });
    }

    return sendJson(res, 404, { error: "API route not found." });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || "Internal Server Error" });
  }
};
