/*
 * features/dashboard/presentation/pages/dashboard_page.dart
 * features/dashboard/presentation/pages/mission_selection_page.dart
 * features/dashboard/presentation/pages/profile_page.dart
 */
window.Lummy = window.Lummy || {};
Lummy.Pages = Lummy.Pages || {};

(function () {
  const { h, icon, PrimaryButton, Spinner, LinearProgress, showModalBottomSheet, avatarStyle } = Lummy.UI;
  const { providers } = Lummy.Data;

  const loadingView = () => h("div", { class: "center-fill" }, Spinner());
  const errorText = (err) => `Error: ${err && err.toString ? err.toString() : err}`;

  function progressOf(p) {
    let progress = 1.0;
    if (p.nextLevelXpMin > p.currentLevelXpMin) progress = (p.xpTotal - p.currentLevelXpMin) / (p.nextLevelXpMin - p.currentLevelXpMin);
    return Math.max(0, Math.min(1, progress));
  }

  /** Página reactiva: re-renderiza cuando cambia el provider de perfil */
  function reactivePage(renderFn, extraProviders = []) {
    const el = h("div", { style: { flex: "1", display: "flex", flexDirection: "column" } });
    const render = () => el.replaceChildren(renderFn());
    const subs = [providers.profile, ...extraProviders].map((p) => p.listen(render));
    providers.profile.ensure();
    extraProviders.forEach((p) => p.ensure());
    render();
    return { el, dispose: () => subs.forEach((u) => u()) };
  }

  // ── DashboardPage ─────────────────────────────────────────────────────
  function statCard(iconName, label, value, color) {
    return h("div", { class: "stat-card" },
      h("div", { class: "row" }, icon(iconName, { color }), h("span", { class: "label-small" }, label)),
      h("div", { class: "headline-medium" }, value)
    );
  }

  Lummy.Pages.dashboard = function DashboardPage() {
    return reactivePage(() =>
      providers.profile.when({
        loading: loadingView,
        error: (err) => h("div", { class: "center-fill" },
          h("p", { class: "m0 center", style: { color: "var(--error)" } }, errorText(err)),
          h("div", { style: { width: "100%" } }, PrimaryButton({ text: "Reintentar", onPressed: () => providers.profile.refresh() }))
        ),
        data: (profile) => {
          const progress = progressOf(profile);
          const pct = Math.trunc(progress * 100);
          return h("div", { style: { padding: "24px 0" } },
            h("div", { class: "pad-x" },
              h("h1", { class: "headline-large m0" }, `¡Hola, ${profile.displayName}!`),
              h("p", { class: "body-medium m0", style: { marginTop: "8px", color: "var(--gray700)" } }, "¡Tu próxima gran aventura de conocimiento comienza ahora!")
            ),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "pad-x" },
              h("div", { class: "quest-card" },
                h("span", { class: "pill salmon" }, "Misión Actual"),
                h("div", { style: { height: "24px" } }),
                h("div", { class: "row between" },
                  h("span", { class: "label-large" }, "Progreso"),
                  h("span", { style: { color: "var(--secondary)", fontWeight: "700" } }, `${pct}%`)
                ),
                h("div", { style: { height: "8px" } }),
                LinearProgress(progress, { bar: "var(--secondary)", track: "var(--surface-container)" }),
                h("div", { style: { height: "24px" } }),
                PrimaryButton({ text: "Continuar Aventura", icon: "play_arrow", backgroundColor: "var(--green-cta)", shadowColor: "var(--green-cta-shadow)", onPressed: () => Lummy.Router.push("/challenge") })
              )
            ),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "pad-x" },
              h("div", { class: "stat-grid" },
                statCard("local_fire_department", "Racha", `${profile.currentStreak} Días`, "var(--tertiary)"),
                statCard("bolt", "Total XP", `${profile.xpTotal}`, "var(--primary)"),
                statCard("task_alt", "Quests", `${profile.totalAnswered}`, "var(--secondary)"),
                statCard("leaderboard", "Global", `#${profile.rankPosition}`, "var(--primary-container)")
              )
            ),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "pad-x" },
              h("div", { class: "tip-card" },
                h("h3", null, "Tip del Día 💡"),
                h("p", null, "¿Sabías que repasar un tema 10 minutos después de aprenderlo ayuda a retener el 80% de la información? ¡Inténtalo con tu lección de hoy!")
              )
            ),
            h("div", { style: { height: "48px" } })
          );
        },
      })
    );
  };

  // ── MissionSelectionPage ──────────────────────────────────────────────
  Lummy.Pages.missionSelection = function MissionSelectionPage() {
    return reactivePage(() =>
      providers.profile.when({
        loading: loadingView,
        error: (err) => h("div", { class: "center-fill" }, h("p", { class: "m0" }, errorText(err))),
        data: (profile) => {
          const missingXp = Math.max(0, profile.nextLevelXpMin - profile.xpTotal);
          const progress = progressOf(profile);
          return h("div", { style: { padding: "24px 0" } },
            h("div", { class: "pad-x" },
              h("div", { class: "progress-card" },
                h("div", { class: "row between", style: { alignItems: "flex-end" } },
                  h("div", null,
                    h("h2", { class: "headline-medium m0" }, "Tu Progreso"),
                    h("p", { class: "label-large m0", style: { marginTop: "4px", color: "var(--gray700)" } },
                      profile.nextLevelXpMin > profile.currentLevelXpMin ? `Faltan ${missingXp} XP para Nivel ${profile.currentLevelId + 1}` : "¡Nivel Máximo Alcanzado!")
                  ),
                  icon("insights", { size: 48, color: "var(--surface-container)" })
                ),
                h("div", { style: { height: "16px" } }),
                LinearProgress(progress, { bar: "var(--orange)", track: "var(--surface-container-high)" }),
                h("div", { class: "level-labels" }, h("span", null, `Nivel ${profile.currentLevelId}`), h("span", null, `Nivel ${profile.currentLevelId + 1}`))
              )
            ),
            h("div", { style: { height: "48px" } }),
            h("div", { class: "pad-x" },
              h("div", { class: "big-circle" }, icon("inventory_2")),
              h("div", { style: { height: "32px" } }),
              PrimaryButton({ text: "INICIAR RETO", backgroundColor: "var(--green-cta)", shadowColor: "var(--green-cta-shadow)", onPressed: () => Lummy.Router.push("/challenge") })
            )
          );
        },
      })
    );
  };

  // ── ProfilePage ───────────────────────────────────────────────────────
  function profileStat({ iconName, iconColor, iconBg, label, value, valueColor }) {
    return h("div", { class: "tile p-stat" },
      h("div", { class: "icon-bubble", style: { background: iconBg, color: iconColor } }, icon(iconName)),
      h("div", { style: { height: "12px" } }),
      h("span", { class: "label-small", style: { color: "var(--gray700)" } }, label),
      h("span", { class: "headline-small", style: { color: valueColor, fontWeight: "700" } }, value)
    );
  }

  function showEditProfileDialog(profile) {
    showModalBottomSheet({
      build: (close) => {
        const fileInput = h("input", { type: "file", accept: "image/*", class: "hidden-input" });
        const nameInput = h("input", { type: "text", id: "edit-name" });
        nameInput.value = profile.displayName;
        const titleInput = h("input", { type: "text", id: "edit-title" });
        titleInput.value = profile.title;
        const avatarBtn = h("button", { class: "sheet-avatar", type: "button", style: avatarStyle(profile.avatarUrl), "aria-label": "Cambiar foto" }, profile.avatarUrl ? null : icon("camera_alt"));
        avatarBtn.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", async () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          avatarBtn.replaceChildren(Lummy.UI.Spinner());
          try {
            await providers.profile.uploadAvatar(file);
          } catch (e) {
            Lummy.UI.showSnackBar({ content: Lummy.Data.errorMessage(e), backgroundColor: "var(--error)" });
          }
          close();
        });
        const save = h("button", { class: "elevated-btn", type: "button" }, "Guardar Cambios");
        save.addEventListener("click", async () => {
          save.disabled = true;
          await providers.profile.updateProfile(nameInput.value, titleInput.value);
          close();
        });
        return h("div", { style: { width: "100%", display: "flex", flexDirection: "column", alignItems: "center" } },
          h("h2", { class: "title-large m0" }, "Editar Perfil"),
          h("div", { style: { height: "24px" } }),
          avatarBtn, fileInput,
          h("div", { style: { height: "8px" } }),
          h("span", { class: "label-small" }, "Toca para cambiar foto"),
          h("div", { style: { height: "24px" } }),
          h("div", { class: "outlined-field" }, nameInput, h("label", { for: "edit-name" }, "Nombre de Usuario")),
          h("div", { style: { height: "16px" } }),
          h("div", { class: "outlined-field" }, titleInput, h("label", { for: "edit-title" }, "Título")),
          h("div", { style: { height: "32px" } }),
          save,
          h("div", { style: { height: "32px" } })
        );
      },
    });
  }

  Lummy.Pages.profile = function ProfilePage() {
    return reactivePage(() =>
      providers.profile.when({
        loading: loadingView,
        error: (err) => h("div", { class: "center-fill" }, h("p", { class: "m0" }, errorText(err))),
        data: (profile) => {
          const levelSize = profile.nextLevelXpMin - profile.currentLevelXpMin;
          const isMax = levelSize <= 0;
          const pct = isMax ? 1 : Math.max(0, Math.min(1, (profile.xpTotal - profile.currentLevelXpMin) / levelSize));
          return h("div", { style: { padding: "32px 24px", display: "flex", flexDirection: "column", alignItems: "center" } },
            h("div", { class: "profile-avatar-wrap" },
              h("div", { class: "profile-avatar", style: avatarStyle(profile.avatarUrl) }, profile.avatarUrl ? null : icon("person_plain")),
              h("span", { class: "profile-lvl" }, `Lvl ${profile.currentLevelId}`),
              h("button", { class: "edit-fab", type: "button", "aria-label": "Editar perfil", onClick: () => showEditProfileDialog(profile) }, icon("edit"))
            ),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "display-small center", style: { maxWidth: "100%", overflowWrap: "anywhere" } }, profile.displayName || "Sin Nombre"),
            h("div", { style: { height: "4px" } }),
            h("div", { class: "body-medium center" }, profile.title),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "progress-card", style: { width: "100%" } },
              h("div", { class: "row between" },
                h("span", { class: "label-large", style: { color: "var(--gray700)" } }, `Level ${profile.currentLevelId} Progress`),
                h("span", { style: { color: "var(--primary)", fontWeight: "700", fontSize: "12px" } }, isMax ? `${profile.xpTotal} XP` : `${profile.xpTotal} / ${profile.nextLevelXpMin} XP`)
              ),
              h("div", { style: { height: "12px" } }),
              LinearProgress(pct, { bar: "var(--secondary-container)", track: "var(--surface-container-high)" }),
              h("div", { style: { height: "12px" } }),
              h("div", { class: "label-small center", style: { color: "var(--gray700)" } }, isMax ? "¡Nivel Máximo Alcanzado!" : `Faltan ${profile.nextLevelXpMin - profile.xpTotal} XP para el nivel ${profile.currentLevelId + 1}`)
            ),
            h("div", { style: { height: "24px" } }),
            h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", width: "100%" } },
              profileStat({ iconName: "local_fire_department", iconColor: "var(--tertiary)", iconBg: "rgba(143,29,0,0.1)", label: "Racha", value: `${profile.currentStreak} días`, valueColor: "var(--tertiary-container)" }),
              profileStat({ iconName: "star", iconColor: "var(--primary)", iconBg: "rgba(0,45,214,0.1)", label: "Total XP", value: `${profile.xpTotal}`, valueColor: "var(--primary)" })
            ),
            h("div", { style: { height: "16px" } }),
            h("div", { class: "tile row", style: { width: "100%" } },
              h("div", { style: { width: "64px", height: "64px", borderRadius: "16px", background: "rgba(144,253,59,0.2)", display: "grid", placeItems: "center", color: "var(--secondary)", flex: "none" } }, icon("military_tech", { size: 32 })),
              h("div", { style: { flex: "1", marginLeft: "16px" } },
                h("div", { class: "label-small", style: { color: "var(--gray700)" } }, "Misiones Completadas"),
                h("div", { class: "headline-medium" }, `${profile.totalAnswered}`)
              ),
              icon("chevron_right", { color: "var(--outline-variant)" })
            ),
            h("div", { style: { height: "24px" } }),
            h("div", { class: "tile row", style: { width: "100%" } },
              h("div", { class: "icon-bubble", style: { background: "rgba(0,45,214,0.1)", color: "var(--primary)" } }, icon("dark_mode")),
              h("div", { style: { flex: "1", marginLeft: "16px" } },
                h("div", { class: "label-large" }, "Modo Oscuro"),
                h("div", { class: "label-small", style: { color: "var(--gray700)" } }, "Cambiar apariencia")
              ),
              h("div", { class: "m3-switch", role: "switch", "aria-checked": "false", "aria-label": "Modo Oscuro" })
            ),
            h("div", { style: { height: "24px" } }),
            h("button", {
              class: "logout-btn", type: "button",
              onClick: async () => { await providers.auth.logout(); Lummy.Router.go("/login"); },
            }, icon("logout"), "Cerrar Sesión"),
            h("div", { style: { height: "120px" } })
          );
        },
      })
    );
  };
})();
