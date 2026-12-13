/*
 * Servidor simulado — equivale al backend FastAPI (`apps/api_server`).
 *
 * Expone los mismos endpoints bajo /api/v1 con los mismos contratos JSON:
 *   POST /auth/register · POST /auth/login · POST /auth/refresh · POST /auth/logout
 *   GET/PUT /users/me · POST /users/me/avatar
 *   POST /challenge/start · POST /challenge/{id}/answer · POST /challenge/{id}/finish
 *   GET /leaderboard · GET /leaderboard/me
 *   POST /analytics/test-attempt · GET /analytics/export
 *   GET /health
 *
 * Los servicios (AuthService, XPService, ChallengeService) replican la lógica
 * de dominio del backend: XP +5/-5, niveles por level_rules, piso
 * antifrustración (RF-015), ledger de XP, ranking por XP y rotación temática.
 */
window.Lummy = window.Lummy || {};

(function () {
  const { uuid, nowIso, dayKey } = Lummy.DB;

  // ── Configuración (equivale a .env) ───────────────────────────────────
  Lummy.MOCK_CONFIG = Object.assign(
    {
      networkLatencyMs: [150, 450],
      aiTransientFailureRate: 0, // p. ej. 0.3 para probar reintentos con backoff
      SECRET_KEY: "lummy_mock_secret",
      ACCESS_TOKEN_EXPIRE_MINUTES: 60 * 24,
      REFRESH_TOKEN_EXPIRE_DAYS: 7,
    },
    Lummy.MOCK_CONFIG || {}
  );
  const CFG = Lummy.MOCK_CONFIG;

  const XP_PER_CORRECT = 5;
  const XP_PER_WRONG = 5;
  const RECENT_TOPICS_WINDOW = 15;

  class APIException extends Error {
    constructor(code, message, status = 400, details = {}) {
      super(message);
      this.code = code;
      this.status = status;
      this.details = details;
    }
  }
  class ValidationError extends Error {
    constructor(detail) {
      super("validation");
      this.detail = detail;
    }
  }

  // ── JWT simulado (jwt_service.py) ─────────────────────────────────────
  const b64 = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const unb64 = (s) => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
  function sign(str) {
    let h = 2166136261;
    const s = str + CFG.SECRET_KEY;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h.toString(36);
  }
  function encodeToken(payload) {
    const head = b64({ alg: "HS256", typ: "JWT" });
    const body = b64(payload);
    return `${head}.${body}.${sign(head + "." + body)}`;
  }
  function decodeToken(token) {
    try {
      const [h, b, s] = token.split(".");
      if (sign(h + "." + b) !== s) return null;
      const payload = unb64(b);
      if (payload.exp * 1000 < Date.now()) return null;
      return payload;
    } catch (_) { return null; }
  }
  const createAccessToken = (data) =>
    encodeToken({ ...data, exp: Math.floor(Date.now() / 1000) + CFG.ACCESS_TOKEN_EXPIRE_MINUTES * 60, type: "access" });
  const createRefreshToken = (data) =>
    encodeToken({ ...data, exp: Math.floor(Date.now() / 1000) + CFG.REFRESH_TOKEN_EXPIRE_DAYS * 86400, type: "refresh", jti: uuid() });

  // ── Validación tipo Pydantic ─────────────────────────────────────────
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function requireFields(body, fields) {
    const missing = fields.filter((f) => body[f] === undefined || body[f] === null);
    if (missing.length) throw new ValidationError(missing.map((f) => ({ type: "missing", loc: ["body", f], msg: "Field required" })));
  }
  function validateEmail(email) {
    if (!EMAIL_RE.test(String(email || "").trim()))
      throw new ValidationError([{ type: "value_error", loc: ["body", "email"], msg: "value is not a valid email address: The email address is not valid. It must have exactly one @-sign." }]);
  }

  // ── Helpers de "consultas" ────────────────────────────────────────────
  const db = () => Lummy.DB.load();
  const commit = () => Lummy.DB.save();
  const profileOf = (userId) => db().user_profiles.find((p) => p.user_id === userId);

  function logEvent(userId, sessionId, eventType, payload = {}) {
    // RF-020: registro de eventos de aprendizaje
    db().learning_event_log.push({ id: uuid(), user_id: userId, session_id: sessionId, event_type: eventType, event_payload: payload, created_at: nowIso() });
  }

  // ── XPService (gamification/domain/services/xp_service.py) ────────────
  const XPService = {
    getLevelForXp(xpTotal) {
      const rule = db().level_rules.filter((r) => r.is_active && r.xp_min <= xpTotal).sort((a, b) => b.level_id - a.level_id)[0];
      return rule ? rule.level_id : 1;
    },
    getFloorXp(levelId) {
      const rule = db().level_rules.find((r) => r.level_id === levelId);
      return rule ? rule.xp_min : 0;
    },
    getOrCreateProfile(userId) {
      let p = profileOf(userId);
      if (!p) {
        p = { user_id: userId, display_name: userId.slice(0, 8), title: "Explorador Novato", avatar_url: null, xp_total: 0, current_level_id: 1, accuracy_global: 0, total_answered: 0, total_correct: 0, current_streak: 0, last_activity_date: null, dark_mode: false, created_at: nowIso(), updated_at: nowIso() };
        db().user_profiles.push(p);
      }
      return p;
    },
    effectiveStreak(p) {
      if (!p.last_activity_date) return 0;
      const today = dayKey(new Date());
      const yesterday = dayKey(Lummy.DB.daysAgo(1));
      return p.last_activity_date === today || p.last_activity_date === yesterday ? p.current_streak : 0;
    },
    touchStreak(p) {
      const today = dayKey(new Date());
      const yesterday = dayKey(Lummy.DB.daysAgo(1));
      if (p.last_activity_date === today) return;
      p.current_streak = p.last_activity_date === yesterday ? p.current_streak + 1 : 1;
      p.last_activity_date = today;
    },
    applySessionXp({ userId, xpGained, xpLost, correctAnswers, totalQuestions, challengeSessionId }) {
      const profile = this.getOrCreateProfile(userId);
      const xpBefore = profile.xp_total;
      const levelBefore = profile.current_level_id;
      const xpDelta = xpGained - xpLost;
      const xpAfterRaw = xpBefore + xpDelta;

      // RF-015 Piso antifrustración: no bajar del XP mínimo del nivel consolidado
      const floorXp = this.getFloorXp(levelBefore);
      let floorApplied = false;
      let xpAfterFloor;
      if (xpAfterRaw < floorXp) { xpAfterFloor = floorXp; floorApplied = true; }
      else xpAfterFloor = Math.max(0, xpAfterRaw);
      const xpAfterFinal = xpAfterFloor;

      const levelAfter = this.getLevelForXp(xpAfterFinal);
      const levelUp = levelAfter > levelBefore;

      profile.xp_total = xpAfterFinal;
      profile.current_level_id = levelAfter;
      profile.total_answered += totalQuestions;
      profile.total_correct += correctAnswers;
      if (profile.total_answered > 0)
        profile.accuracy_global = Math.round((profile.total_correct / profile.total_answered) * 10000) / 100;
      profile.updated_at = nowIso();
      this.touchStreak(profile);

      const ledger = db().xp_ledger;
      const base = { user_id: userId, session_id: challengeSessionId, created_at: nowIso() };
      if (xpGained > 0) ledger.push({ ...base, id: uuid(), entry_type: "GAIN", xp_amount: xpGained, balance_before: xpBefore, balance_after: xpAfterFinal, reason: "challenge_correct_answers" });
      if (xpLost > 0) ledger.push({ ...base, id: uuid(), entry_type: "LOSS", xp_amount: -xpLost, balance_before: xpBefore, balance_after: xpAfterFinal, reason: "challenge_wrong_answers" });
      if (floorApplied) ledger.push({ ...base, id: uuid(), entry_type: "FLOOR_PROTECTION", xp_amount: xpAfterFloor - xpAfterRaw, balance_before: Math.max(0, xpAfterRaw), balance_after: xpAfterFloor, reason: `floor_protection_level_${levelBefore}` });

      return { xp_before: xpBefore, xp_gained: xpGained, xp_lost: xpLost, xp_delta: xpDelta, xp_after_raw: xpAfterRaw, xp_after_floor: xpAfterFloor, xp_after_final: xpAfterFinal, level_before: levelBefore, level_after: levelAfter, level_up: levelUp, floor_applied: floorApplied };
    },
    rankOf(p) {
      return db().user_profiles.filter((x) => x.xp_total > p.xp_total).length + 1;
    },
  };

  // ── AuthService (identity_access/domain/services/auth_service.py) ─────
  const AuthService = {
    register(body) {
      requireFields(body, ["email", "password", "full_name"]);
      validateEmail(body.email);
      if (String(body.password).length > 50)
        throw new ValidationError([{ type: "string_too_long", loc: ["body", "password"], msg: "String should have at most 50 characters" }]);
      const email = String(body.email).trim();
      if (db().users.some((u) => u.email.toLowerCase() === email.toLowerCase())) // CITEXT
        throw new APIException("EMAIL_IN_USE", "El correo electrónico ya está registrado", 400);

      const id = uuid();
      const user = { id, email, password_hash: Lummy.DB.hashPassword(body.password), full_name: body.full_name, is_active: true, created_at: nowIso(), updated_at: nowIso(), last_login_at: null };
      db().users.push(user);
      db().user_profiles.push({
        user_id: id, display_name: Lummy.DB.displayNameFor(body.full_name, id), title: "Explorador Novato", avatar_url: null,
        xp_total: 0, current_level_id: 1, accuracy_global: 0, total_answered: 0, total_correct: 0, current_streak: 0, last_activity_date: null, dark_mode: false, created_at: nowIso(), updated_at: nowIso(),
      });
      commit();
      return { id, email: user.email, full_name: user.full_name, is_active: true };
    },
    login(body, meta) {
      requireFields(body, ["email", "password"]);
      validateEmail(body.email);
      const user = db().users.find((u) => u.email.toLowerCase() === String(body.email).trim().toLowerCase());
      if (!user || user.password_hash !== Lummy.DB.hashPassword(body.password))
        throw new APIException("INVALID_CREDENTIALS", "Credenciales incorrectas", 401);
      if (!user.is_active) throw new APIException("USER_INACTIVE", "Usuario inactivo", 403);
      user.last_login_at = nowIso();

      const access = createAccessToken({ sub: user.id, email: user.email, role: "student" });
      const refresh = createRefreshToken({ sub: user.id, email: user.email });
      // RF-003: registrar la sesión del dispositivo para poder revocarla
      db().user_auth_sessions.push({ id: uuid(), user_id: user.id, refresh_token_hash: sign(refresh), device_info: meta.userAgent, ip_address: "127.0.0.1", issued_at: nowIso(), expires_at: new Date(Date.now() + CFG.REFRESH_TOKEN_EXPIRE_DAYS * 864e5).toISOString(), revoked_at: null, is_revoked: false });
      commit();
      return { access_token: access, refresh_token: refresh, token_type: "bearer", expires_in: CFG.ACCESS_TOKEN_EXPIRE_MINUTES * 60 };
    },
    refresh(body) {
      requireFields(body, ["refresh_token"]);
      const payload = decodeToken(body.refresh_token);
      const sess = db().user_auth_sessions.find((s) => s.refresh_token_hash === sign(body.refresh_token));
      if (!payload || payload.type !== "refresh" || !sess || sess.is_revoked)
        throw new APIException("INVALID_TOKEN", "Refresh token inválido o expirado", 401);
      return { access_token: createAccessToken({ sub: payload.sub, email: payload.email, role: "student" }), token_type: "bearer", expires_in: CFG.ACCESS_TOKEN_EXPIRE_MINUTES * 60 };
    },
    logout(userId) {
      db().user_auth_sessions.filter((s) => s.user_id === userId && !s.is_revoked).forEach((s) => { s.is_revoked = true; s.revoked_at = nowIso(); });
      commit();
      return { message: "Sesión cerrada correctamente" };
    },
  };

  // ── UsersService (identity_access/infrastructure/api/routes.py) ───────
  const UsersService = {
    me(userId) {
      const user = db().users.find((u) => u.id === userId);
      if (!user) throw new APIException("NOT_FOUND", "Usuario no encontrado", 404);
      const p = XPService.getOrCreateProfile(user.id);
      const currentXpMin = XPService.getFloorXp(p.current_level_id);
      let nextXpMin = XPService.getFloorXp(p.current_level_id + 1);
      if (nextXpMin === 0) nextXpMin = currentXpMin; // nivel máximo
      return {
        id: user.id, email: user.email, full_name: user.full_name,
        display_name: p.display_name, title: p.title, avatar_url: p.avatar_url,
        xp_total: p.xp_total, current_level_id: p.current_level_id, accuracy_global: Number(p.accuracy_global),
        current_level_xp_min: currentXpMin, next_level_xp_min: nextXpMin,
        total_answered: p.total_answered, rank_position: XPService.rankOf(p),
        current_streak: XPService.effectiveStreak(p),
      };
    },
    update(userId, body) {
      const p = profileOf(userId);
      if (!p) throw new APIException("NOT_FOUND", "Perfil no encontrado", 404);
      const errs = [];
      if (body.display_name != null && (body.display_name.length < 3 || body.display_name.length > 50))
        errs.push({ type: "string_too_short", loc: ["body", "display_name"], msg: "String should have at least 3 characters" });
      if (body.title != null && (body.title.length < 2 || body.title.length > 50))
        errs.push({ type: "string_too_short", loc: ["body", "title"], msg: "String should have at least 2 characters" });
      if (errs.length) throw new ValidationError(errs);
      if (body.display_name && db().user_profiles.some((x) => x.user_id !== userId && x.display_name === body.display_name))
        throw new APIException("DISPLAY_NAME_IN_USE", "Ese nombre de usuario ya está en uso", 409);
      if (body.display_name) p.display_name = body.display_name;
      if (body.title) p.title = body.title;
      p.updated_at = nowIso();
      commit();
      return this.me(userId);
    },
    uploadAvatar(userId, file) {
      const p = profileOf(userId);
      if (!p) throw new APIException("NOT_FOUND", "Perfil no encontrado", 404);
      if (!file || !file.dataUrl) throw new APIException("UPLOAD_ERROR", "Error al subir imagen: archivo vacío", 500);
      // En el real se sube a Cloudinary (folder lummy_avatars); aquí se guarda como data URL
      p.avatar_url = file.dataUrl;
      commit();
      return { avatar_url: p.avatar_url };
    },
  };

  // ── ChallengeService (learning_session/domain/services/challenge_service.py)
  const ChallengeService = {
    fetchRecent(userId) {
      const d = db();
      const answers = d.session_answers.filter((a) => a.user_id === userId).sort((a, b) => b.answered_at.localeCompare(a.answered_at)).slice(0, RECENT_TOPICS_WINDOW);
      const topics = new Set();
      const stems = [];
      answers.forEach((a) => {
        const sq = d.session_questions.find((x) => x.id === a.session_question_id);
        if (!sq) return;
        const t = d.question_topics.find((x) => x.id === sq.topic_id);
        if (t) topics.add(t.topic_name);
        const q = d.questions.find((x) => x.id === sq.question_id);
        if (q) stems.push(q.stem);
      });
      // además, todas las preguntas ya vistas por el usuario (para no repetir enunciados)
      d.session_answers.filter((a) => a.user_id === userId).forEach((a) => {
        const sq = d.session_questions.find((x) => x.id === a.session_question_id);
        const q = sq && d.questions.find((x) => x.id === sq.question_id);
        if (q) stems.push(q.stem);
      });
      return { topics: [...topics], stems };
    },
    resolveTopicId(topicName) {
      const d = db();
      const existing = d.question_topics.find((t) => t.topic_name.toLowerCase() === topicName.toLowerCase());
      if (existing) return existing.id;
      const id = ++d._seq.question_topics;
      d.question_topics.push({ id, topic_key: topicName.toLowerCase().replace(/ /g, "_").replace(/[()]/g, ""), topic_name: topicName, description: `Tema generado automáticamente por IA: ${topicName}`, is_active: true, created_at: nowIso() });
      return id;
    },
    async start(userId) {
      const recent = this.fetchRecent(userId);
      let questionsData;
      try {
        questionsData = await Lummy.AIClient.generateQuestions("intermedio", userId, recent.topics, recent.stems);
      } catch (e) {
        throw new APIException("AI_ERROR", `No se pudieron generar las preguntas: ${e.message}`, 502);
      }
      const d = db();
      const profile = XPService.getOrCreateProfile(userId);
      const sessionId = uuid();
      d.challenge_sessions.push({
        id: sessionId, user_id: userId, level_id_at_start: profile.current_level_id, status: "IN_PROGRESS",
        total_questions: questionsData.length, answered_questions: 0, correct_answers: 0, wrong_answers: 0, xp_delta: 0,
        accuracy_session: null, started_xp: profile.xp_total, ended_xp: null, started_at: nowIso(), finished_at: null, duration_seconds: null,
        generation_context: { difficulty: "intermedio", recent_topics: recent.topics }, generation_meta: { model: Lummy.AIClient.MODEL },
      });

      const dto = [];
      questionsData.forEach((q, idx) => {
        const questionId = uuid();
        const topicId = this.resolveTopicId(q.topic || "Historia Regional de Ayacucho");
        d.questions.push({ id: questionId, topic_id: topicId, difficulty: 2, stem: q.text, explanation: q.explanation, source_type: "AI", source_ref: null, language_code: "es-PE", content_hash: uuid().replace(/-/g, ""), is_active: true, created_at: nowIso() });
        const formatted = [];
        q.options.forEach((opt, i) => {
          d.question_options.push({ id: uuid(), question_id: questionId, option_key: opt.id, option_text: opt.text, is_correct: opt.id === q.correct_option_id, position: i + 1, created_at: nowIso() });
          formatted.push({ key: opt.id, text: opt.text });
        });
        const sqId = uuid();
        d.session_questions.push({ id: sqId, session_id: sessionId, question_id: questionId, order_in_session: idx + 1, difficulty_at_delivery: 2, topic_id: topicId, delivered_at: nowIso() });
        dto.push({ session_question_id: sqId, order: idx + 1, difficulty: 2, stem: q.text, options: formatted });
      });
      logEvent(userId, sessionId, "SESSION_STARTED", { total_questions: dto.length });
      commit();
      return { session_id: sessionId, total_questions: dto.length, questions: dto };
    },
    answer(sessionId, userId, body) {
      requireFields(body, ["session_question_id", "selected_option_key"]);
      const d = db();
      const session = d.challenge_sessions.find((s) => s.id === sessionId && s.user_id === userId);
      if (!session) throw new APIException("NOT_FOUND", "Reto no encontrado", 404);
      if (session.status !== "IN_PROGRESS") throw new APIException("INVALID_SESSION", "Sesión inválida o ya finalizada", 400);
      const sq = d.session_questions.find((x) => x.id === body.session_question_id && x.session_id === sessionId);
      if (!sq) throw new APIException("NOT_FOUND", "Pregunta no encontrada en este reto", 404);
      if (d.session_answers.some((a) => a.session_question_id === sq.id))
        throw new APIException("ALREADY_ANSWERED", "La pregunta ya fue respondida", 400);
      const options = d.question_options.filter((o) => o.question_id === sq.question_id);
      const correct = options.find((o) => o.is_correct);
      if (!correct) throw new APIException("INTERNAL_ERROR", "Opciones corruptas", 500);

      const isCorrect = body.selected_option_key === correct.option_key;
      d.session_answers.push({ id: uuid(), session_question_id: sq.id, session_id: sessionId, user_id: userId, selected_option_key: body.selected_option_key, is_correct: isCorrect, response_time_ms: body.response_time_ms || 0, answered_at: nowIso(), feedback_payload: null });
      session.answered_questions += 1;
      const question = d.questions.find((q) => q.id === sq.question_id);
      logEvent(userId, sessionId, "QUESTION_ANSWERED", { session_question_id: sq.id, is_correct: isCorrect, response_time_ms: body.response_time_ms || 0 });
      commit();

      const wrongCount = d.session_answers.filter((a) => a.session_id === sessionId && !a.is_correct).length;
      return {
        is_correct: isCorrect,
        correct_option_key: correct.option_key,
        xp_awarded: isCorrect ? XP_PER_CORRECT : -XP_PER_WRONG,
        feedback: question ? question.explanation : "",
        lives_remaining: Math.max(0, 3 - wrongCount),
      };
    },
    finish(sessionId, userId) {
      const d = db();
      const session = d.challenge_sessions.find((s) => s.id === sessionId && s.user_id === userId);
      if (!session || session.status !== "IN_PROGRESS") throw new APIException("INVALID_SESSION", "Sesión inválida o ya finalizada", 400);
      const answers = d.session_answers.filter((a) => a.session_id === sessionId);
      const correctAnswers = answers.filter((a) => a.is_correct).length;
      const wrongAnswers = answers.length - correctAnswers;
      const xpGained = correctAnswers * XP_PER_CORRECT;
      const xpLost = wrongAnswers * XP_PER_WRONG;

      const r = XPService.applySessionXp({ userId, xpGained, xpLost, correctAnswers, totalQuestions: session.total_questions, challengeSessionId: sessionId });

      session.status = "FINISHED";
      session.correct_answers = correctAnswers;
      session.wrong_answers = wrongAnswers;
      session.xp_delta = r.xp_delta;
      session.accuracy_session = session.total_questions ? Math.round((correctAnswers / session.total_questions) * 10000) / 100 : 0;
      session.ended_xp = r.xp_after_final;
      session.finished_at = nowIso();
      session.duration_seconds = Math.round((Date.now() - new Date(session.started_at).getTime()) / 1000);
      d.session_results.push({ session_id: sessionId, xp_before: r.xp_before, xp_gained: xpGained, xp_lost: xpLost, xp_after_raw: r.xp_after_raw, xp_after_floor: r.xp_after_floor, xp_after_final: r.xp_after_final, level_before: r.level_before, level_after: r.level_after, level_up: r.level_up, floor_applied: r.floor_applied, computed_at: nowIso() });
      logEvent(userId, sessionId, "SESSION_FINISHED", { correct_answers: correctAnswers, wrong_answers: wrongAnswers, xp_delta: r.xp_delta });
      commit();

      return {
        session_id: sessionId, correct_answers: correctAnswers, wrong_answers: wrongAnswers,
        xp_gained: xpGained, xp_lost: xpLost, xp_delta: r.xp_delta, level_up: r.level_up, floor_applied: r.floor_applied,
        new_xp_total: r.xp_after_final, new_level_id: r.level_after,
      };
    },
  };

  // ── Leaderboard ───────────────────────────────────────────────────────
  const LeaderboardService = {
    list(query) {
      const page = Math.max(1, parseInt(query.page || 1, 10));
      const limit = Math.min(100, Math.max(1, parseInt(query.limit || 20, 10)));
      const all = [...db().user_profiles].sort((a, b) => b.xp_total - a.xp_total);
      const totalPages = Math.max(1, Math.ceil(all.length / limit));
      const offset = (page - 1) * limit;
      const items = all.slice(offset, offset + limit).map((p, i) => ({
        rank_position: offset + i + 1, user_id: p.user_id, display_name: p.display_name, title: p.title, avatar_url: p.avatar_url,
        xp_total: p.xp_total, level_id: p.current_level_id, accuracy_global: Number(p.accuracy_global),
      }));
      return { page, total_pages: totalPages, items };
    },
    me(userId) {
      const p = profileOf(userId);
      if (!p) return { rank_position: 0, xp_total: 0, level_id: 1 };
      return { rank_position: XPService.rankOf(p), xp_total: p.xp_total, level_id: p.current_level_id };
    },
  };

  // ── Analytics & Research (RF-022 / RF-023) ────────────────────────────
  const AnalyticsService = {
    testAttempt(userId, body) {
      requireFields(body, ["test_type", "score", "total_questions", "duration_seconds"]);
      if (!["PRE_TEST", "POST_TEST"].includes(body.test_type))
        throw new APIException("INVALID_TEST_TYPE", "test_type debe ser PRE_TEST o POST_TEST", 400);
      const now = nowIso();
      const attempt = {
        id: uuid(), user_id: userId, test_type: body.test_type, score: body.score, total_questions: body.total_questions,
        score_percent: body.total_questions > 0 ? Math.round((body.score / body.total_questions) * 10000) / 100 : 0,
        started_at: now, finished_at: now, duration_seconds: body.duration_seconds, metadata: body.metadata || {},
      };
      db().prepost_test_attempts.push(attempt);
      commit();
      return { id: attempt.id };
    },
    export() {
      const data = db().prepost_test_attempts.map((a) => ({
        user_id: "anon_" + sign(a.user_id), // dataset anonimizado
        test_type: a.test_type, score: a.score, total_questions: a.total_questions, score_percent: a.score_percent,
        duration_seconds: a.duration_seconds, finished_at: a.finished_at,
      }));
      return { data, total: data.length };
    },
  };

  // ── Dependencia get_current_user ──────────────────────────────────────
  function currentUser(headers) {
    const auth = headers.Authorization || headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) throw new APIException("UNAUTHORIZED", "Not authenticated", 401);
    const payload = decodeToken(auth.slice(7));
    if (!payload || payload.type !== "access") throw new APIException("UNAUTHORIZED", "Token inválido o expirado", 401);
    return { user_id: payload.sub, role: payload.role || "student" };
  }

  // ── Router de endpoints ───────────────────────────────────────────────
  const routes = [
    ["GET", /^\/health$/, () => ({ status: "ok", message: "Lummy mock running!" })],
    ["POST", /^\/api\/v1\/auth\/register$/, (r) => AuthService.register(r.body)],
    ["POST", /^\/api\/v1\/auth\/login$/, (r) => AuthService.login(r.body, r.meta)],
    ["POST", /^\/api\/v1\/auth\/refresh$/, (r) => AuthService.refresh(r.body)],
    ["POST", /^\/api\/v1\/auth\/logout$/, (r) => AuthService.logout(currentUser(r.headers).user_id)],
    ["GET", /^\/api\/v1\/users\/me$/, (r) => UsersService.me(currentUser(r.headers).user_id)],
    ["PUT", /^\/api\/v1\/users\/me$/, (r) => UsersService.update(currentUser(r.headers).user_id, r.body)],
    ["POST", /^\/api\/v1\/users\/me\/avatar$/, (r) => UsersService.uploadAvatar(currentUser(r.headers).user_id, r.body && r.body.file)],
    ["POST", /^\/api\/v1\/challenge\/start$/, (r) => ChallengeService.start(currentUser(r.headers).user_id), 201],
    ["POST", /^\/api\/v1\/challenge\/([^/]+)\/answer$/, (r, m) => ChallengeService.answer(m[1], currentUser(r.headers).user_id, r.body)],
    ["POST", /^\/api\/v1\/challenge\/([^/]+)\/finish$/, (r, m) => ChallengeService.finish(m[1], currentUser(r.headers).user_id)],
    ["GET", /^\/api\/v1\/leaderboard$/, (r) => LeaderboardService.list(r.query)],
    ["GET", /^\/api\/v1\/leaderboard\/me$/, (r) => LeaderboardService.me(currentUser(r.headers).user_id)],
    ["POST", /^\/api\/v1\/analytics\/test-attempt$/, (r) => AnalyticsService.testAttempt(currentUser(r.headers).user_id, r.body), 201],
    ["GET", /^\/api\/v1\/analytics\/export$/, (r) => (currentUser(r.headers), AnalyticsService.export())],
  ];

  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

  /** Atiende una petición HTTP simulada. Devuelve { status, data }. */
  async function handle({ method, path, headers = {}, body = null, query = {} }) {
    const [lo, hi] = CFG.networkLatencyMs;
    await sleep(lo + Math.random() * (hi - lo));
    const clean = path.split("?")[0];
    try {
      for (const [m, re, fn, okStatus] of routes) {
        const match = clean.match(re);
        if (m === method && match) {
          const data = await fn({ headers, body: body || {}, query, meta: { userAgent: navigator.userAgent } }, match);
          return { status: okStatus || 200, data: JSON.parse(JSON.stringify(data)) };
        }
      }
      return { status: 404, data: { detail: "Not Found" } };
    } catch (e) {
      if (e instanceof APIException) return { status: e.status, data: { error: { code: e.code, message: e.message, details: e.details } } };
      if (e instanceof ValidationError) return { status: 422, data: { detail: e.detail } };
      console.error(e);
      return { status: 500, data: { error: { code: "INTERNAL_SERVER_ERROR", message: "Ha ocurrido un error inesperado en el servidor.", details: { type: e.name } } } };
    }
  }

  Lummy.MockServer = { handle, decodeToken, services: { AuthService, UsersService, XPService, ChallengeService, LeaderboardService, AnalyticsService } };
})();
