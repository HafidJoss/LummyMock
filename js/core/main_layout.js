/*
 * lib/core/widgets/main_layout.dart + bottom_nav_bar.dart
 * StatefulShellRoute.indexedStack con 4 ramas que conservan su estado.
 */
window.Lummy = window.Lummy || {};

(function () {
  const { h, icon, pic, EMOJI, LOGO, PrimaryButton, showGeneralDialog, avatarStyle } = Lummy.UI;
  const { providers } = Lummy.Data;

  const BRANCHES = [
    { path: "/dashboard", icon: "home", page: "dashboard", label: "Inicio" },
    { path: "/mission-selection", icon: "explore", page: "missionSelection", label: "Misiones" },
    { path: "/leaderboard", icon: "leaderboard", page: "leaderboard", label: "Clasificación" },
    { path: "/profile", icon: "person", page: "profile", label: "Perfil" },
  ];

  function showResultDialog(result) {
    showGeneralDialog({
      barrierDismissible: true,
      build: (close) =>
        h("div", { class: "result-card" },
          h("div", { class: "result-icon" }, pic(LOGO, 72, "Lummy")),
          h("div", { style: { height: "24px" } }),
          h("div", { style: { fontSize: "28px", fontWeight: "700", color: "var(--primary)", textAlign: "center" } }, "¡Misión Completada!"),
          h("div", { style: { height: "16px" } }),
          h("div", { style: { fontSize: "18px", color: "#346B00", fontWeight: "700" } }, `XP Ganada: +${result.xpGained}`),
          result.xpLost > 0 ? h("div", { style: { fontSize: "16px", color: "var(--error)" } }, `XP Perdida: -${result.xpLost}`) : null,
          h("div", { style: { height: "32px" } }),
          h("div", { style: { width: "100%" } },
            PrimaryButton({
              text: "¡Genial!", backgroundColor: "var(--orange)", shadowColor: "var(--orange-shadow)",
              onPressed: () => { close(); providers.profile.refresh(); },
            })
          )
        ),
    });
  }

  Lummy.MainLayout = function MainLayout() {
    let currentIndex = 0;
    const branchEls = BRANCHES.map((b) => h("div", { class: "branch", hidden: true, "data-branch": b.path }));
    const pages = BRANCHES.map(() => null);

    // AppBar
    const avatar = h("div", { class: "avatar-circle" });
    const lvl = h("span", { class: "lvl-badge" }, "LVL 1");
    const streak = h("span", null, "0");
    const appbar = h("header", { class: "appbar shell-appbar" },
      h("div", { class: "avatar-chip" }, avatar, lvl),
      h("span", { class: "appbar-title", style: { marginLeft: "12px" } }, "Lummy"),
      h("span", { class: "spacer" }),
      h("div", { class: "streak-chip", title: "Racha" }, pic(EMOJI("fire"), 20, ""), streak)
    );
    function renderAppBar() {
      const p = providers.profile.valueOrNull;
      Object.assign(avatar.style, { backgroundImage: "" }, avatarStyle(p && p.avatarUrl));
      avatar.replaceChildren(p && p.avatarUrl ? "" : icon("person"));
      lvl.textContent = `LVL ${(p && p.currentLevelId) || 1}`;
      streak.textContent = `${(p && p.currentStreak) || 0}`;
    }

    // Bottom nav
    const navButtons = BRANCHES.map((b, i) =>
      h("button", { class: "nav-item", type: "button", "aria-label": b.label, onClick: () => Lummy.Router.go(b.path) }, icon(b.icon))
    );
    const nav = h("nav", { class: "bottom-nav" }, navButtons);

    const el = h("section", { class: "screen" }, appbar, ...branchEls, nav);

    function showBranch(path) {
      const idx = Math.max(0, BRANCHES.findIndex((b) => b.path === path));
      currentIndex = idx;
      if (!pages[idx]) {
        pages[idx] = Lummy.Pages[BRANCHES[idx].page]();
        branchEls[idx].appendChild(pages[idx].el);
      } else if (pages[idx].onShow) {
        pages[idx].onShow();
      }
      branchEls.forEach((b, i) => (b.hidden = i !== idx));
      navButtons.forEach((b, i) => b.classList.toggle("active", i === idx));
      checkFinalResult();
    }

    function checkFinalResult() {
      const st = providers.challenge.state;
      if (st.finalResult && el.isConnected && !el.hidden) {
        const result = st.finalResult;
        // Se limpia para que no se vuelva a mostrar si hay un rebuild
        providers.challenge.resetFinalResult();
        showResultDialog(result);
      }
    }

    const subs = [providers.profile.listen(renderAppBar), providers.challenge.listen(checkFinalResult)];
    providers.profile.ensure();
    renderAppBar();

    return {
      el,
      showBranch,
      dispose() { subs.forEach((u) => u()); pages.forEach((p) => p && p.dispose && p.dispose()); },
      isShellPath: (path) => BRANCHES.some((b) => b.path === path),
    };
  };

  Lummy.MainLayout.BRANCHES = BRANCHES;
})();
