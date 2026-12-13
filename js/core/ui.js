/*
 * Widgets compartidos: equivalentes a lib/core/widgets/*.dart y a los
 * componentes de Material que usa la app (SnackBar, showGeneralDialog,
 * showModalBottomSheet, CircularProgressIndicator, LinearProgressIndicator).
 */
window.Lummy = window.Lummy || {};

(function () {
  /** h('div', {class:'x', onclick}, child1, 'texto', ...) */
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === "class") el.className = v;
        else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "html") el.innerHTML = v;
        else if (k.startsWith("--")) el.style.setProperty(k, v);
        else el.setAttribute(k, v === true ? "" : v);
      }
    }
    appendChildren(el, children);
    return el;
  }
  function appendChildren(el, children) {
    for (const c of children.flat(Infinity)) {
      if (c === null || c === undefined || c === false) continue;
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
  }

  function icon(name, opts = {}) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "icon" + (opts.class ? " " + opts.class : ""));
    svg.setAttribute("aria-hidden", "true");
    if (opts.size) { svg.style.width = opts.size + "px"; svg.style.height = opts.size + "px"; }
    if (opts.color) svg.style.color = opts.color;
    svg.innerHTML = Lummy.ICON_PATHS[name] || "";
    return svg;
  }

  /** PrimaryButton (primary_button.dart) */
  function PrimaryButton({ text, onPressed, isLoading = false, icon: iconName, backgroundColor, shadowColor, label }) {
    const btn = h("button", { class: "primary-btn", type: "button", "aria-label": label || text });
    if (backgroundColor) btn.style.setProperty("--btn-bg", backgroundColor);
    if (shadowColor) btn.style.setProperty("--btn-shadow", shadowColor);
    if (!onPressed) btn.disabled = true;
    if (isLoading) {
      btn.appendChild(h("div", { class: "spinner small", "--spinner": "#fff" }));
    } else {
      btn.appendChild(h("span", null, text.toUpperCase()));
      if (iconName) btn.appendChild(icon(iconName));
    }
    if (onPressed) btn.addEventListener("click", onPressed);
    return btn;
  }

  const Spinner = (color) => h("div", { class: "spinner", "--spinner": color || "var(--primary)" });

  function LinearProgress(value, { bar, track } = {}) {
    const fill = h("i");
    const wrap = h("div", { class: "linear", role: "progressbar", "aria-valuenow": Math.round(value * 100), "aria-valuemin": 0, "aria-valuemax": 100 }, fill);
    if (bar) wrap.style.setProperty("--bar", bar);
    if (track) wrap.style.setProperty("--track", track);
    fill.style.width = Math.max(0, Math.min(1, value)) * 100 + "%";
    return wrap;
  }

  // ── ScaffoldMessenger ────────────────────────────────────────────────
  let snackTimer = null;
  function showSnackBar({ content, iconName, backgroundColor, duration = 4000 }) {
    const host = document.getElementById("snackbar-host");
    hideSnackBar(true);
    // Como en Scaffold: el SnackBar aparece por encima del bottomNavigationBar
    positionSnackBarHost();
    const bar = h("div", { class: "snackbar", role: "status" }, iconName ? icon(iconName) : null, h("div", { style: { flex: 1 } }, content));
    if (backgroundColor) bar.style.background = backgroundColor;
    host.appendChild(bar);
    requestAnimationFrame(() => requestAnimationFrame(() => bar.classList.add("show")));
    snackTimer = setTimeout(() => hideSnackBar(), duration);
  }
  function positionSnackBarHost() {
    const host = document.getElementById("snackbar-host");
    const screens = [...document.querySelectorAll("#app > .screen")].filter((s) => !s.hidden);
    const topScreen = screens[screens.length - 1];
    const nav = topScreen && topScreen.querySelector(".bottom-nav");
    host.style.bottom = nav ? nav.offsetHeight + "px" : "0";
  }
  function hideSnackBar(immediate) {
    clearTimeout(snackTimer);
    const host = document.getElementById("snackbar-host");
    [...host.children].forEach((b) => {
      if (immediate) return b.remove();
      b.classList.remove("show");
      setTimeout(() => b.remove(), 260);
    });
  }

  // ── showGeneralDialog (con BackdropFilter blur) ──────────────────────
  function showGeneralDialog({ build, barrierDismissible = true }) {
    const app = document.getElementById("app");
    const overlay = h("div", { class: "overlay", role: "dialog", "aria-modal": "true" });
    const barrier = h("div", { class: "barrier" });
    const close = () => {
      overlay.classList.remove("show");
      setTimeout(() => overlay.remove(), 300);
    };
    if (barrierDismissible) barrier.addEventListener("click", close);
    overlay.append(barrier, build(close));
    app.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add("show")));
    return close;
  }

  // ── showModalBottomSheet ─────────────────────────────────────────────
  function showModalBottomSheet({ build }) {
    const app = document.getElementById("app");
    const overlay = h("div", { class: "sheet-overlay" });
    const barrier = h("div", { class: "barrier" });
    const sheet = h("div", { class: "sheet", role: "dialog", "aria-modal": "true" });
    const close = () => {
      overlay.classList.remove("show");
      setTimeout(() => overlay.remove(), 260);
    };
    barrier.addEventListener("click", close);
    sheet.appendChild(build(close));
    overlay.append(barrier, sheet);
    app.appendChild(overlay);
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add("show")));
    return close;
  }

  /** Campo de texto con prefijo/sufijo (inputDecorationTheme) */
  function TextField({ placeholder, type = "text", prefix, obscure = false, value = "", autocomplete, label }) {
    const input = h("input", { type: obscure ? "password" : type, placeholder, autocomplete, "aria-label": label || placeholder });
    input.value = value;
    const wrap = h("div", { class: "field" + (obscure ? " has-suffix" : "") }, prefix ? h("span", { class: "prefix" }, icon(prefix)) : null, input);
    if (obscure) {
      let hidden = true;
      const toggle = h("button", { class: "suffix", type: "button", "aria-label": "Mostrar u ocultar contraseña" }, icon("visibility_off"));
      toggle.addEventListener("click", () => {
        hidden = !hidden;
        input.type = hidden ? "password" : "text";
        toggle.replaceChildren(icon(hidden ? "visibility_off" : "visibility"));
      });
      wrap.appendChild(toggle);
    }
    wrap.input = input;
    return wrap;
  }

  /** Imagen decorativa (logo de Lummy o emoji 3D de assets/emoji) */
  const EMOJI = (name) => `assets/emoji/${name}.png`;
  const LOGO = "assets/images/lummy-logo.png";
  const MASCOT = "assets/images/lummy-mascota.jpg";
  function pic(src, size, alt = "", cls = "") {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.className = "pic" + (cls ? " " + cls : "");
    img.draggable = false;
    if (size) { img.width = size; img.height = size; }
    return img;
  }

  function avatarStyle(url) {
    return url ? { backgroundImage: `url("${url}")` } : {};
  }

  Lummy.UI = { h, icon, PrimaryButton, Spinner, LinearProgress, showSnackBar, hideSnackBar, positionSnackBarHost, showGeneralDialog, showModalBottomSheet, TextField, avatarStyle, pic, EMOJI, LOGO, MASCOT };
})();
