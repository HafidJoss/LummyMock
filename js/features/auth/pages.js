/*
 * features/auth/presentation/pages/login_page.dart
 * features/auth/presentation/pages/register_page.dart
 */
window.Lummy = window.Lummy || {};
Lummy.Pages = Lummy.Pages || {};

(function () {
  const { h, icon, PrimaryButton, TextField, showSnackBar } = Lummy.UI;
  const { providers, AuthRepository, errorMessage } = Lummy.Data;

  const AppBarCentered = () => h("header", { class: "appbar centered" }, h("span", { class: "appbar-title" }, "Lummy"));

  // ── LoginPage ─────────────────────────────────────────────────────────
  Lummy.Pages.login = function LoginPage() {
    const auth = providers.auth;
    auth.clearError();
    const email = TextField({ placeholder: "tu@academia.com", type: "email", prefix: "mail_outline", autocomplete: "email", label: "Correo Electrónico" });
    const pass = TextField({ placeholder: "••••••••", prefix: "lock_outline", obscure: true, autocomplete: "current-password", label: "Contraseña" });
    const errorSlot = h("div");
    const btnSlot = h("div");

    async function submit() {
      if (!email.input.value || !pass.input.value) return;
      const ok = await auth.login(email.input.value, pass.input.value);
      if (ok) Lummy.Router.go("/dashboard");
    }

    function renderDynamic() {
      const s = auth.state;
      errorSlot.replaceChildren(s.error ? h("p", { class: "error-text" }, s.error) : "");
      btnSlot.replaceChildren(PrimaryButton({ text: "Iniciar Misión", icon: "send", backgroundColor: "var(--green-cta)", shadowColor: "var(--green-cta-shadow)", isLoading: s.isLoading, onPressed: submit }));
    }
    renderDynamic();
    const unsub = auth.listen(renderDynamic);
    [email.input, pass.input].forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); }));

    const el = h("section", { class: "screen" },
      AppBarCentered(),
      h("div", { class: "scroll" },
        h("div", { class: "auth-body" },
          h("div", { class: "auth-inner" },
            h("div", { class: "hero-circle" }, icon("shield")),
            h("h1", { class: "headline-large center m0", style: { marginTop: "16px" } }, "¡Bienvenido!"),
            h("p", { class: "body-medium center m0", style: { marginTop: "8px", color: "var(--gray700)" } }, "¡Aprendamos historia de Ayacucho juntos!"),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "form-card login" },
              h("label", { class: "label-large", style: { color: "var(--gray700)" } }, "Correo Electrónico"),
              h("div", { style: { height: "8px" } }),
              email,
              h("div", { style: { height: "16px" } }),
              h("div", { class: "row between" },
                h("label", { class: "label-large", style: { color: "var(--gray700)" } }, "Contraseña"),
                h("button", { class: "text-btn tight", type: "button" }, "¿Olvidaste tu contraseña?")
              ),
              h("div", { style: { height: "8px" } }),
              pass,
              h("div", { style: { height: "32px" } }),
              errorSlot,
              btnSlot
            ),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "footer-link" },
              h("span", { class: "body-medium" }, "¿Eres nuevo?"),
              h("button", { class: "text-btn", type: "button", onClick: () => Lummy.Router.push("/register") }, "Únete a la Academia")
            )
          )
        )
      )
    );
    return { el, dispose: unsub };
  };

  // ── RegisterPage ──────────────────────────────────────────────────────
  Lummy.Pages.register = function RegisterPage() {
    const name = TextField({ placeholder: "Ej. Alex Pendragon", prefix: "badge", autocomplete: "name", label: "Nombre de Guerrero" });
    const email = TextField({ placeholder: "heroe@academia.com", type: "email", prefix: "mail_outline", autocomplete: "email", label: "Correo Galáctico" });
    const pass = TextField({ placeholder: "Tu contraseña", prefix: "lock_outline", obscure: true, autocomplete: "new-password", label: "Código Secreto" });
    const errorSlot = h("div");
    const btnSlot = h("div");
    let isLoading = false;
    let error = null;

    function renderDynamic() {
      errorSlot.replaceChildren(error ? h("p", { class: "error-text" }, error) : "");
      btnSlot.replaceChildren(PrimaryButton({ text: "Crear Cuenta", icon: "rocket_launch", backgroundColor: "var(--green-cta)", shadowColor: "var(--green-cta-shadow-alt)", isLoading, onPressed: register }));
    }

    async function register() {
      if (!email.input.value || !pass.input.value || !name.input.value) return;
      isLoading = true; error = null; renderDynamic();
      try {
        await AuthRepository.register({ email: email.input.value, password: pass.input.value, fullName: name.input.value });
        showSnackBar({ content: "Registro exitoso. Inicia sesión." });
        Lummy.Router.go("/login");
      } catch (e) {
        error = errorMessage(e);
      } finally {
        isLoading = false;
        if (el.isConnected) renderDynamic();
      }
    }
    renderDynamic();
    [name.input, email.input, pass.input].forEach((i) => i.addEventListener("keydown", (e) => { if (e.key === "Enter") register(); }));

    const label = (t) => h("label", { class: "label-large", style: { color: "var(--gray900)" } }, t);
    const el = h("section", { class: "screen" },
      AppBarCentered(),
      h("div", { class: "scroll" },
        h("div", { class: "auth-body" },
          h("div", { class: "auth-inner" },
            h("h1", { class: "display-medium center m0" }, "¿Estás listo?"),
            h("p", { class: "body-medium center m0", style: { marginTop: "8px", color: "var(--gray700)" } }, "Crea tu perfil para empezar tu propia aventura."),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "form-card register" },
              label("Nombre de Guerrero"), h("div", { style: { height: "8px" } }), name,
              h("div", { style: { height: "16px" } }),
              label("Correo Galáctico"), h("div", { style: { height: "8px" } }), email,
              h("div", { style: { height: "16px" } }),
              label("Código Secreto"), h("div", { style: { height: "8px" } }), pass,
              h("div", { style: { height: "32px" } }),
              errorSlot,
              btnSlot
            ),
            h("div", { style: { height: "32px" } }),
            h("div", { class: "footer-link" },
              h("span", { class: "body-medium" }, "¿Ya eres un jugador?"),
              h("button", { class: "text-btn", type: "button", onClick: () => Lummy.Router.go("/login") }, "Inicia Sesión")
            )
          )
        )
      )
    );
    return { el };
  };
})();
