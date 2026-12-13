/*
 * lib/main.dart — punto de entrada.
 */
window.Lummy = window.Lummy || {};

(function () {
  function main() {
    Lummy.DB.load(); // crea y siembra la BD simulada si no existe
    Lummy.Router.start(document.getElementById("app"));
  }

  // Utilidades de desarrollo desde la consola del navegador
  window.LummyMock = {
    /** Borra todos los datos simulados y vuelve a sembrar */
    reset() {
      Lummy.DB.reset();
      localStorage.removeItem("lummy_secure_access_token");
      localStorage.removeItem("lummy_secure_refresh_token");
      location.hash = "#/login";
      location.reload();
    },
    /** Acceso directo a la base de datos simulada */
    db: () => Lummy.DB.load(),
    /** Llama a cualquier endpoint: LummyMock.api('GET', '/leaderboard') */
    api: (method, path, data) => Lummy.Http[method.toLowerCase()](path, method === "GET" ? { queryParameters: data } : { data }).then((r) => r.data),
    /** Servicio de analíticas (pre-test / post-test / exportación) */
    analytics: Lummy.Data.AnalyticsService,
    config: Lummy.MOCK_CONFIG,
    demo: { email: Lummy.DB.DEMO_USER.email, password: Lummy.DB.DEMO_USER.password },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", main);
  else main();
})();
