/*
 * Mini sistema de estado — reemplaza a flutter_riverpod.
 *  - StateNotifier: valor + suscriptores (StateNotifierProvider)
 *  - AsyncProvider: AsyncValue {loading|data|error} con refresh()
 *    (FutureProvider / AsyncNotifierProvider). Al refrescar mantiene el
 *    dato previo visible, igual que `when()` con skipLoadingOnRefresh.
 */
window.Lummy = window.Lummy || {};

(function () {
  class StateNotifier {
    constructor(initial) { this._state = initial; this._subs = new Set(); }
    get state() { return this._state; }
    set state(v) { this._state = v; this._subs.forEach((fn) => fn(v)); }
    listen(fn) { this._subs.add(fn); return () => this._subs.delete(fn); }
  }

  class AsyncProvider extends StateNotifier {
    constructor(fetcher) {
      super({ status: "idle", value: undefined, error: undefined });
      this._fetcher = fetcher;
      this._inflight = null;
    }
    get valueOrNull() { return this.state.value === undefined ? null : this.state.value; }
    /** Lee (y carga si hace falta) — equivale a ref.watch */
    ensure() { if (this.state.status === "idle") this.refresh(); return this.state; }
    refresh() {
      const prev = this.state;
      this.state = { status: prev.value !== undefined ? "refreshing" : "loading", value: prev.value, error: undefined };
      const p = (this._inflight = this._fetcher()
        .then((value) => { if (this._inflight === p) this.state = { status: "data", value, error: undefined }; return value; })
        .catch((error) => { if (this._inflight === p) this.state = { status: "error", value: undefined, error }; }));
      return p;
    }
    /** AsyncValue.guard: pone loading y luego data/error */
    async guard(fn) {
      this.state = { status: "loading", value: undefined, error: undefined };
      try { this.state = { status: "data", value: await fn(), error: undefined }; }
      catch (error) { this.state = { status: "error", value: undefined, error }; }
    }
    setData(value) { this.state = { status: "data", value, error: undefined }; }
    invalidate() { this._inflight = null; this.state = { status: "idle", value: undefined, error: undefined }; }
    /** when({loading, error, data}) */
    when(handlers) {
      const s = this.state;
      if ((s.status === "data" || s.status === "refreshing") && s.value !== undefined) return handlers.data(s.value);
      if (s.status === "error") return handlers.error(s.error);
      return handlers.loading();
    }
  }

  Lummy.State = { StateNotifier, AsyncProvider };
})();
