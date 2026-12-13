/*
 * Cliente HTTP — equivalente a lib/core/network/dio_client.dart.
 * En vez de llamar a https://lummy-production.up.railway.app/api/v1,
 * enruta todas las peticiones al servidor simulado (Lummy.MockServer).
 *
 * Interceptores iguales al original:
 *  - onRequest: agrega "Authorization: Bearer <access_token>"
 *  - onError 401: borra tokens y navega a /login
 */
window.Lummy = window.Lummy || {};

(function () {
  // flutter_secure_storage → localStorage
  const SecureStorage = {
    _k: (key) => "lummy_secure_" + key,
    async read(key) { return localStorage.getItem(this._k(key)); },
    async write(key, value) { localStorage.setItem(this._k(key), value); },
    async delete(key) { localStorage.removeItem(this._k(key)); },
    readSync(key) { return localStorage.getItem(this._k(key)); },
  };

  class DioException extends Error {
    constructor(response, message) {
      super(message || `DioException [bad response]: status code ${response.statusCode}`);
      this.response = response;
    }
    toString() { return this.message; }
  }

  const BASE_URL = "/api/v1";

  async function request(method, path, { data, queryParameters } = {}) {
    const headers = { "Content-Type": "application/json" };
    const token = await SecureStorage.read("access_token");
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await Lummy.MockServer.handle({ method, path: BASE_URL + path, headers, body: data, query: queryParameters || {} });
    const response = { statusCode: res.status, data: res.data };
    if (res.status >= 200 && res.status < 300) return response;

    if (res.status === 401) {
      await SecureStorage.delete("access_token");
      await SecureStorage.delete("refresh_token");
      if (Lummy.Router) Lummy.Router.go("/login");
    }
    throw new DioException(response);
  }

  Lummy.Http = {
    SecureStorage,
    DioException,
    get: (p, o) => request("GET", p, o),
    post: (p, o) => request("POST", p, o),
    put: (p, o) => request("PUT", p, o),
  };
})();
