/*
 * Banco de preguntas — Historia Regional de Ayacucho.
 *
 * Reemplaza al contenido de POO que generaba la IA (Groq / Llama 3.3) en el
 * backend original. Cada pregunta usa EXACTAMENTE el mismo formato JSON que el
 * prompt de `groq_client.py` le pide al modelo:
 *
 *   { text, topic, options: [{id, text} x4], correct_option_id, explanation }
 *
 * `AYACUCHO_SUBTOPICS` cumple el papel de `POO_SUBTOPICS`: es el catálogo de
 * subtemas sobre el que rota la generación (RF-008).
 *
 * Nota: contenido de maqueta. Conviene que un docente de historia lo revise
 * antes de usarlo con estudiantes.
 */
window.Lummy = window.Lummy || {};

Lummy.AYACUCHO_SUBTOPICS = [
  "Primeros pobladores (Pikimachay)",
  "Cultura Huarpa",
  "Cultura Wari",
  "Confederación Chanka",
  "Vilcashuamán incaico",
  "Fundación de Huamanga",
  "Huamanga colonial",
  "Universidad San Cristóbal de Huamanga",
  "Independencia en Ayacucho",
  "Batalla de Ayacucho",
  "Capitulación de Ayacucho",
  "El nombre de Ayacucho",
  "Rebelión de los iquichanos",
  "Andrés Avelino Cáceres",
  "Tradiciones y patrimonio ayacuchano",
];

