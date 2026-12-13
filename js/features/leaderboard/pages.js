/*
 * features/leaderboard/presentation/pages/leaderboard_page.dart
 */
window.Lummy = window.Lummy || {};
Lummy.Pages = Lummy.Pages || {};

(function () {
  const { h, icon, pic, EMOJI, PrimaryButton, Spinner, avatarStyle } = Lummy.UI;
  const { providers } = Lummy.Data;

  function podiumItem(player, rank, color, isWinner = false) {
    const size = isWinner ? 96 : 80;
    return h("div", { class: "podium-item" + (isWinner ? " winner" : "") },
      h("div", { class: "podium-avatar", style: { width: size + "px", height: size + "px", border: `4px solid ${color}`, ...avatarStyle(player.avatarUrl) } },
        player.avatarUrl ? null : icon("person_plain", { size: size * 0.6 }),
        h("span", { class: "podium-rank", style: { background: color, color: isWinner ? "var(--on-secondary-container)" : "#fff" } }, `${rank}`)
      ),
      h("div", { class: "podium-name", style: { color: isWinner ? "var(--primary)" : "var(--gray900)", fontSize: isWinner ? "18px" : "14px" } }, player.displayName),
      h("div", { class: "podium-xp", style: { fontSize: isWinner ? "14px" : "12px" } }, pic(EMOJI("star"), isWinner ? 18 : 16, ""), `${player.xpTotal} XP`)
    );
  }

  function listRow(player, rank) {
    return h("div", { class: "list-row" },
      h("span", { class: "rank-num" }, `${rank}`),
      h("div", { class: "row-avatar", style: avatarStyle(player.avatarUrl) }, player.avatarUrl ? null : icon("person_plain")),
      h("div", { class: "row-main" },
        h("span", { class: "label-large" }, player.displayName),
        h("span", { class: "label-small", style: { color: "var(--gray700)" } }, `Level ${player.levelId}`)
      ),
      h("div", { class: "row-xp" },
        h("div", { style: { color: "var(--primary)", fontWeight: "700", fontSize: "16px" } }, `${player.xpTotal}`),
        h("div", { style: { color: "var(--gray700)", fontSize: "12px" } }, "XP")
      )
    );
  }

  function content(players, myRank, profile) {
    if (!players.length) return h("div", { class: "center-fill" }, "Aún no hay jugadores en la clasificación.");
    const top3 = players.slice(0, 3);
    const rest = players.slice(3);
    return h("div", { style: { padding: "16px 24px" } },
      h("div", { class: "podium" },
        top3.length > 1 ? podiumItem(top3[1], 2, "#C5C5D8") : null,
        podiumItem(top3[0], 1, "var(--secondary-container)", true),
        top3.length > 2 ? podiumItem(top3[2], 3, "var(--bronze)") : null
      ),
      h("div", { class: "row between" },
        h("span", { class: "label-small", style: { color: "var(--gray700)", letterSpacing: "1.5px" } }, "RANKING"),
        h("span", { class: "label-small", style: { color: "var(--gray700)", letterSpacing: "1.5px" } }, "EXPERIENCE")
      ),
      h("div", { style: { height: "16px" } }),
      h("div", { style: { display: "flex", flexDirection: "column", gap: "12px" } }, rest.map((p, i) => listRow(p, i + 4))),
      h("div", { class: "divider-label" }, h("hr"), h("span", null, "YOUR POSITION"), h("hr")),
      profile
        ? h("div", { class: "you-row" },
            h("span", { class: "rank-num" }, `${myRank}`),
            h("div", { class: "row-avatar", style: avatarStyle(profile.avatarUrl) }, profile.avatarUrl ? null : icon("person_plain", { size: 32 })),
            h("div", { class: "row-main" },
              h("div", { style: { fontWeight: "700", fontSize: "14px" } }, "Tú (You)"),
              h("div", { style: { fontSize: "12px", opacity: "0.9" } }, `Level ${profile.currentLevelId} ${profile.title}`)
            ),
            h("div", { class: "row-xp" },
              h("div", { style: { fontWeight: "700", fontSize: "18px" } }, `${profile.xpTotal}`),
              h("div", { style: { fontSize: "12px", opacity: "0.9" } }, "XP")
            )
          )
        : null,
      h("div", { style: { height: "32px" } }),
      PrimaryButton({ text: "¡Gana más XP!", icon: "bolt", backgroundColor: "var(--secondary-container)", shadowColor: "var(--secondary)", onPressed: () => {} }),
      h("div", { style: { height: "120px" } })
    );
  }

  Lummy.Pages.leaderboard = function LeaderboardPage() {
    const el = h("div", { style: { flex: "1", display: "flex", flexDirection: "column" } });
    const render = () =>
      el.replaceChildren(
        providers.leaderboard.when({
          loading: () => h("div", { class: "center-fill" }, Spinner()),
          error: (err) => h("div", { class: "center-fill" },
            h("p", { class: "m0 center", style: { color: "var(--error)" } }, `Error: ${err}`),
            h("div", { style: { width: "100%" } }, PrimaryButton({ text: "Reintentar", onPressed: () => providers.leaderboard.refresh() }))
          ),
          data: (players) => content(players, providers.myRank.valueOrNull || 0, providers.profile.valueOrNull),
        })
      );
    const subs = [providers.leaderboard, providers.myRank, providers.profile].map((p) => p.listen(render));
    providers.leaderboard.ensure();
    providers.myRank.ensure();
    providers.profile.ensure();
    render();
    return {
      el,
      dispose: () => subs.forEach((u) => u()),
      // Al volver a la pestaña se refresca en segundo plano (sin spinner)
      onShow: () => { providers.leaderboard.refresh(); providers.myRank.refresh(); },
    };
  };
})();
