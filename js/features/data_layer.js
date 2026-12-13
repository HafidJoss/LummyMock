/*
 * Capa de datos + providers de cada feature (mismo contrato que Flutter):
 *   features/auth/data/auth_repository.dart
 *   features/auth/presentation/providers/auth_provider.dart
 *   features/dashboard/data/profile_repository.dart  (+ profile_provider)
 *   features/leaderboard/data/leaderboard_repository.dart (+ providers)
 *   features/challenge_session/data/challenge_repository.dart (+ challenge_provider)
 *   features/analytics/data/analytics_service.dart
 */
window.Lummy = window.Lummy || {};

(function () {
  const { Http } = Lummy;
  const { StateNotifier, AsyncProvider } = Lummy.State;
  const storage = Http.SecureStorage;

  // ── Modelos (fromJson) ────────────────────────────────────────────────
  const UserProfile = (j) => ({
    id: j.id, email: j.email, fullName: j.full_name, displayName: j.display_name, title: j.title,
    avatarUrl: j.avatar_url ?? null, xpTotal: j.xp_total, currentLevelId: j.current_level_id,
    accuracyGlobal: j.accuracy_global, currentLevelXpMin: j.current_level_xp_min, nextLevelXpMin: j.next_level_xp_min,
    totalAnswered: j.total_answered, rankPosition: j.rank_position, currentStreak: j.current_streak ?? 0,
  });
  const LeaderboardEntry = (j) => ({
    rankPosition: j.rank_position ?? 0, userId: j.user_id ?? "", displayName: j.display_name ?? "Usuario",
    title: j.title ?? "Explorador Novato", avatarUrl: j.avatar_url ?? null, xpTotal: j.xp_total ?? 0,
    levelId: j.level_id ?? 1, accuracyGlobal: j.accuracy_global ?? 0,
  });
  const ChallengeSession = (j) => ({
    sessionId: j.session_id, totalQuestions: j.total_questions ?? 5,
    questions: j.questions.map((q) => ({ sessionQuestionId: q.session_question_id, order: q.order ?? 1, difficulty: q.difficulty ?? 2, stem: q.stem, options: q.options.map((o) => ({ key: o.key, text: o.text })) })),
  });
  const AnswerResult = (j) => ({ isCorrect: j.is_correct, correctOptionKey: j.correct_option_key ?? "", xpAwarded: j.xp_awarded ?? 0, feedback: j.feedback ?? "", livesRemaining: j.lives_remaining ?? 3 });
  const SessionResult = (j) => ({
    sessionId: j.session_id ?? "", correctAnswers: j.correct_answers ?? 0, wrongAnswers: j.wrong_answers ?? 0, xpGained: j.xp_gained ?? 0,
    xpLost: j.xp_lost ?? 0, xpDelta: j.xp_delta ?? 0, levelUp: j.level_up ?? false, floorApplied: j.floor_applied ?? false,
    newXpTotal: j.new_xp_total ?? 0, newLevelId: j.new_level_id ?? 1,
  });

  /** Extrae un mensaje legible de un error de la API */
  function errorMessage(e, fallback = "Ocurrió un error inesperado") {
    const data = e && e.response && e.response.data;
    if (data) {
      if (data.error && data.error.message) return data.error.message;
      if (typeof data.detail === "string") return data.detail;
      if (Array.isArray(data.detail) && data.detail.length) return data.detail[0].msg || "Error de validación";
    }
    return (e && e.message) || fallback;
  }

  // ── Auth ──────────────────────────────────────────────────────────────
  const AuthRepository = {
    async login({ email, password }) {
      const res = await Http.post("/auth/login", { data: { email, password } });
      await storage.write("access_token", res.data.access_token);
      await storage.write("refresh_token", res.data.refresh_token);
    },
    async register({ email, password, fullName }) {
      await Http.post("/auth/register", { data: { email, password, full_name: fullName } });
    },
    async logout() {
      try { await Http.post("/auth/logout"); } catch (_) {}
      await storage.delete("access_token");
      await storage.delete("refresh_token");
    },
    async isLoggedIn() { return (await storage.read("access_token")) != null; },
  };

  class AuthNotifier extends StateNotifier {
    constructor() { super({ isLoading: false, error: null }); }
    async login(email, password) {
      this.state = { isLoading: true, error: null };
      try {
        await AuthRepository.login({ email, password });
        this.state = { isLoading: false, error: null };
        resetSessionCaches();
        return true;
      } catch (e) {
        let msg = "Error de conexión";
        if (e.response && e.response.statusCode === 401) msg = "Correo o contraseña incorrectos.";
        else if (e.response && e.response.data) msg = errorMessage(e);
        this.state = { isLoading: false, error: msg };
        return false;
      }
    }
    async logout() {
      await AuthRepository.logout();
      resetSessionCaches();
    }
    clearError() { if (this.state.error) this.state = { isLoading: false, error: null }; }
  }

  // ── Perfil ────────────────────────────────────────────────────────────
  const ProfileRepository = {
    async getProfile() { return UserProfile((await Http.get("/users/me")).data); },
    async updateProfile(displayName, title) {
      const data = {};
      if (displayName) data.display_name = displayName;
      if (title) data.title = title;
      return UserProfile((await Http.put("/users/me", { data })).data);
    },
    async uploadAvatar(file) {
      const dataUrl = await fileToAvatarDataUrl(file);
      const res = await Http.post("/users/me/avatar", { data: { file: { name: file.name, dataUrl } } });
      return res.data.avatar_url;
    },
  };

  /** Recorta y reduce la imagen (simula el procesamiento de Cloudinary) */
  function fileToAvatarDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Formato de imagen no soportado"));
        img.onload = () => {
          const size = 256;
          const c = document.createElement("canvas");
          c.width = c.height = size;
          const s = Math.min(img.width, img.height);
          c.getContext("2d").drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
          resolve(c.toDataURL("image/jpeg", 0.85));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  class ProfileProvider extends AsyncProvider {
    constructor() { super(() => ProfileRepository.getProfile()); }
    async updateProfile(displayName, title) {
      await this.guard(() => ProfileRepository.updateProfile(displayName, title));
    }
    async uploadAvatar(file) {
      const newUrl = await ProfileRepository.uploadAvatar(file);
      if (this.valueOrNull) this.setData({ ...this.valueOrNull, avatarUrl: newUrl });
    }
  }

  // ── Leaderboard ───────────────────────────────────────────────────────
  const LeaderboardRepository = {
    async getGlobalLeaderboard({ page = 1, limit = 20 } = {}) {
      const res = await Http.get("/leaderboard", { queryParameters: { page, limit } });
      return (res.data.items || []).map(LeaderboardEntry);
    },
    async getMyRank() { return (await Http.get("/leaderboard/me")).data.rank_position ?? 0; },
  };

  // ── Challenge ─────────────────────────────────────────────────────────
  const ChallengeRepository = {
    async startSession() { return ChallengeSession((await Http.post("/challenge/start")).data); },
    async answerQuestion(sessionId, sessionQuestionId, selectedOptionKey, responseTimeMs) {
      const res = await Http.post(`/challenge/${sessionId}/answer`, { data: { session_question_id: sessionQuestionId, selected_option_key: selectedOptionKey, response_time_ms: responseTimeMs } });
      return AnswerResult(res.data);
    },
    async finishSession(sessionId) { return SessionResult((await Http.post(`/challenge/${sessionId}/finish`)).data); },
  };

  const initialChallenge = () => ({ isLoading: false, error: null, session: null, currentIndex: 0, lastResult: null, finalResult: null, questionStartTime: null, lives: 3 });

  class ChallengeNotifier extends StateNotifier {
    constructor() { super(initialChallenge()); }
    patch(p) { this.state = { ...this.state, ...p }; }
    async start() {
      this.state = { ...initialChallenge(), isLoading: true };
      try {
        const session = await ChallengeRepository.startSession();
        this.patch({ isLoading: false, session, questionStartTime: Date.now(), lives: 3 });
      } catch (e) {
        this.patch({ isLoading: false, error: errorMessage(e) });
      }
    }
    async answer(optionKey) {
      const s = this.state;
      if (!s.session || s.isLoading || s.lastResult) return;
      const responseTimeMs = s.questionStartTime ? Date.now() - s.questionStartTime : 0;
      this.patch({ isLoading: true, error: null });
      try {
        const q = s.session.questions[s.currentIndex];
        const result = await ChallengeRepository.answerQuestion(s.session.sessionId, q.sessionQuestionId, optionKey, responseTimeMs);
        this.patch({ isLoading: false, lastResult: result, lives: result.livesRemaining });
      } catch (e) {
        this.patch({ isLoading: false, error: errorMessage(e) });
      }
    }
    async nextQuestion() {
      const s = this.state;
      if (!s.session || s.isLoading) return;
      if (s.currentIndex + 1 < s.session.questions.length) {
        this.patch({ currentIndex: s.currentIndex + 1, lastResult: null, questionStartTime: Date.now() });
      } else {
        this.patch({ isLoading: true });
        try {
          const result = await ChallengeRepository.finishSession(s.session.sessionId);
          this.patch({ isLoading: false, finalResult: result });
        } catch (e) {
          this.patch({ isLoading: false, error: errorMessage(e) });
        }
      }
    }
    resetFinalResult() { this.patch({ finalResult: null }); }
    reset() { this.state = initialChallenge(); }
  }

  // ── Analytics (contrato alineado con el backend: RF-022 / RF-023) ─────
  const AnalyticsService = {
    async submitTestAttempt({ testType, score, totalQuestions, durationSeconds, metadata = {} }) {
      return (await Http.post("/analytics/test-attempt", { data: { test_type: testType, score, total_questions: totalQuestions, duration_seconds: durationSeconds, metadata } })).data;
    },
    async exportData() { return (await Http.get("/analytics/export")).data; },
  };

  // ── Instancias (providers globales) ───────────────────────────────────
  const providers = {
    auth: new AuthNotifier(),
    profile: new ProfileProvider(),
    leaderboard: new AsyncProvider(() => LeaderboardRepository.getGlobalLeaderboard()),
    myRank: new AsyncProvider(() => LeaderboardRepository.getMyRank()),
    challenge: new ChallengeNotifier(),
  };

  function resetSessionCaches() {
    providers.profile.invalidate();
    providers.leaderboard.invalidate();
    providers.myRank.invalidate();
    providers.challenge.reset();
  }

  Lummy.Data = { providers, AuthRepository, ProfileRepository, LeaderboardRepository, ChallengeRepository, AnalyticsService, errorMessage, resetSessionCaches };
})();
