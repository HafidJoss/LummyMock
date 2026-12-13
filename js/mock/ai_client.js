/*
 * Cliente de IA simulado — reemplaza a `groq_client.py`.
 *
 * Mantiene la misma interfaz y los mismos patrones del original:
 *  - generateQuestions(difficulty, userId, recentTopics) -> lista de 5 preguntas
 *  - Rotación temática anti-repetición (RF-008): sugiere 3 subtemas que no
 *    estén en el historial reciente y excluye los temas recientes.
 *  - Patrones de estabilidad (Release It!): timeout, reintentos con backoff
 *    exponencial + jitter ante errores transitorios.
 *
 * En lugar de llamar a un LLM, "genera" las preguntas a partir del banco de
 * Historia Regional de Ayacucho, barajando el orden de las opciones para que
 * cada sesión se sienta nueva.
 */
window.Lummy = window.Lummy || {};

(function () {
  const MAX_RETRIES = 3;
  const BASE_DELAY_SECONDS = 1.0;
  const MAX_DELAY_SECONDS = 8.0;
  const QUESTIONS_PER_SESSION = 5;

  // Latencia simulada del modelo (ms)
  const SIMULATED_LATENCY = [900, 1800];

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function pickSuggestedTopics(recentTopics, count = 3) {
    const recent = new Set(recentTopics.map((t) => t.toLowerCase()));
    let available = Lummy.AYACUCHO_SUBTOPICS.filter((t) => !recent.has(t.toLowerCase()));
    if (!available.length) available = Lummy.AYACUCHO_SUBTOPICS; // el usuario ya cubrió todo
    return shuffle(available).slice(0, Math.min(count, available.length));
  }

  // Reasigna las claves A-D después de barajar las opciones
  function reshuffleOptions(q) {
    const keys = ["A", "B", "C", "D"];
    const correctText = q.options.find((o) => o.id === q.correct_option_id).text;
    const options = shuffle(q.options).map((o, i) => ({ id: keys[i], text: o.text }));
    return {
      text: q.text,
      topic: q.topic,
      options,
      correct_option_id: options.find((o) => o.text === correctText).id,
      explanation: q.explanation,
    };
  }

  function buildQuestions(recentTopics, recentStems) {
    const suggested = pickSuggestedTopics(recentTopics);
    const recent = new Set(recentTopics.map((t) => t.toLowerCase()));
    const seen = new Set(recentStems);
    const bank = Lummy.QUESTION_BANK;

    // 1) preguntas de los subtemas sugeridos, 2) resto de temas no recientes, 3) fallback
    const tiers = [
      bank.filter((q) => suggested.includes(q.topic)),
      bank.filter((q) => !recent.has(q.topic.toLowerCase())),
      bank,
    ];

    const chosen = [];
    const usedTopicsCount = {};
    for (const tier of tiers) {
      for (const q of shuffle(tier)) {
        if (chosen.length >= QUESTIONS_PER_SESSION) break;
        if (chosen.includes(q)) continue;
        if (seen.has(q.text) && tier !== tiers[2]) continue; // evita repetir preguntas vistas
        if ((usedTopicsCount[q.topic] || 0) >= 2) continue; // variedad: máx. 2 por subtema
        chosen.push(q);
        usedTopicsCount[q.topic] = (usedTopicsCount[q.topic] || 0) + 1;
      }
    }
    return shuffle(chosen).slice(0, QUESTIONS_PER_SESSION).map(reshuffleOptions);
  }

  /**
   * Genera 5 preguntas de Historia Regional de Ayacucho.
   * @param {string} difficulty  "intermedio"
   * @param {string} userId      trazabilidad
   * @param {string[]} recentTopics temas recientes del usuario (RF-008)
   * @param {string[]} recentStems  enunciados recientes (evita repetir)
   */
  async function generateQuestions(difficulty, userId, recentTopics = [], recentStems = []) {
    const failureRate = (Lummy.MOCK_CONFIG && Lummy.MOCK_CONFIG.aiTransientFailureRate) || 0;
    let lastError = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        await sleep(rand(...SIMULATED_LATENCY));
        if (Math.random() < failureRate) throw new Error("503 UNAVAILABLE: el modelo está sobrecargado");
        const data = { questions: buildQuestions(recentTopics, recentStems) };
        return JSON.parse(JSON.stringify(data)).questions; // simula json.loads(raw_text)
      } catch (e) {
        lastError = e;
        const isTransient = ["429", "503", "rate_limit", "overloaded", "timeout", "UNAVAILABLE"].some((k) => String(e.message).includes(k));
        if (isTransient && attempt < MAX_RETRIES) {
          const delay = Math.min(BASE_DELAY_SECONDS * 2 ** (attempt - 1), MAX_DELAY_SECONDS);
          const jitter = rand(0, delay * 0.5);
          await sleep((delay + jitter) * 1000);
          continue;
        }
        throw e;
      }
    }
    throw lastError;
  }

  Lummy.AIClient = { generateQuestions, pickSuggestedTopics, MODEL: "mock-historia-ayacucho" };
})();
