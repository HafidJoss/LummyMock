/*
 * Base de datos simulada (equivale a PostgreSQL en el backend real).
 * Persiste en localStorage con las mismas tablas y columnas del esquema
 * `b168ec3dbe2a_initial_schema` + migraciones posteriores.
 */
window.Lummy = window.Lummy || {};

(function () {
  const STORAGE_KEY = "lummy_mock_db_v1";

  const uuid = () =>
    (crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    }));

  const nowIso = () => new Date().toISOString();
  const dayKey = (d) => {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };
  const daysAgo = (n) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString();
  };

  // Hash de contraseña simulado (en el backend real: bcrypt)
  function hashPassword(pw) {
    let h = 5381;
    const s = "lummy$salt$" + pw;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return "mockbcrypt$" + h.toString(16);
  }

  function emptyDb() {
    return {
      users: [],
      user_auth_sessions: [],
      user_profiles: [],
      level_rules: [],
      xp_ledger: [],
      question_topics: [],
      questions: [],
      question_options: [],
      challenge_sessions: [],
      session_questions: [],
      session_answers: [],
      session_results: [],
      learning_event_log: [],
      prepost_test_attempts: [],
      _seq: { question_topics: 0 },
    };
  }

  // seed_db.py — reglas de nivel 1 a 5
  const LEVEL_RULES = [
    { level_id: 1, xp_min: 0, xp_max: 99, level_up_cost: 100 },
    { level_id: 2, xp_min: 100, xp_max: 249, level_up_cost: 150 },
    { level_id: 3, xp_min: 250, xp_max: 499, level_up_cost: 250 },
    { level_id: 4, xp_min: 500, xp_max: 999, level_up_cost: 500 },
    { level_id: 5, xp_min: 1000, xp_max: 1999, level_up_cost: 1000 },
  ];

  // Jugadores de ejemplo para el leaderboard
  const SEED_PLAYERS = [
    { full_name: "Rosa Quispe", title: "Cronista de Huamanga", xp: 1240, level: 5, answered: 310, correct: 262, streak: 12 },
    { full_name: "Luis Huamán", title: "Guardián de Wari", xp: 865, level: 4, answered: 225, correct: 181, streak: 7 },
    { full_name: "Kusi Palomino", title: "Explorador Novato", xp: 655, level: 4, answered: 190, correct: 144, streak: 4 },
    { full_name: "Diego Cárdenas", title: "Héroe de la Quinua", xp: 480, level: 3, answered: 150, correct: 111, streak: 2 },
    { full_name: "Milagros Pariona", title: "Explorador Novato", xp: 320, level: 3, answered: 110, correct: 79, streak: 5 },
    { full_name: "Jhon Ccanto", title: "Explorador Novato", xp: 210, level: 2, answered: 80, correct: 55, streak: 1 },
    { full_name: "Yesenia Tito", title: "Aprendiz de Retablista", xp: 145, level: 2, answered: 60, correct: 40, streak: 0 },
    { full_name: "Ronald Gutiérrez", title: "Explorador Novato", xp: 90, level: 1, answered: 35, correct: 21, streak: 0 },
    { full_name: "Fiorella Mendoza", title: "Explorador Novato", xp: 40, level: 1, answered: 20, correct: 12, streak: 0 },
  ];

  const DEMO_USER = {
    email: "demo@lummy.pe",
    password: "lummy123",
    full_name: "Estudiante Demo",
    xp: 120, level: 2, answered: 30, correct: 21, streak: 3,
  };

  function displayNameFor(fullName, userId) {
    // auth_service.py: full_name.lower().replace(" ", "_")[:20] + "_" + str(user_id)[:4]
    return fullName.toLowerCase().replace(/ /g, "_").slice(0, 20) + "_" + userId.slice(0, 4);
  }

  function seed(db) {
    db.level_rules = LEVEL_RULES.map((r) => ({ ...r, is_active: true, created_at: nowIso(), updated_at: nowIso() }));

    const all = [...SEED_PLAYERS.map((p) => ({ ...p, email: null, password: "seed" })), DEMO_USER];
    all.forEach((p, i) => {
      const id = uuid();
      const email = p.email || p.full_name.toLowerCase().split(" ").join(".").normalize("NFD").replace(/[̀-ͯ]/g, "") + "@lummy.pe";
      db.users.push({
        id, email, password_hash: hashPassword(p.password), full_name: p.full_name,
        is_active: true, created_at: daysAgo(30 - i), updated_at: nowIso(), last_login_at: null,
      });
      db.user_profiles.push({
        user_id: id,
        display_name: displayNameFor(p.full_name, id),
        title: p.title || "Explorador Novato",
        avatar_url: null,
        xp_total: p.xp,
        current_level_id: p.level,
        accuracy_global: Math.round((p.correct / p.answered) * 10000) / 100,
        total_answered: p.answered,
        total_correct: p.correct,
        current_streak: p.streak,
        last_activity_date: p.streak > 0 ? dayKey(daysAgo(1)) : null, // racha viva si jugó ayer
        dark_mode: false,
        created_at: daysAgo(30 - i),
        updated_at: nowIso(),
      });
    });
    return db;
  }

  let _db = null;

  function load() {
    if (_db) return _db;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) _db = JSON.parse(raw);
    } catch (_) { _db = null; }
    if (!_db) {
      _db = seed(emptyDb());
      save();
    }
    return _db;
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_db)); } catch (_) { /* modo privado: solo en memoria */ }
  }

  function reset() {
    _db = seed(emptyDb());
    save();
    return _db;
  }

  Lummy.DB = { load, save, reset, uuid, nowIso, dayKey, daysAgo, hashPassword, displayNameFor, DEMO_USER, STORAGE_KEY };
})();
