(function () {
  "use strict";

  const TOKEN_KEY = "dd_admin_session_token";
  const admState = {
    token: sessionStorage.getItem(TOKEN_KEY) || "",
    orders: [],
    inquiries: [],
    storageMode: "",
    blobConnected: false,
    activeTab: "overview"
  };

  const els = {
    loginScreen: document.getElementById("loginScreen"),
    adminDashboard: document.getElementById("adminDashboard"),
    adminLoginForm: document.getElementById("adminLoginForm"),
    adminPasswordInput: document.getElementById("adminPasswordInput"),
    togglePwVis: document.getElementById("togglePwVis"),
    loginErrorMsg: document.getElementById("loginErrorMsg"),
    loginSubmitBtn: document.getElementById("loginSubmitBtn"),
    logoutBtn: document.getElementById("logoutBtn"),
    refreshAdminBtn: document.getElementById("refreshAdminBtn"),
    storageBanner: document.getElementById("storageBanner"),
    overviewStats: document.getElementById("overviewStats"),
    overviewRecentOrders: document.getElementById("overviewRecentOrders"),
    admOrderSearch: document.getElementById("admOrderSearch"),
    admOrderStatusFilter: document.getElementById("admOrderStatusFilter"),
    ordersCountBadge: document.getElementById("ordersCountBadge"),
    admOrdersContainer: document.getElementById("admOrdersContainer"),
    admInquiriesContainer: document.getElementById("admInquiriesContainer"),
    admChangePwForm: document.getElementById("admChangePwForm"),
    admToast: document.getElementById("admToast")
  };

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
      els.loginErrorMsg.textContent = "Please open via http://localhost:5500/admin (run start-server.bat) or your live Vercel URL.";
      els.loginErrorMsg.hidden = false;
      return;
    }
    try {
      const res = await api("/api/admin/session");
      if (res.authenticated) {
        showDashboard();
        await loadAllAdminData();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  async function loadAllAdminData() {
    const overview = await api("/api/admin/overview");
    admState.orders = (overview.orders || []).slice().reverse();
    admState.inquiries = (overview.inquiries || []).slice().reverse();
    admState.storageMode = overview.storageMode || "";
    admState.blobConnected = Boolean(overview.blobConnected);
    renderAll();
  }

  function switchTab(tabName) {
    admState.activeTab = tabName;
    document.querySelectorAll(".admin-tab").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".panel-section").forEach((sec) => {
      sec.hidden = sec.id !== `tab-${tabName}`;
    });
  }

  function renderStorageNotice() {
    if (!els.storageBanner) return;
    if (admState.storageMode === "ephemeral-tmp") {
      els.storageBanner.innerHTML =
        `<strong>Notice (Temporary Cloud Storage):</strong> Vercel Blob is not connected yet (<code>BLOB_READ_WRITE_TOKEN</code> missing). Orders save during active warm instances, but connecting a Vercel Blob store makes order history permanently durable across restarts.`;
      els.storageBanner.hidden = false;
    } else if (admState.storageMode === "vercel-blob") {
      els.storageBanner.innerHTML =
        `<strong>Database Connected:</strong> Vercel Blob encrypted storage is active. All orders and passwords persist durably.`;
      els.storageBanner.hidden = false;
    } else {
      els.storageBanner.hidden = true;
    }
  }

  function renderAll() {
    renderStorageNotice();
    renderOverview();
    renderOrderHistory();
    renderInquiries();
  }

  function renderOverview() {
    const pendingCount = admState.orders.filter((o) => o.status && o.status.includes("Pending")).length;
    const completedCount = admState.orders.filter((o) => o.status === "Completed").length;
    const totalRevenue = admState.orders.reduce((sum, o) => sum + (Number(o.subtotal) || 0), 0);
    const storageLabel = admState.storageMode === "vercel-blob"
      ? "Vercel Blob"
      : admState.storageMode === "local-json"
        ? "Local JSON"
        : "Temporary";

    els.overviewStats.innerHTML = `
      <div class="stat-card"><div class="stat-label">Total Orders</div><div class="stat-value">${admState.orders.length}</div></div>
      <div class="stat-card"><div class="stat-label">Pending Orders</div><div class="stat-value">${pendingCount}</div></div>
      <div class="stat-card"><div class="stat-label">Completed</div><div class="stat-value">${completedCount}</div></div>
      <div class="stat-card"><div class="stat-label">Order Volume</div><div class="stat-value">₹${totalRevenue}</div></div>
      <div class="stat-card"><div class="stat-label">Inquiries</div><div class="stat-value">${admState.inquiries.length}</div></div>
      <div class="stat-card"><div class="stat-label">Database</div><div class="stat-value" style="font-size:1.1rem;">${esc(storageLabel)}</div></div>
    `;

    const recent = admState.orders.slice(0, 6);
    if (recent.length === 0) {
      els.overviewRecentOrders.innerHTML = `<p style="color:var(--text-muted); margin:0;">No customer orders logged yet.</p>`;
      return;
    }
    els.overviewRecentOrders.innerHTML = `
      <table class="adm-table">
        <thead><tr><th>Order ID</th><th>Date &amp; Time</th><th>Customer</th><th>Phone</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          ${recent.map((o) => `
            <tr>
              <td><strong>${esc(o.orderId)}</strong></td>
              <td style="font-size:0.78rem; color:var(--text-muted);">${esc(formatOrderDateTime(o))}</td>
              <td><strong>${esc(o.customerName)}</strong></td>
              <td><a href="tel:${esc(o.customerPhone)}" style="color:var(--navy);font-weight:600;">${esc(o.customerPhone)}</a></td>
              <td><strong>₹${esc(o.subtotal)}</strong></td>
              <td>${esc(o.status)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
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
      els.ordersCountBadge.textContent = `Showing ${filtered.length} of ${admState.orders.length} recorded orders`;
    }

    if (filtered.length === 0) {
      els.admOrdersContainer.innerHTML = `<p style="color:var(--text-muted); margin:0;">No matching orders found.</p>`;
      return;
    }

    const statuses = ["Pending Kitchen Confirmation", "Preparing", "Out for Delivery", "Completed", "Cancelled"];
    els.admOrdersContainer.innerHTML = `
      <table class="adm-table">
        <thead>
          <tr><th>Order ID</th><th>Date &amp; Time</th><th>Customer &amp; Phone</th><th>Items</th><th>Total</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${filtered.map((o) => `
            <tr>
              <td><strong>${esc(o.orderId)}</strong></td>
              <td style="font-size:0.78rem; color:var(--text-muted); white-space:nowrap;">${esc(formatOrderDateTime(o))}</td>
              <td>
                <strong>${esc(o.customerName)}</strong><br />
                <a href="tel:${esc(o.customerPhone)}" style="color:var(--navy); font-weight:600; font-size:0.82rem;">${esc(o.customerPhone)}</a>
                ${o.deliveryAddress ? `<div style="font-size:0.74rem;color:var(--text-muted);">${esc(o.deliveryAddress)}</div>` : ""}
                ${o.notes ? `<div style="font-size:0.72rem;color:var(--gold-deep);">Note: ${esc(o.notes)}</div>` : ""}
              </td>
              <td style="font-size:0.78rem;">
                ${(o.items || []).map((i) => `${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ""} &times; ${i.qty} (₹${esc(i.lineTotal)})`).join("<br />")}
              </td>
              <td>
                <strong>₹${esc(o.subtotal)}</strong>
                <div style="font-size:0.72rem;color:${o.freeDelivery ? "var(--veg-green)" : "var(--text-muted)"};">${o.freeDelivery ? "Free Delivery" : "Standard"}</div>
              </td>
              <td>
                <select class="adm-select" data-order-status="${esc(o.orderId)}" style="min-width:190px;">
                  ${statuses.map((st) => `<option value="${esc(st)}" ${o.status === st ? "selected" : ""}>${esc(st)}</option>`).join("")}
                </select>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  function renderInquiries() {
    if (admState.inquiries.length === 0) {
      els.admInquiriesContainer.innerHTML = `<p style="color:var(--text-muted); margin:0;">No customer inquiries yet.</p>`;
      return;
    }
    els.admInquiriesContainer.innerHTML = `
      <table class="adm-table">
        <thead><tr><th>ID &amp; Time</th><th>Name &amp; Phone</th><th>Message</th><th>Action</th></tr></thead>
        <tbody>
          ${admState.inquiries.map((q) => `
            <tr>
              <td>
                <strong>${esc(q.inquiryId)}</strong>
                <div style="font-size:0.72rem;color:var(--text-muted);">${esc(q.createdAtDisplay || (q.createdAt || "").slice(0, 16).replace("T", " "))}</div>
              </td>
              <td><strong>${esc(q.name)}</strong><br /><span>${esc(q.phone)}</span></td>
              <td>${esc(q.message)}</td>
              <td><button type="button" class="adm-btn adm-btn-danger adm-btn-sm" data-del-inq="${esc(q.inquiryId)}">Dismiss</button></td>
            </tr>
          `).join("")}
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
        await loadAllAdminData();
        toast("Admin Panel unlocked");
      } catch (err) {
        els.loginErrorMsg.textContent = err.message || "Invalid password.";
        els.loginErrorMsg.hidden = false;
      } finally {
        els.loginSubmitBtn.disabled = false;
        els.loginSubmitBtn.textContent = "Unlock Admin Panel";
      }
    });

    els.logoutBtn.addEventListener("click", async () => {
      await api("/api/admin/logout", { method: "POST" }).catch(() => {});
      showLogin();
    });

    els.refreshAdminBtn.addEventListener("click", async () => {
      await loadAllAdminData();
      toast("Order history refreshed");
    });

    document.addEventListener("click", async (e) => {
      const tabBtn = e.target.closest(".admin-tab[data-tab]");
      if (tabBtn) { switchTab(tabBtn.getAttribute("data-tab")); return; }

      const gotoBtn = e.target.closest("[data-goto-tab]");
      if (gotoBtn) { switchTab(gotoBtn.getAttribute("data-goto-tab")); return; }

      const delInq = e.target.closest("[data-del-inq]");
      if (delInq) {
        await api(`/api/admin/inquiries?id=${encodeURIComponent(delInq.getAttribute("data-del-inq"))}`, { method: "DELETE" });
        await loadAllAdminData();
        toast("Inquiry dismissed");
      }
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
        await loadAllAdminData();
        toast("Order status updated");
      }
    });

    els.admChangePwForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const currentPassword = document.getElementById("pwCurrent").value;
      const newPassword = document.getElementById("pwNew").value;
      const confirmPassword = document.getElementById("pwConfirm").value;
      if (newPassword !== confirmPassword) {
        toast("New password and confirmation do not match");
        return;
      }
      try {
        await api("/api/admin/change-password", {
          method: "POST",
          body: JSON.stringify({ currentPassword, newPassword })
        });
        els.admChangePwForm.reset();
        toast("Admin password updated!");
      } catch (err) {
        toast(err.message);
      }
    });
  }

  bindEvents();
  checkSession();
})();
