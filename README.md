# Lummy — maqueta web (lummymock)

Maqueta funcional de **Lummy** hecha solo con **HTML, CSS y JavaScript**, sin frameworks, sin compilación y sin servidor. Es un port 1:1 de la app Flutter y del backend FastAPI del repositorio [`HafidJoss/Lummy`](https://github.com/HafidJoss/Lummy): mismo nombre, mismo diseño, mismos colores, misma estructura de pantallas y mismas reglas de juego.

**Única diferencia de contenido:** todas las preguntas del reto son de **Historia Regional de Ayacucho** en lugar de Programación Orientada a Objetos.

## Cómo usarla

Abre `index.html` en el navegador (doble clic) o sírvela con cualquier servidor estático:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

Cuenta de prueba: **demo@lummy.pe** / **lummy123**. También puedes registrarte con cualquier correo.

Todo está simulado: la "base de datos" vive en el `localStorage` del navegador, así que el progreso se conserva entre visitas.

## Qué se simula

| Repositorio original | Maqueta |
|---|---|
| Flutter + Riverpod + go_router | `js/core/state.js`, `js/core/router.js` |
| Dio + interceptores (token Bearer, 401 → login) | `js/core/http.js` |
| FastAPI `/api/v1/*` | `js/mock/server.js` (mismos endpoints y contratos JSON) |
| PostgreSQL (mismas tablas) | `js/mock/db.js` (localStorage) |
| Groq / Llama 3.3 que genera 5 preguntas de POO | `js/mock/ai_client.js` + `js/mock/question_bank.js` (historia de Ayacucho) |
| `AppColors`, `AppSpacing`, `AppShadows`, Quicksand | `css/styles.css` |

Pantallas: Login, Registro, Dashboard, Misiones, Reto (carrusel con temporizador), Clasificación (podio + lista + "tu posición"), Perfil (editar nombre/título, subir avatar, cerrar sesión) y diálogo de "¡Misión Completada!".

Reglas del backend replicadas:

- **XP:** +5 por acierto, −5 por error; se aplica al finalizar el reto (RF-012/013).
- **Niveles** según `level_rules` (1 a 5, igual que `seed_db.py`) (RF-014).
- **Piso antifrustración:** nunca bajas del XP mínimo de tu nivel (RF-015).
- **Ledger de XP** con entradas GAIN / LOSS / FLOOR_PROTECTION.
- **Ranking global** por XP y posición del usuario (RF-017 a RF-019).
- **Rotación temática anti-repetición:** excluye los temas de las últimas 15 respuestas y no repite preguntas ya vistas (RF-008).
- **Reintentos con backoff exponencial + jitter** en la "IA" (configurable para probar fallos).
- JWT simulado de 24 h, refresh token y logout con revocación de sesión (RF-002/003).
- Racha diaria, registro de eventos de aprendizaje (RF-020) y resultados de sesión.
- Pre-test / post-test y exportación anonimizada (RF-022/023), disponibles por API.

## Banco de preguntas

Hay 52 preguntas en 15 subtemas: primeros pobladores (Pikimachay), Huarpa, Wari, chankas, Vilcashuamán, fundación de Huamanga, Huamanga colonial, UNSCH, independencia, Batalla y Capitulación de Ayacucho, origen del nombre, rebelión iquichana, Andrés Avelino Cáceres, y tradiciones y patrimonio.

Cada pregunta usa el mismo formato JSON que el prompt de `groq_client.py`. Para agregar más preguntas, edita `js/mock/question_bank.js`.

> Es contenido de maqueta: conviene que un docente de historia lo revise antes de usarlo con estudiantes.

## Consola de desarrollo

En la consola del navegador:

```js
LummyMock.reset()                       // borra todo y vuelve a sembrar datos
LummyMock.db()                          // inspecciona la base de datos simulada
LummyMock.api('GET', '/leaderboard')    // llama a cualquier endpoint
LummyMock.analytics.submitTestAttempt({ testType: 'PRE_TEST', score: 7, totalQuestions: 10, durationSeconds: 300 })
LummyMock.analytics.exportData()
LummyMock.config.aiTransientFailureRate = 0.5  // simula fallos de la IA (reintentos)
```

## Estructura

```
index.html
css/styles.css
assets/        fuentes Quicksand, logo y mascota de Lummy, emojis 3D
js/core/       ui, estado, http, router, main_layout, íconos Material
js/mock/       db, banco de preguntas, cliente IA, servidor
js/features/   capa de datos + páginas (auth, dashboard, leaderboard, challenge_session)
js/app.js      punto de entrada (equivale a main.dart)
```

Créditos: logo y mascota de Lummy (el zorrito) del repositorio original; imágenes 3D de [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) de Microsoft (MIT); íconos Material Icons (Apache 2.0) y fuente Quicksand (SIL OFL), todo incluido localmente.
