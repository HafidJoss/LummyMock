/*
 * features/challenge_session/presentation/pages/challenge_page.dart
 */
window.Lummy = window.Lummy || {};
Lummy.Pages = Lummy.Pages || {};

(function () {
  const { h, icon, PrimaryButton, Spinner, LinearProgress, showSnackBar } = Lummy.UI;
  const { providers } = Lummy.Data;

  const MISSION_TITLE = "Historia de Ayacucho";

  Lummy.Pages.challenge = function ChallengePage() {
    const notifier = providers.challenge;
    let secondsLeft = 145; // 02:25
    let selectedIndex = -1;
    let built = null; // DOM del contenido una vez cargada la sesión
    let prev = notifier.state;

    const body = h("div", { style: { flex: "1", display: "flex", flexDirection: "column", position: "relative", minHeight: "0" } });
    const timerText = h("span", { class: "label-large" }, "02:25");

    const el = h("section", { class: "screen" },
      h("header", { class: "appbar" },
        h("span", { class: "spacer" }),
        h("button", { class: "close-btn", type: "button", "aria-label": "Salir del reto", onClick: () => Lummy.Router.go("/dashboard") }, icon("close"))
      ),
      body
    );

    const timer = setInterval(() => {
      if (secondsLeft > 0) secondsLeft--;
      const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
      const s = String(secondsLeft % 60).padStart(2, "0");
      timerText.textContent = `${m}:${s}`;
    }, 1000);

    function buildContent(state) {
      const session = state.session;
      const n = session.questions.length;
      const progressSlot = h("div");
      const counter = h("span", { class: "label-small", style: { color: "var(--gray700)" } });
      const track = h("div", { class: "carousel-track" });
      const optionEls = [];

      session.questions.forEach((q, index) => {
        const opts = q.options.map((option, i) => {
          const btn = h("button", { class: "option", type: "button" },
            h("span", { class: "option-key" }, option.key),
            h("span", { class: "body-large" }, option.text)
          );
          btn.addEventListener("click", () => {
            selectedIndex = i;
            optionEls[index].forEach((b, j) => b.classList.toggle("selected", j === i));
          });
          return btn;
        });
        optionEls.push(opts);
        track.appendChild(
          h("div", { class: "carousel-page" },
            h("div", { class: "q-card" },
              h("span", { class: "q-tag" }, `DESAFÍO #${index + 1}`),
              h("div", { style: { height: "16px" } }),
              h("div", { class: "headline-medium" }, q.stem),
              h("div", { style: { height: "24px" } }),
              h("div", { class: "options" }, opts)
            )
          )
        );
      });

      const fab = h("div", { class: "fab-zone" });
      const root = h("div", { style: { flex: "1", display: "flex", flexDirection: "column", minHeight: "0" } },
        h("div", { style: { padding: "16px 24px" } },
          h("div", { class: "row", style: { alignItems: "flex-end" } },
            h("div", { style: { flex: "1" } },
              h("div", { class: "label-large", style: { color: "var(--primary)", letterSpacing: "1.5px" } }, "MISIÓN ACTUAL"),
              h("div", { class: "headline-large", style: { marginTop: "4px" } }, MISSION_TITLE)
            ),
            h("div", { class: "timer-chip" }, icon("schedule"), timerText)
          ),
          h("div", { style: { height: "24px" } }),
          progressSlot,
          h("div", { class: "row between", style: { marginTop: "8px" } },
            h("span", { class: "label-small", style: { color: "var(--gray700)" } }, "Progreso del desafío"),
            counter
          )
        ),
        h("div", { class: "carousel" }, track)
      );

      return {
        root, fab,
        update(st) {
          progressSlot.replaceChildren(LinearProgress((st.currentIndex + 1) / n, { bar: "var(--secondary-container)", track: "var(--surface-container-highest)" }));
          counter.textContent = `${st.currentIndex + 1} / ${n} preguntas`;
          track.style.transform = `translateX(-${st.currentIndex * 100}%)`;
          optionEls.forEach((opts) => opts.forEach((b, j) => b.classList.toggle("selected", j === selectedIndex)));
          fab.replaceChildren(
            PrimaryButton({
              text: st.isLoading ? "Verificando..." : "Confirmar Respuesta",
              icon: "rocket_launch",
              backgroundColor: "var(--orange)",
              shadowColor: "var(--orange-shadow)",
              onPressed: st.isLoading ? null : confirm,
            })
          );
        },
      };
    }

    async function confirm() {
      if (selectedIndex === -1) return;
      const st = notifier.state;
      const currentQ = st.session.questions[st.currentIndex];
      const optionKey = currentQ.options[selectedIndex].key;
      await notifier.answer(optionKey);
      if (!el.isConnected) return;
      const lastResult = notifier.state.lastResult;
      selectedIndex = -1;
      if (built) built.update(notifier.state);
      if (lastResult) {
        if (lastResult.isCorrect) {
          showSnackBar({ iconName: "check_circle", content: `¡Correcto! +${lastResult.xpAwarded} XP\n${lastResult.feedback}`, backgroundColor: "var(--primary-container)" });
        } else {
          showSnackBar({ iconName: "cancel", content: `Incorrecto. -5 XP\n${lastResult.feedback}`, backgroundColor: "var(--error)" });
        }
        await new Promise((r) => setTimeout(r, 2000));
        if (el.isConnected) notifier.nextQuestion();
      }
    }

    function render(state) {
      // ref.listen: al terminar, volver al dashboard (MainLayout muestra el resultado)
      if (prev && !prev.finalResult && state.finalResult) {
        prev = state;
        Lummy.Router.go("/dashboard");
        return;
      }
      prev = state;
      if (state.finalResult) return;

      if (state.isLoading && !state.session) { built = null; return body.replaceChildren(h("div", { class: "center-fill" }, Spinner())); }
      if (state.error && !state.session) { built = null; return body.replaceChildren(h("div", { class: "center-fill" }, h("p", { class: "m0 center", style: { color: "var(--error)" } }, state.error))); }
      if (!state.session || !state.session.questions.length) { built = null; return body.replaceChildren(h("div", { class: "center-fill" }, "No hay preguntas disponibles.")); }

      if (!built) {
        built = buildContent(state);
        body.replaceChildren(built.root, built.fab);
      }
      built.update(state);
    }

    const unsub = notifier.listen(render);
    body.replaceChildren(h("div", { class: "center-fill" }, Spinner()));
    // Future.microtask(() => start())
    queueMicrotask(() => notifier.start());

    return {
      el,
      dispose: () => { clearInterval(timer); unsub(); },
    };
  };
})();