Lummy.QUESTION_BANK = [
  // ── Primeros pobladores (Pikimachay) ───────────────────────────────
  {
    topic: "Primeros pobladores (Pikimachay)",
    text: "¿En qué cueva de Ayacucho se hallaron algunas de las evidencias de presencia humana más antiguas del Perú?",
    options: [
      { id: "A", text: "Lauricocha" },
      { id: "B", text: "Pikimachay" },
      { id: "C", text: "Toquepala" },
      { id: "D", text: "Guitarrero" },
    ],
    correct_option_id: "B",
    explanation: "Pikimachay, en la provincia de Huanta, es uno de los sitios clave para estudiar a los primeros pobladores andinos. Lauricocha está en Huánuco, Toquepala en Tacna y Guitarrero en Áncash.",
  },
  {
    topic: "Primeros pobladores (Pikimachay)",
    text: "¿Qué arqueólogo dirigió las excavaciones en Pikimachay a fines de la década de 1960?",
    options: [
      { id: "A", text: "Julio C. Tello" },
      { id: "B", text: "Max Uhle" },
      { id: "C", text: "Richard MacNeish" },
      { id: "D", text: "Luis G. Lumbreras" },
    ],
    correct_option_id: "C",
    explanation: "El estadounidense Richard MacNeish excavó Pikimachay dentro de su proyecto arqueológico en la zona de Ayacucho y Huanta.",
  },
  {
    topic: "Primeros pobladores (Pikimachay)",
    text: "En quechua, ¿qué significa el nombre «Pikimachay»?",
    options: [
      { id: "A", text: "Cueva de la pulga" },
      { id: "B", text: "Cueva del puma" },
      { id: "C", text: "Casa del sol" },
      { id: "D", text: "Cerro del cóndor" },
    ],
    correct_option_id: "A",
    explanation: "«Piki» es pulga y «machay» es cueva o abrigo rocoso: Pikimachay es la «cueva de la pulga».",
  },

  // ── Cultura Huarpa ──────────────────────────────────────────────────
  {
    topic: "Cultura Huarpa",
    text: "¿Qué cultura se desarrolló en Ayacucho antes de Wari y es considerada uno de sus antecedentes locales?",
    options: [
      { id: "A", text: "Chavín" },
      { id: "B", text: "Paracas" },
      { id: "C", text: "Mochica" },
      { id: "D", text: "Huarpa" },
    ],
    correct_option_id: "D",
    explanation: "La cultura Huarpa ocupó la cuenca de Ayacucho y sentó bases sociales y tecnológicas que luego aprovechó el Estado Wari.",
  },
  {
    topic: "Cultura Huarpa",
    text: "¿Por qué obras es recordada la cultura Huarpa en un territorio tan seco como Ayacucho?",
    options: [
      { id: "A", text: "Por sus grandes pirámides de adobe" },
      { id: "B", text: "Por sus andenes y canales de riego" },
      { id: "C", text: "Por sus puertos pesqueros" },
      { id: "D", text: "Por sus caminos amurallados" },
    ],
    correct_option_id: "B",
    explanation: "Los huarpa construyeron andenes y canales para cultivar en laderas áridas, un manejo del agua que fue clave para la región.",
  },
  {
    topic: "Cultura Huarpa",
    text: "¿En qué período de la historia andina se ubica la cultura Huarpa?",
    options: [
      { id: "A", text: "Horizonte Temprano" },
      { id: "B", text: "Horizonte Medio" },
      { id: "C", text: "Intermedio Temprano" },
      { id: "D", text: "Horizonte Tardío" },
    ],
    correct_option_id: "C",
    explanation: "Huarpa pertenece al Intermedio Temprano, la etapa de desarrollos regionales previa al Horizonte Medio, cuando surge Wari.",
  },

  // ── Cultura Wari ────────────────────────────────────────────────────
  {
    topic: "Cultura Wari",
    text: "¿Dónde se encontraba la capital del Estado Wari?",
    options: [
      { id: "A", text: "Cerca de la actual ciudad de Ayacucho" },
      { id: "B", text: "En el valle del Cusco" },
      { id: "C", text: "En la costa de Nasca" },
      { id: "D", text: "A orillas del lago Titicaca" },
    ],
    correct_option_id: "A",
    explanation: "El complejo arqueológico de Wari, capital de este Estado, está a pocos kilómetros de Huamanga, camino a Quinua.",
  },
  {
    topic: "Cultura Wari",
    text: "¿En qué período floreció el Estado Wari?",
    options: [
      { id: "A", text: "Horizonte Temprano" },
      { id: "B", text: "Horizonte Medio" },
      { id: "C", text: "Intermedio Tardío" },
      { id: "D", text: "Horizonte Tardío" },
    ],
    correct_option_id: "B",
    explanation: "Wari dominó gran parte de los Andes centrales durante el Horizonte Medio, aproximadamente entre los años 600 y 1000 d. C.",
  },
  {
    topic: "Cultura Wari",
    text: "¿Con qué cultura del altiplano compartió Wari imágenes religiosas como el «Dios de los Báculos»?",
    options: [
      { id: "A", text: "Chimú" },
      { id: "B", text: "Nasca" },
      { id: "C", text: "Lima" },
      { id: "D", text: "Tiahuanaco" },
    ],
    correct_option_id: "D",
    explanation: "Wari y Tiahuanaco compartieron una iconografía religiosa similar, aunque fueron sociedades políticamente distintas.",
  },
  {
    topic: "Cultura Wari",
    text: "¿Cuál de estos centros administrativos fue construido por los Wari fuera de Ayacucho?",
    options: [
      { id: "A", text: "Sacsayhuamán" },
      { id: "B", text: "Chan Chan" },
      { id: "C", text: "Pikillacta" },
      { id: "D", text: "Kuélap" },
    ],
    correct_option_id: "C",
    explanation: "Pikillacta, en el Cusco, es un centro administrativo Wari. Muestra cómo el Estado ayacuchano controló territorios lejanos.",
  },

  // ── Confederación Chanka ────────────────────────────────────────────
  {
    topic: "Confederación Chanka",
    text: "¿Qué pueblo, asentado entre Ayacucho y Apurímac, se enfrentó a los incas en el siglo XV?",
    options: [
      { id: "A", text: "Los chankas" },
      { id: "B", text: "Los chimú" },
      { id: "C", text: "Los collas" },
      { id: "D", text: "Los chachapoyas" },
    ],
    correct_option_id: "A",
    explanation: "Los chankas fueron una poderosa confederación de la sierra sur central que disputó la hegemonía a los incas.",
  },
  {
    topic: "Confederación Chanka",
    text: "Según la tradición incaica, ¿quién derrotó a los chankas cuando atacaron el Cusco?",
    options: [
      { id: "A", text: "Huayna Cápac" },
      { id: "B", text: "Manco Cápac" },
      { id: "C", text: "Atahualpa" },
      { id: "D", text: "Pachacútec (Inca Yupanqui)" },
    ],
    correct_option_id: "D",
    explanation: "La victoria sobre los chankas se atribuye a Inca Yupanqui, quien después tomó el nombre de Pachacútec e inició la expansión inca.",
  },
  {
    topic: "Confederación Chanka",
    text: "¿En qué actual provincia de Apurímac tuvieron los chankas uno de sus núcleos más importantes?",
    options: [
      { id: "A", text: "Cotabambas" },
      { id: "B", text: "Andahuaylas" },
      { id: "C", text: "Antabamba" },
      { id: "D", text: "Grau" },
    ],
    correct_option_id: "B",
    explanation: "Andahuaylas es reconocida como corazón del territorio chanka, vecino a la actual región Ayacucho.",
  },

  // ── Vilcashuamán incaico ────────────────────────────────────────────
  {
    topic: "Vilcashuamán incaico",
    text: "¿Qué importante centro administrativo y religioso inca se encuentra en la región Ayacucho?",
    options: [
      { id: "A", text: "Vilcashuamán" },
      { id: "B", text: "Ollantaytambo" },
      { id: "C", text: "Huánuco Pampa" },
      { id: "D", text: "Tambo Colorado" },
    ],
    correct_option_id: "A",
    explanation: "Vilcashuamán fue un centro clave en el Camino Inca entre el Cusco y el norte. Los otros sitios están en Cusco, Huánuco e Ica.",
  },
  {
    topic: "Vilcashuamán incaico",
    text: "¿Cómo se llama la plataforma ceremonial escalonada que se conserva en Vilcashuamán?",
    options: [
      { id: "A", text: "Intihuatana" },
      { id: "B", text: "Ushnu" },
      { id: "C", text: "Kallanka" },
      { id: "D", text: "Acllahuasi" },
    ],
    correct_option_id: "B",
    explanation: "El ushnu de Vilcashuamán es una pirámide trunca de cinco niveles usada para ceremonias y actos de poder del Inca.",
  },
  {
    topic: "Vilcashuamán incaico",
    text: "¿Qué edificio colonial se levantó sobre el Templo del Sol y de la Luna de Vilcashuamán?",
    options: [
      { id: "A", text: "La Catedral de Huamanga" },
      { id: "B", text: "El convento de Santa Clara" },
      { id: "C", text: "La iglesia de San Juan Bautista" },
      { id: "D", text: "El templo de Santo Domingo" },
    ],
    correct_option_id: "C",
    explanation: "Los españoles edificaron la iglesia de San Juan Bautista sobre los muros incaicos del templo, una superposición típica de la evangelización.",
  },

  // ── Fundación de Huamanga ───────────────────────────────────────────
  {
    topic: "Fundación de Huamanga",
    text: "¿Con qué nombre fue fundada la ciudad de Huamanga en 1539?",
    options: [
      { id: "A", text: "San Juan de la Frontera de Huamanga" },
      { id: "B", text: "Villa Rica de Huamanga" },
      { id: "C", text: "Ciudad de los Reyes de Huamanga" },
      { id: "D", text: "San Cristóbal de la Sierra" },
    ],
    correct_option_id: "A",
    explanation: "Se llamó San Juan de la Frontera de Huamanga porque era una ciudad de frontera frente a la resistencia inca.",
  },
  {
    topic: "Fundación de Huamanga",
    text: "¿Quién dispuso la fundación de Huamanga?",
    options: [
      { id: "A", text: "Diego de Almagro" },
      { id: "B", text: "Francisco Pizarro" },
      { id: "C", text: "Pedro de la Gasca" },
      { id: "D", text: "El virrey Toledo" },
    ],
    correct_option_id: "B",
    explanation: "Francisco Pizarro ordenó fundar Huamanga en 1539 para asegurar el camino entre Lima y el Cusco.",
  },
  {
    topic: "Fundación de Huamanga",
    text: "¿Qué amenaza buscaban contener los españoles al fundar Huamanga?",
    options: [
      { id: "A", text: "Los ataques de piratas ingleses" },
      { id: "B", text: "La rebelión de Túpac Amaru II" },
      { id: "C", text: "La resistencia de Manco Inca desde Vilcabamba" },
      { id: "D", text: "Las incursiones portuguesas" },
    ],
    correct_option_id: "C",
    explanation: "Manco Inca resistía desde Vilcabamba y atacaba el camino Lima–Cusco; Huamanga se fundó como bastión entre ambas ciudades.",
  },
  {
    topic: "Fundación de Huamanga",
    text: "¿En qué año se trasladó Huamanga a su ubicación actual?",
    options: [
      { id: "A", text: "1536" },
      { id: "B", text: "1545" },
      { id: "C", text: "1540" },
      { id: "D", text: "1572" },
    ],
    correct_option_id: "C",
    explanation: "Tras fundarse en 1539 en otro lugar, la ciudad se trasladó en 1540 al valle donde se encuentra hoy.",
  },

  // ── Huamanga colonial ───────────────────────────────────────────────
  {
    topic: "Huamanga colonial",
    text: "¿Por cuántos templos es tradicionalmente famosa Huamanga?",
    options: [
      { id: "A", text: "12" },
      { id: "B", text: "33" },
      { id: "C", text: "50" },
      { id: "D", text: "7" },
    ],
    correct_option_id: "B",
    explanation: "La tradición habla de las 33 iglesias de Huamanga, número asociado a la edad de Cristo; es parte de su identidad colonial.",
  },
  {
    topic: "Huamanga colonial",
    text: "¿Qué piedra blanca y blanda es típica de la artesanía tallada de Ayacucho?",
    options: [
      { id: "A", text: "Piedra de Huamanga (alabastro)" },
      { id: "B", text: "Obsidiana" },
      { id: "C", text: "Granito" },
      { id: "D", text: "Piedra de sillar" },
    ],
    correct_option_id: "A",
    explanation: "La piedra de Huamanga es un alabastro fácil de tallar, usado desde la colonia para imágenes religiosas y figuras.",
  },
  {
    topic: "Huamanga colonial",
    text: "¿Qué ruta hacía estratégica a Huamanga durante la colonia?",
    options: [
      { id: "A", text: "El camino entre Lima y el Cusco" },
      { id: "B", text: "La ruta marítima a Panamá" },
      { id: "C", text: "El camino a la Amazonía brasileña" },
      { id: "D", text: "La ruta a Chile por la costa" },
    ],
    correct_option_id: "A",
    explanation: "Huamanga era una parada obligada en el camino entre Lima y el Cusco, lo que impulsó su comercio y su vida religiosa.",
  },

  // ── Universidad San Cristóbal de Huamanga ───────────────────────────
  {
    topic: "Universidad San Cristóbal de Huamanga",
    text: "¿En qué año se fundó la Universidad San Cristóbal de Huamanga?",
    options: [
      { id: "A", text: "1551" },
      { id: "B", text: "1824" },
      { id: "C", text: "1677" },
      { id: "D", text: "1959" },
    ],
    correct_option_id: "C",
    explanation: "Fue fundada en 1677, lo que la convierte en una de las universidades más antiguas del Perú. 1551 corresponde a San Marcos.",
  },
  {
    topic: "Universidad San Cristóbal de Huamanga",
    text: "¿Quién impulsó la fundación de la Universidad San Cristóbal de Huamanga?",
    options: [
      { id: "A", text: "El obispo Cristóbal de Castilla y Zamora" },
      { id: "B", text: "El virrey Amat" },
      { id: "C", text: "Simón Bolívar" },
      { id: "D", text: "Fray Bartolomé de las Casas" },
    ],
    correct_option_id: "A",
    explanation: "El obispo de Huamanga Cristóbal de Castilla y Zamora promovió su creación; por eso la universidad lleva el nombre de San Cristóbal.",
  },
  {
    topic: "Universidad San Cristóbal de Huamanga",
    text: "Después de permanecer cerrada desde fines del siglo XIX, ¿en qué año reabrió la UNSCH?",
    options: [
      { id: "A", text: "1959" },
      { id: "B", text: "1921" },
      { id: "C", text: "1985" },
      { id: "D", text: "1900" },
    ],
    correct_option_id: "A",
    explanation: "La universidad se cerró en 1886, tras la Guerra del Pacífico, y reabrió en 1959.",
  },

  // ── Independencia en Ayacucho ───────────────────────────────────────
  {
    topic: "Independencia en Ayacucho",
    text: "¿Qué heroína de Huamanga fue fusilada en 1822 por negarse a delatar a los patriotas?",
    options: [
      { id: "A", text: "Micaela Bastidas" },
      { id: "B", text: "María Parado de Bellido" },
      { id: "C", text: "Tomasa Tito Condemayta" },
      { id: "D", text: "Juana Azurduy" },
    ],
    correct_option_id: "B",
    explanation: "María Parado de Bellido informaba a los patriotas sobre los movimientos realistas. Fue capturada y fusilada en Huamanga en 1822.",
  },
  {
    topic: "Independencia en Ayacucho",
    text: "¿A quién enviaba María Parado de Bellido los mensajes sobre los movimientos realistas?",
    options: [
      { id: "A", text: "Al virrey La Serna" },
      { id: "B", text: "A José de San Martín directamente" },
      { id: "C", text: "A su esposo, que combatía en las guerrillas patriotas" },
      { id: "D", text: "Al obispo de Huamanga" },
    ],
    correct_option_id: "C",
    explanation: "Sus cartas iban dirigidas a su esposo, Mariano Bellido, que formaba parte de las guerrillas patriotas.",
  },
  {
    topic: "Independencia en Ayacucho",
    text: "¿Qué pueblo ayacuchano fue incendiado por las tropas realistas en 1821 por apoyar la causa patriota?",
    options: [
      { id: "A", text: "Quinua" },
      { id: "B", text: "Huanta" },
      { id: "C", text: "Cangallo" },
      { id: "D", text: "Vilcashuamán" },
    ],
    correct_option_id: "C",
    explanation: "Cangallo fue castigado por los realistas por su respaldo a las montoneras patriotas; su resistencia lo volvió símbolo regional.",
  },
  {
    topic: "Independencia en Ayacucho",
    text: "¿Qué líder dirigió montoneras patriotas en Paras, en la provincia de Cangallo?",
    options: [
      { id: "A", text: "Basilio Auqui" },
      { id: "B", text: "Mateo Pumacahua" },
      { id: "C", text: "José Gabriel Condorcanqui" },
      { id: "D", text: "Juan Santos Atahualpa" },
    ],
    correct_option_id: "A",
    explanation: "Basilio Auqui, líder indígena de Paras, encabezó montoneras que hostigaron a las tropas realistas en la zona de Cangallo.",
  },

  // ── Batalla de Ayacucho ─────────────────────────────────────────────
  {
    topic: "Batalla de Ayacucho",
    text: "¿En qué fecha se libró la Batalla de Ayacucho?",
    options: [
      { id: "A", text: "28 de julio de 1821" },
      { id: "B", text: "6 de agosto de 1824" },
      { id: "C", text: "9 de diciembre de 1824" },
      { id: "D", text: "15 de febrero de 1825" },
    ],
    correct_option_id: "C",
    explanation: "La batalla fue el 9 de diciembre de 1824. El 6 de agosto de 1824 fue la Batalla de Junín.",
  },
  {
    topic: "Batalla de Ayacucho",
    text: "¿En qué lugar se libró la Batalla de Ayacucho?",
    options: [
      { id: "A", text: "Pampa de la Quinua" },
      { id: "B", text: "Pampa de Junín" },
      { id: "C", text: "Llanura de Vilcashuamán" },
      { id: "D", text: "Valle de Huanta" },
    ],
    correct_option_id: "A",
    explanation: "Se combatió en la Pampa de la Quinua, hoy Santuario Histórico, a unos 37 km de Huamanga.",
  },
  {
    topic: "Batalla de Ayacucho",
    text: "¿Quién comandó al ejército patriota en la Batalla de Ayacucho?",
    options: [
      { id: "A", text: "Simón Bolívar" },
      { id: "B", text: "José de San Martín" },
      { id: "C", text: "Antonio José de Sucre" },
      { id: "D", text: "Andrés de Santa Cruz" },
    ],
    correct_option_id: "C",
    explanation: "El general Antonio José de Sucre dirigió al Ejército Unido Libertador; Bolívar no estuvo presente en la batalla.",
  },
  {
    topic: "Batalla de Ayacucho",
    text: "¿Qué virrey fue herido y capturado en la Batalla de Ayacucho?",
    options: [
      { id: "A", text: "José Fernando de Abascal" },
      { id: "B", text: "Joaquín de la Pezuela" },
      { id: "C", text: "José de la Serna" },
      { id: "D", text: "Manuel de Amat" },
    ],
    correct_option_id: "C",
    explanation: "El virrey José de la Serna cayó herido y prisionero, lo que dejó a los realistas sin conducción.",
  },
  {
    topic: "Batalla de Ayacucho",
    text: "¿Qué general patriota lanzó la célebre orden «¡Armas a discreción, paso de vencedores!»?",
    options: [
      { id: "A", text: "José María Córdova" },
      { id: "B", text: "Guillermo Miller" },
      { id: "C", text: "José de La Mar" },
      { id: "D", text: "Agustín Gamarra" },
    ],
    correct_option_id: "A",
    explanation: "El joven general José María Córdova dio esa orden al lanzar a su división al ataque decisivo.",
  },
  {
    topic: "Batalla de Ayacucho",
    text: "¿Qué monumento conmemora la Batalla de Ayacucho en la Pampa de la Quinua?",
    options: [
      { id: "A", text: "Un obelisco" },
      { id: "B", text: "Un arco de triunfo" },
      { id: "C", text: "Una estatua ecuestre de Bolívar" },
      { id: "D", text: "Una columna romana" },
    ],
    correct_option_id: "A",
    explanation: "El obelisco de la Pampa de la Quinua, de unos 44 metros, se inauguró por el sesquicentenario de la batalla.",
  },

  // ── Capitulación de Ayacucho ────────────────────────────────────────
  {
    topic: "Capitulación de Ayacucho",
    text: "¿Qué jefe realista firmó la Capitulación de Ayacucho junto a Sucre?",
    options: [
      { id: "A", text: "José Ramón Rodil" },
      { id: "B", text: "José de Canterac" },
      { id: "C", text: "Jerónimo Valdés" },
      { id: "D", text: "Pedro Antonio Olañeta" },
    ],
    correct_option_id: "B",
    explanation: "Con el virrey prisionero, el general José de Canterac firmó la capitulación el mismo 9 de diciembre de 1824.",
  },
  {
    topic: "Capitulación de Ayacucho",
    text: "¿Qué consecuencia tuvo la Capitulación de Ayacucho?",
    options: [
      { id: "A", text: "Inició la Guerra del Pacífico" },
      { id: "B", text: "Creó la Confederación Perú-Boliviana" },
      { id: "C", text: "Selló el fin del dominio militar español en el Perú" },
      { id: "D", text: "Fundó la ciudad de Huamanga" },
    ],
    correct_option_id: "C",
    explanation: "La capitulación puso fin al poder militar realista en el Perú y prácticamente cerró las guerras de independencia sudamericanas.",
  },
  {
    topic: "Capitulación de Ayacucho",
    text: "¿Qué jefe realista resistió en las fortalezas del Callao hasta 1826, pese a la capitulación?",
    options: [
      { id: "A", text: "José Ramón Rodil" },
      { id: "B", text: "José de Canterac" },
      { id: "C", text: "José Carratalá" },
      { id: "D", text: "Juan Antonio Monet" },
    ],
    correct_option_id: "A",
    explanation: "José Ramón Rodil no aceptó la capitulación y resistió en el Real Felipe del Callao hasta enero de 1826.",
  },

  // ── El nombre de Ayacucho ───────────────────────────────────────────
  {
    topic: "El nombre de Ayacucho",
    text: "¿Quién cambió el nombre de la ciudad de Huamanga por el de Ayacucho en 1825?",
    options: [
      { id: "A", text: "Antonio José de Sucre" },
      { id: "B", text: "Simón Bolívar" },
      { id: "C", text: "Ramón Castilla" },
      { id: "D", text: "José de San Martín" },
    ],
    correct_option_id: "B",
    explanation: "Simón Bolívar decretó en 1825 el nuevo nombre para honrar la victoria de la batalla. Hoy «Huamanga» sigue siendo el nombre de la provincia.",
  },
  {
    topic: "El nombre de Ayacucho",
    text: "¿Qué significa la palabra quechua «Ayacucho»?",
    options: [
      { id: "A", text: "Tierra del sol" },
      { id: "B", text: "Rincón de los muertos" },
      { id: "C", text: "Ciudad de piedra" },
      { id: "D", text: "Valle sagrado" },
    ],
    correct_option_id: "B",
    explanation: "Viene de «aya» (muerto) y «kuchu» (rincón): «rincón de los muertos».",
  },

  // ── Rebelión de los iquichanos ──────────────────────────────────────
  {
    topic: "Rebelión de los iquichanos",
    text: "¿Quién encabezó la rebelión de los iquichanos en Huanta después de la independencia?",
    options: [
      { id: "A", text: "Antonio Huachaca" },
      { id: "B", text: "Basilio Auqui" },
      { id: "C", text: "Atusparia" },
      { id: "D", text: "Juan Bustamante" },
    ],
    correct_option_id: "A",
    explanation: "Antonio Huachaca lideró a los campesinos iquichanos, que se levantaron contra la naciente república entre 1826 y 1828.",
  },
  {
    topic: "Rebelión de los iquichanos",
    text: "¿En qué provincia ayacuchana vivían los iquichanos?",
    options: [
      { id: "A", text: "Lucanas" },
      { id: "B", text: "Huanta" },
      { id: "C", text: "Parinacochas" },
      { id: "D", text: "Sucre" },
    ],
    correct_option_id: "B",
    explanation: "Los iquichanos eran comunidades de las alturas de Huanta.",
  },
  {
    topic: "Rebelión de los iquichanos",
    text: "¿Qué causa decían defender los iquichanos en su rebelión de 1826–1828?",
    options: [
      { id: "A", text: "La unión con Bolivia" },
      { id: "B", text: "La causa del rey de España" },
      { id: "C", text: "La independencia de Ayacucho" },
      { id: "D", text: "El regreso de los incas" },
    ],
    correct_option_id: "B",
    explanation: "Se proclamaron defensores del rey, aunque los historiadores señalan que también reaccionaban contra cargas y abusos de la nueva república.",
  },

  // ── Andrés Avelino Cáceres ──────────────────────────────────────────
  {
    topic: "Andrés Avelino Cáceres",
    text: "¿Con qué apodo se conoce al ayacuchano Andrés Avelino Cáceres?",
    options: [
      { id: "A", text: "El Gran Mariscal" },
      { id: "B", text: "El Brujo de los Andes" },
      { id: "C", text: "El Libertador" },
      { id: "D", text: "El Tigre del Sur" },
    ],
    correct_option_id: "B",
    explanation: "Sus enemigos lo llamaron «el Brujo de los Andes» por su habilidad para moverse y sorprender en la sierra.",
  },
  {
    topic: "Andrés Avelino Cáceres",
    text: "¿Qué campaña dirigió Cáceres durante la Guerra del Pacífico?",
    options: [
      { id: "A", text: "La Campaña de la Breña" },
      { id: "B", text: "La Campaña Naval" },
      { id: "C", text: "La Campaña de Tarapacá" },
      { id: "D", text: "La Campaña del Sur" },
    ],
    correct_option_id: "A",
    explanation: "Con guerrillas campesinas de la sierra central, Cáceres resistió la ocupación chilena en la Campaña de la Breña (1881–1883).",
  },
  {
    topic: "Andrés Avelino Cáceres",
    text: "¿Qué cargo llegó a ocupar Andrés Avelino Cáceres después de la guerra?",
    options: [
      { id: "A", text: "Arzobispo de Lima" },
      { id: "B", text: "Rector de la UNSCH" },
      { id: "C", text: "Presidente del Perú" },
      { id: "D", text: "Virrey del Perú" },
    ],
    correct_option_id: "C",
    explanation: "Cáceres fue presidente del Perú en dos ocasiones a fines del siglo XIX.",
  },

  // ── Tradiciones y patrimonio ayacuchano ─────────────────────────────
  {
    topic: "Tradiciones y patrimonio ayacuchano",
    text: "¿Qué celebración religiosa de Ayacucho es una de las más famosas del Perú?",
    options: [
      { id: "A", text: "El Inti Raymi" },
      { id: "B", text: "La Semana Santa" },
      { id: "C", text: "La Virgen de la Candelaria" },
      { id: "D", text: "El Señor de los Milagros" },
    ],
    correct_option_id: "B",
    explanation: "La Semana Santa de Ayacucho, con sus procesiones y alfombras de flores, atrae a visitantes de todo el país.",
  },
  {
    topic: "Tradiciones y patrimonio ayacuchano",
    text: "¿De qué objeto colonial deriva el retablo ayacuchano?",
    options: [
      { id: "A", text: "Del cajón San Marcos" },
      { id: "B", text: "Del baúl de los conquistadores" },
      { id: "C", text: "Del altar mayor de la catedral" },
      { id: "D", text: "De las cajas de música europeas" },
    ],
    correct_option_id: "A",
    explanation: "El cajón San Marcos era un altar portátil que llevaban los pastores y arrieros para proteger su ganado; de él nace el retablo.",
  },
  {
    topic: "Tradiciones y patrimonio ayacuchano",
    text: "¿Qué retablista ayacuchano recibió el Premio Nacional de Arte en 1975?",
    options: [
      { id: "A", text: "Joaquín López Antay" },
      { id: "B", text: "José Sabogal" },
      { id: "C", text: "Fernando de Szyszlo" },
      { id: "D", text: "Mario Urteaga" },
    ],
    correct_option_id: "A",
    explanation: "El premio a Joaquín López Antay fue un hito: por primera vez el arte popular recibía ese reconocimiento nacional.",
  },
  {
    topic: "Tradiciones y patrimonio ayacuchano",
    text: "¿Qué danza, practicada en Ayacucho, Huancavelica y Apurímac, fue reconocida por la UNESCO como Patrimonio Cultural Inmaterial?",
    options: [
      { id: "A", text: "La marinera" },
      { id: "B", text: "La danza de tijeras" },
      { id: "C", text: "La diablada" },
      { id: "D", text: "El huaylarsh" },
    ],
    correct_option_id: "B",
    explanation: "La danza de tijeras fue inscrita por la UNESCO en 2010. Sus danzantes, los danzaq, compiten en pruebas de destreza.",
  },
  {
    topic: "Tradiciones y patrimonio ayacuchano",
    text: "¿En qué distrito ayacuchano son famosas las iglesitas de cerámica que se colocan en los techos?",
    options: [
      { id: "A", text: "Quinua" },
      { id: "B", text: "Sarhua" },
      { id: "C", text: "Vilcashuamán" },
      { id: "D", text: "Coracora" },
    ],
    correct_option_id: "A",
    explanation: "Los ceramistas de Quinua elaboran las iglesitas que protegen y bendicen las casas. Sarhua, en cambio, es conocida por sus tablas pintadas.",
  },
];
