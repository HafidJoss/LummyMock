/*
 * lib/core/router/app_router.dart (go_router) — enrutado por hash (#/ruta).
 *   initialLocation: /dashboard
 *   redirect: sin token → /login ; con token en /login|/register → /dashboard
 *   /challenge se abre sobre el navegador raíz (oculta el shell, que conserva su estado)
 */
window.Lummy = window.Lummy || {};

(function () {
  const AUTH_ROUTES = ["/login", "/register"];
  const TOP_ROUTES = { "/login": "login", "/register": "register", "/challenge": "challenge" };

  let app = null;
  let shell = null;
  let top = null; // { path, page }
  let current = null;

  function redirect(path) {
    const token = Lummy.Http.SecureStorage.readSync("access_token");
    const isAuthRoute = AUTH_ROUTES.includes(path);
    if (!token && !isAuthRoute) return "/login";
    if (token && isAuthRoute) return "/dashboard";
    return null;
  }

  function normalize(path) {
    if (!path || path === "/") return "/dashboard";
    if (TOP_ROUTES[path] || Lummy.MainLayout.BRANCHES.some((b) => b.path === path)) return path;
    return "/dashboard";
  }

  function render(path) {
    const target = redirect(path);
    if (target && target !== path) return go(target);
    current = path;

    // Cerrar cualquier página "top" previa
    if (top && top.path !== path) {
      top.page.dispose && top.page.dispose();
      top.page.el.remove();
      top = null;
    }
    // Overlays abiertos (bottom sheets) se cierran al navegar
    document.querySelectorAll(".sheet-overlay").forEach((o) => o.remove());

    if (TOP_ROUTES[path]) {
      if (AUTH_ROUTES.includes(path) && shell) { shell.dispose(); shell.el.remove(); shell = null; }
      if (!top) {
        const page = Lummy.Pages[TOP_ROUTES[path]]();
        top = { path, page };
        app.appendChild(page.el);
      }
      if (shell) shell.el.hidden = true;
      Lummy.UI.positionSnackBarHost();
      return;
    }

    if (!shell) {
      shell = Lummy.MainLayout();
      app.insertBefore(shell.el, app.firstChild);
    }
    shell.el.hidden = false;
    shell.showBranch(path);
    Lummy.UI.positionSnackBarHost();
  }

  function setHash(path, replace) {
    const url = "#" + path;
    if (replace) history.replaceState(null, "", url);
    else history.pushState(null, "", url);
  }

  /** context.go — reemplaza la ubicación actual */
  function go(path) {
    path = normalize(path);
    if (path === current) return;
    setHash(path, true);
    render(path);
  }
  /** context.push — apila (el botón "atrás" del navegador vuelve) */
  function push(path) {
    path = normalize(path);
    if (path === current) return;
    setHash(path, false);
    render(path);
  }

  function start(root) {
    app = root;
    window.addEventListener("popstate", () => render(normalize(location.hash.slice(1))));
    const initial = normalize(location.hash.slice(1));
    setHash(initial, true);
    render(initial);
  }

  Lummy.Router = { start, go, push, get location() { return current; } };
})();
