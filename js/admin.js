(function () {
  "use strict";

  const TOKEN_KEY = "dd_admin_session_token";
  const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const OFFICIAL_SITE_URL = isLocalHost ? "index.html" : "https://www.desianddelicious.com/";

  const admState = {
    token: sessionStorage.getItem(TOKEN_KEY) || "",
    orders: [],
    storageMode: ""
  };

  const els = {
    loginScreen: document.getElementById("loginScreen"),
    adminDashboard: document.getElementById("adminDashboard"),
    adminLoginForm: document.getElementById("adminLoginForm"),
    adminPasswordInput: document.getElementById("adminPasswordInput"),
    togglePwVis: document.getElementById("togglePwVis"),
    loginErrorMsg: document.getElementById("loginErrorMsg"),
    loginSubmitBtn: document.getElementById("loginSubmitBtn"),
    loginSiteLink: document.getElementById("loginSiteLink"),
    headerSiteLink: document.getElementById("headerSiteLink"),
    logoutBtn: document.getElementById("logoutBtn"),
    refreshAdminBtn: document.getElementById("refreshAdminBtn"),
    storageBanner: document.getElementById("storageBanner"),
    overviewStats: document.getElementById("overviewStats"),
    admOrderSearch: document.getElementById("admOrderSearch"),
    admOrderStatusFilter: document.getElementById("admOrderStatusFilter"),
    ordersCountBadge: document.getElementById("ordersCountBadge"),
    admOrdersContainer: document.getElementById("admOrdersContainer"),
    admToast: document.getElementById("admToast")
  };

  if (els.loginSiteLink) els.loginSiteLink.href = OFFICIAL_SITE_URL;
  if (els.headerSiteLink) els.headerSiteLink.href = OFFICIAL_SITE_URL;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatOrderDateTime(order) {
    if (order.createdAtDisplay) return order.createdAtDisplay;
    if (!order.createdAt) return "—";
    try {
      return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(new Date(order.createdAt)) + " IST";
    } catch {
      return String(order.createdAt).slice(0, 19).replace("T", " ");
    }
  }

  let toastTimer = null;
  function toast(msg) {
    els.admToast.textContent = msg;
    els.admToast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.admToast.classList.remove("is-visible"), 2600);
  }

  async function api(url, opts = {}) {
    const headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {});
    if (admState.token) headers["X-Admin-Token"] = admState.token;
    const res = await fetch(url, Object.assign({}, opts, { headers }));
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && url !== "/api/admin/login") {
      showLogin();
      throw new Error("Session expired. Please unlock again.");
    }
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  function showLogin() {
    admState.token = "";
    sessionStorage.removeItem(TOKEN_KEY);
    els.adminDashboard.hidden = true;
    els.loginScreen.hidden = false;
  }

  function showDashboard() {
    els.loginScreen.hidden = true;
    els.adminDashboard.hidden = false;
  }

  async function checkSession() {
    if (window.location.protocol === "file:") {
      els.loginErrorMsg.textContent = "Please open via https://www.desianddelicious.com/admin or http://localhost:5500/admin.";
      els.loginErrorMsg.hidden = false;
      return;
    }
    try {
      const res = await api("/api/admin/session");
      if (res.authenticated) {
        showDashboard();
        await loadOrdersData();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  async function loadOrdersData() {
    const overview = await api("/api/admin/overview");
    admState.orders = (overview.orders || []).slice().reverse();
    admState.storageMode = overview.storageMode || "";
    renderStorageNotice();
    renderStats();
    renderOrderHistory();
  }

  function renderStorageNotice() {
    if (!els.storageBanner) return;
    if (admState.storageMode === "ephemeral-tmp") {
      els.storageBanner.innerHTML =
        `<strong>Notice (Temporary Cloud Storage):</strong> Vercel Blob (<code>BLOB_READ_WRITE_TOKEN</code>) is not connected yet. Connect Vercel Blob in Vercel Storage so order history persists across cold restarts.`;
      els.storageBanner.hidden = false;
    } else {
      els.storageBanner.hidden = true;
    }
  }

  function renderStats() {
    const pending = admState.orders.filter((o) => o.status && o.status !== "Completed" && o.status !== "Cancelled").length;
    const completed = admState.orders.filter((o) => o.status === "Completed").length;
    const cancelled = admState.orders.filter((o) => o.status === "Cancelled").length;

    els.overviewStats.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Orders</div><div class="stat-value">${admState.orders.length}</div></div>
      <div class="stat-card"><div class="stat-label">Active Orders</div><div class="stat-value">${pending}</div></div>
      <div class="stat-card"><div class="stat-label">Completed</div><div class="stat-value">${completed}</div></div>
      <div class="stat-card"><div class="stat-label">Cancelled</div><div class="stat-value" style="color:var(--danger);">${cancelled}</div></div>
    `;
  }

  function renderOrderHistory() {
    const q = (els.admOrderSearch?.value || "").trim().toLowerCase();
    const stFilter = els.admOrderStatusFilter?.value || "all";

    const filtered = admState.orders.filter((o) => {
      if (stFilter !== "all" && o.status !== stFilter) return false;
      if (!q) return true;
      return (
        String(o.orderId || "").toLowerCase().includes(q) ||
        String(o.customerName || "").toLowerCase().includes(q) ||
        String(o.customerPhone || "").toLowerCase().includes(q) ||
        String(o.deliveryAddress || "").toLowerCase().includes(q)
      );
    });

    if (els.ordersCountBadge) {
      els.ordersCountBadge.textContent = `Showing ${filtered.length} of ${admState.orders.length} orders`;
    }

    if (filtered.length === 0) {
      els.admOrdersContainer.innerHTML = `<p style="color:var(--text-muted); margin:0;">No orders found.</p>`;
      return;
    }

    const statuses = ["Pending Kitchen Confirmation", "Preparing", "Out for Delivery", "Completed", "Cancelled"];
    els.admOrdersContainer.innerHTML = `
      <table class="adm-table">
        <thead>
          <tr><th>Order ID</th><th>Date &amp; Time</th><th>Customer &amp; Phone</th><th>Items</th><th>Total</th><th>Status &amp; Cancellation</th></tr>
        </thead>
        <tbody>
          ${filtered.map((o) => {
            const isCancelled = o.status === "Cancelled";
            const isCompleted = o.status === "Completed";
            return `
              <tr style="${isCancelled ? "opacity:0.78; background:#FEF2F2;" : ""}">
                <td>
                  <strong>${esc(o.orderId)}</strong>
                  ${isCancelled && o.cancelledAtDisplay ? `<div style="font-size:0.7rem;color:var(--danger);">Cancelled: ${esc(o.cancelledAtDisplay)}</div>` : ""}
                </td>
                <td style="font-size:0.78rem; color:var(--text-muted); white-space:nowrap;">${esc(formatOrderDateTime(o))}</td>
                <td>
                  <strong>${esc(o.customerName)}</strong><br />
                  <a href="tel:${esc(o.customerPhone)}" style="color:var(--navy); font-weight:600; font-size:0.82rem;">${esc(o.customerPhone)}</a>
                  ${o.deliveryAddress ? `<div style="font-size:0.74rem;color:var(--text-muted);">${esc(o.deliveryAddress)}</div>` : ""}
                  ${o.notes ? `<div style="font-size:0.72rem;color:var(--gold-deep);">Note: ${esc(o.notes)}</div>` : ""}
                  ${o.cancelReason ? `<div style="font-size:0.72rem;color:var(--danger);">Reason: ${esc(o.cancelReason)}</div>` : ""}
                </td>
                <td style="font-size:0.78rem;">
                  ${(o.items || []).map((i) => `${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ""} &times; ${i.qty} (${i.mrpBased ? "MRP" : `₹${esc(i.lineTotal)}`})`).join("<br />")}
                </td>
                <td>
                  <strong>₹${esc(o.total ?? o.subtotal)}</strong>
                  <div style="font-size:0.72rem;color:${o.freeDelivery ? "var(--veg-green)" : "var(--gold-deep)"};">${o.freeDelivery ? "Free Delivery" : `+ ₹${esc(o.deliveryCharge ?? 20)} Delivery`}</div>
                </td>
                <td>
                  <div style="display:flex; flex-direction:column; gap:0.45rem; min-width:190px;">
                    <select class="adm-select" data-order-status="${esc(o.orderId)}">
                      ${statuses.map((st) => `<option value="${esc(st)}" ${o.status === st ? "selected" : ""}>${esc(st)}</option>`).join("")}
                    </select>
                    ${(!isCancelled && !isCompleted)
                      ? `<button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-cancel-order="${esc(o.orderId)}">Cancel Order</button>`
                      : ""}
                  </div>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;
  }

  function bindEvents() {
    els.togglePwVis.addEventListener("click", () => {
      const hidden = els.adminPasswordInput.type === "password";
      els.adminPasswordInput.type = hidden ? "text" : "password";
      els.togglePwVis.textContent = hidden ? "Hide" : "Show";
    });

    els.adminLoginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      els.loginErrorMsg.hidden = true;
      els.loginSubmitBtn.disabled = true;
      els.loginSubmitBtn.textContent = "Verifying...";
      try {
        const res = await api("/api/admin/login", {
          method: "POST",
          body: JSON.stringify({ password: els.adminPasswordInput.value })
        });
        admState.token = res.token;
        sessionStorage.setItem(TOKEN_KEY, res.token);
        els.adminPasswordInput.value = "";
        showDashboard();
        await loadOrdersData();
        toast("Order Desk unlocked");
      } catch (err) {
        els.loginErrorMsg.textContent = err.message || "Invalid password.";
        els.loginErrorMsg.hidden = false;
      } finally {
        els.loginSubmitBtn.disabled = false;
        els.loginSubmitBtn.textContent = "Unlock Order Desk";
      }
    });

    els.logoutBtn.addEventListener("click", async () => {
      await api("/api/admin/logout", { method: "POST" }).catch(() => {});
      showLogin();
    });

    els.refreshAdminBtn.addEventListener("click", async () => {
      await loadOrdersData();
      toast("Order history refreshed");
    });

    els.admOrderSearch?.addEventListener("input", renderOrderHistory);
    els.admOrderStatusFilter?.addEventListener("change", renderOrderHistory);

    document.addEventListener("change", async (e) => {
      const sel = e.target.closest("[data-order-status]");
      if (sel) {
        await api("/api/admin/orders", {
          method: "PUT",
          body: JSON.stringify({ orderId: sel.getAttribute("data-order-status"), status: sel.value })
        });
        await loadOrdersData();
        toast("Order status updated");
      }
    });

    document.addEventListener("click", async (e) => {
      const cancelBtn = e.target.closest("[data-cancel-order]");
      if (cancelBtn) {
        const oid = cancelBtn.getAttribute("data-cancel-order");
        const reason = window.prompt(`Cancel order #${oid}? Optional cancellation reason:`, "Cancelled by admin");
        if (reason === null) return;
        await api("/api/admin/orders", {
          method: "PUT",
          body: JSON.stringify({
            orderId: oid,
            status: "Cancelled",
            cancelReason: reason.trim()
          })
        });
        await loadOrdersData();
        toast(`Order #${oid} cancelled`);
      }
    });
  }

  bindEvents();
  checkSession();
})();
