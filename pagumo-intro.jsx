/* Finca de Carabás — Biblioteca de animación · Episodio 04
   "El misterio del apellido fantasma · PAGUMO"

   Una sola fuente, varias ESCENAS seleccionables (Tweaks → Escena). Cada escena
   es un vídeo exportable independiente (Share → Export → Video) a su duración nativa,
   para arrastrar a la línea de tiempo de CapCut / DaVinci.

   - intro-a / intro-b : cortinillas de apertura (recorrido lento por toda la prueba)
   - retrato · ciudad · boe · mapa · cuaderno · cierre : INSERTOS de un solo detalle,
     Ken Burns lentísimo con reposo al entrar y al salir.

   Cámara: smootherstep (velocidad y aceleración nulas en los extremos → sin tirones).
   Lee Stage/useTime/Easing de window (animations.jsx). */

const { Stage, useTime, Easing } = window;

const IMG = "assets/pagumo-master.png";
const W = 1920, H = 1080;

/* ---- Paleta de marca (Finca de Carabás) ---- */
const GOLD = "#c8a04a";
const GOLD_BRIGHT = "#ecd49a";
const GOLD_HI = "#d9b768";
const IVORY = "#f4ecd8";
const INK = "#0c0d0a";

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
// Easing muy suave (smootherstep): reposo en los extremos, deriva lenta en medio.
function smoother(p) { return p * p * p * (p * (p * 6 - 15) + 10); }

/* ============================================================
   ESCENAS
   cam: { t, cx, cy, z }  — cx/cy = centro de interés (fracción de la imagen).
   Las cortinillas tienen tramos de viaje (~8 s) y reposos (~5 s) casi inmóviles.
   Los insertos son UN tramo continuo lentísimo (un detalle por clip).
   underline / manila / route / wave: motivos opcionales por escena.
   ============================================================ */
const SCENES = {

  /* ---------- CORTINILLA A · reposado (plano general primero) ---------- */
  "intro-a": {
    label: "Intro A · Reposado", dur: 80,
    cams: [
      { t: 0.0,  cx: 0.500, cy: 0.500, z: 1.03 },  // plano general
      { t: 8.0,  cx: 0.500, cy: 0.500, z: 1.075 }, // empuje muy lento (solo zoom)
      { t: 16.5, cx: 0.116, cy: 0.250, z: 1.78 },  // RETRATO (diagonal suave, 8,5 s)
      { t: 21.5, cx: 0.110, cy: 0.242, z: 1.81 },  // reposo ~5 s
      { t: 30.0, cx: 0.112, cy: 0.652, z: 1.78 },  // BOE 1967 (descenso lado izq)
      { t: 35.0, cx: 0.109, cy: 0.660, z: 1.81 },  // reposo
      { t: 43.5, cx: 0.470, cy: 0.786, z: 1.78 },  // MICRÓFONO + ONDA (paneo lateral)
      { t: 48.5, cx: 0.470, cy: 0.781, z: 1.81 },  // reposo (onda)
      { t: 56.5, cx: 0.500, cy: 0.478, z: 1.55 },  // TÍTULO (sube + abre un poco)
      { t: 61.0, cx: 0.503, cy: 0.468, z: 1.60 },  // reposo
      { t: 68.5, cx: 0.786, cy: 0.150, z: 1.70 },  // MAPA FILIPINAS (diagonal)
      { t: 72.0, cx: 0.730, cy: 0.193, z: 1.84 },  // deriva hacia Manila
      { t: 80.0, cx: 0.688, cy: 0.852, z: 1.86 },  // descenso → CUADERNO (congela)
    ],
    caps: [
      { start: 0.8,  end: 8.4,  eyebrow: "Bitácora genealógica · Proyecto RJR / Cuadra", title: "EL APELLIDO FANTASMA", sub: "Memoria familiar · genealogía documental" },
      { start: 16.5, end: 23.0, eyebrow: "Retrato de familia", title: "MANILA · 1915", sub: "Donde empieza el rastro" },
      { start: 30.0, end: 36.5, eyebrow: "Documento primario", title: "BOLETÍN OFICIAL DEL ESTADO", sub: "5 de agosto de 1967 · Dirección General de Correos" },
      { start: 43.5, end: 50.0, eyebrow: "Voces del pasado · Verdades por descubrir", title: "LA VOZ DE SU AMO", sub: "Se escucha cómo se construye la prueba" },
      { start: 56.5, end: 62.5, eyebrow: "Episodio 04 · La Voz de su Amo", title: "UN NOMBRE BORRADO", sub: "El apellido que la familia perdió" },
      { start: 68.5, end: 73.0, eyebrow: "La ruta del apellido", title: "FILIPINAS", sub: "De Luzón al Mar de Joló" },
      { start: 74.0, end: 82.0, eyebrow: "La investigación continúa…", title: "¿ORIGEN FILIPINO?", sub: "Archivo por archivo" },
    ],
    wave: [42.5, 50.5],
    manila: [71.0, 74.5],
    underline: { win: [74.0, 82.0], a: { fx: 0.642, fy: 0.912 }, b: { fx: 0.726, fy: 0.912 } },
  },

  /* ---------- CORTINILLA B · contemplativo (abre íntimo en la mirada) ---------- */
  "intro-b": {
    label: "Intro B · Contemplativo", dur: 80,
    cams: [
      { t: 0.0,  cx: 0.110, cy: 0.230, z: 1.98 },  // abre íntimo: la mirada
      { t: 7.0,  cx: 0.116, cy: 0.246, z: 1.92 },  // deriva lentísima sobre el rostro
      { t: 16.0, cx: 0.500, cy: 0.500, z: 1.05 },  // retroceso largo al plano general
      { t: 21.0, cx: 0.500, cy: 0.499, z: 1.09 },  // empuje mínimo
      { t: 30.0, cx: 0.112, cy: 0.652, z: 1.78 },  // BOE 1967
      { t: 35.0, cx: 0.109, cy: 0.660, z: 1.81 },  // reposo
      { t: 43.5, cx: 0.470, cy: 0.786, z: 1.78 },  // MICRÓFONO + ONDA
      { t: 48.5, cx: 0.470, cy: 0.781, z: 1.81 },  // reposo (onda)
      { t: 56.5, cx: 0.500, cy: 0.478, z: 1.55 },  // TÍTULO
      { t: 61.0, cx: 0.503, cy: 0.468, z: 1.60 },  // reposo
      { t: 68.5, cx: 0.786, cy: 0.150, z: 1.70 },  // MAPA
      { t: 72.0, cx: 0.730, cy: 0.193, z: 1.84 },  // → Manila
      { t: 80.0, cx: 0.688, cy: 0.852, z: 1.86 },  // descenso → CUADERNO (congela)
    ],
    caps: [
      { start: 0.8,  end: 7.6,  eyebrow: "Retrato de familia", title: "MANILA · 1915", sub: "Una mirada que guarda un secreto" },
      { start: 16.0, end: 22.0, eyebrow: "Bitácora genealógica · Proyecto RJR / Cuadra", title: "EL APELLIDO FANTASMA", sub: "Memoria familiar · genealogía documental" },
      { start: 30.0, end: 36.5, eyebrow: "Documento primario", title: "BOLETÍN OFICIAL DEL ESTADO", sub: "5 de agosto de 1967" },
      { start: 43.5, end: 50.0, eyebrow: "Voces del pasado · Verdades por descubrir", title: "LA VOZ DE SU AMO", sub: "Se escucha cómo se construye la prueba" },
      { start: 56.5, end: 62.5, eyebrow: "Episodio 04 · La Voz de su Amo", title: "UN NOMBRE BORRADO", sub: "El apellido que la familia perdió" },
      { start: 68.5, end: 73.0, eyebrow: "La ruta del apellido", title: "FILIPINAS", sub: "De Luzón al Mar de Joló" },
      { start: 74.0, end: 82.0, eyebrow: "La investigación continúa…", title: "¿ORIGEN FILIPINO?", sub: "Archivo por archivo" },
    ],
    wave: [42.5, 50.5],
    manila: [71.0, 74.5],
    underline: { win: [74.0, 82.0], a: { fx: 0.642, fy: 0.912 }, b: { fx: 0.726, fy: 0.912 } },
  },

  /* ---------- INSERTO · RETRATO (Manila 1915) ---------- */
  "retrato": {
    label: "Inserto · Retrato 1915", dur: 13,
    cams: [
      { t: 0.0,  cx: 0.120, cy: 0.258, z: 1.60 },  // entra (rostro completo)
      { t: 13.0, cx: 0.100, cy: 0.222, z: 1.86 },  // empuje lentísimo hacia el rostro
    ],
    caps: [
      { start: 1.6, end: 11.0, eyebrow: "Retrato de familia · fotografía restaurada", title: "MANILA · 1915", sub: "El rostro donde empieza el rastro" },
    ],
  },

  /* ---------- INSERTO · CIUDAD (ambiente Madrid 1915) ---------- */
  "ciudad": {
    label: "Inserto · Ciudad 1915", dur: 12,
    cams: [
      { t: 0.0,  cx: 0.300, cy: 0.600, z: 1.62 },
      { t: 12.0, cx: 0.262, cy: 0.700, z: 1.80 },  // deriva lenta abajo-izq por la plaza
    ],
    caps: [
      { start: 1.4, end: 10.0, eyebrow: "Ambiente de época · recreación rotulada", title: "MADRID · 1915", sub: "Calle, parroquia, hospital" },
    ],
  },

  /* ---------- INSERTO · BOE 1967 (documento primario + subrayado "Pagumo") ---------- */
  "boe": {
    label: "Inserto · BOE 1967", dur: 15,
    cams: [
      { t: 0.0,  cx: 0.105, cy: 0.575, z: 1.66 },  // cabecera del acta
      { t: 15.0, cx: 0.122, cy: 0.770, z: 1.74 },  // descenso lento hasta el sello
    ],
    caps: [
      { start: 1.4, end: 12.0, eyebrow: "Documento primario · fuente citada", title: "BOLETÍN OFICIAL DEL ESTADO", sub: "5 de agosto de 1967 · Dirección General de Correos" },
    ],
  },

  /* ---------- INSERTO · MAPA (Filipinas + ruta + pulso Manila) ---------- */
  "mapa": {
    label: "Inserto · Mapa Filipinas", dur: 15,
    cams: [
      { t: 0.0,  cx: 0.855, cy: 0.120, z: 1.52 },  // entra arriba-der (compás / FILIPINAS)
      { t: 15.0, cx: 0.705, cy: 0.300, z: 1.74 },  // paneo lento abajo-izq por el archipiélago
    ],
    caps: [
      { start: 1.4, end: 12.0, eyebrow: "La ruta del apellido · cartografía", title: "FILIPINAS · 1915", sub: "De Luzón al Mar de Joló" },
    ],
    manila: [5.5, 15.0],
    route: { win: [6.5, 14.0], from: { fx: 0.726, fy: 0.188 }, to: { fx: 0.470, fy: 0.430 }, label: "→ Madrid, 1915" },
  },

  /* ---------- INSERTO · CUADERNO (la investigación continúa) ---------- */
  "cuaderno": {
    label: "Inserto · Cuaderno", dur: 13,
    cams: [
      { t: 0.0,  cx: 0.660, cy: 0.730, z: 1.62 },  // "La investigación continúa…"
      { t: 13.0, cx: 0.702, cy: 0.878, z: 1.82 },  // descenso por la lista → ¿Origen filipino?
    ],
    caps: [
      { start: 1.4, end: 14.0, eyebrow: "La investigación continúa…", title: "¿ORIGEN FILIPINO?", sub: "Archivo por archivo" },
    ],
    underline: { win: [8.0, 13.0], a: { fx: 0.642, fy: 0.912 }, b: { fx: 0.726, fy: 0.912 } },
  },

  /* ---------- INSERTO · CIERRE (placa La Voz de su Amo) ---------- */
  "cierre": {
    label: "Cierre · La Voz de su Amo", dur: 11,
    cams: [
      { t: 0.0,  cx: 0.500, cy: 0.395, z: 1.26 },
      { t: 11.0, cx: 0.492, cy: 0.420, z: 1.40 },  // empuje suave a la placa del título
    ],
    caps: [
      { start: 1.4, end: 12.0, center: true, eyebrow: "Finca de Carabás · Episodio 04", title: "LA VOZ DE SU AMO", sub: "Voces del pasado · Verdades por descubrir" },
    ],
  },
};

/* ---- proyección y muestreo de cámara ---- */
function camAt(scene, t) {
  const cams = SCENES[scene].cams;
  for (let i = 0; i < cams.length - 1; i++) {
    const a = cams[i], b = cams[i + 1];
    if (t <= b.t) {
      const span = b.t - a.t;
      let p = span <= 0 ? 1 : (t - a.t) / span;
      p = clamp(p, 0, 1);
      const e = smoother(p);
      return {
        cx: a.cx + (b.cx - a.cx) * e,
        cy: a.cy + (b.cy - a.cy) * e,
        z: a.z + (b.z - a.z) * e,
      };
    }
  }
  const last = cams[cams.length - 1];
  return { cx: last.cx, cy: last.cy, z: last.z };
}

// posición en pantalla (px del lienzo 1920×1080) de un punto de la imagen, dada la cámara
function project(cam, fx, fy) {
  return {
    x: 960 + cam.z * W * (fx - cam.cx),
    y: 540 + cam.z * H * (fy - cam.cy),
  };
}

// rampa de opacidad para una ventana [start,end] con fundidos
function windowOpacity(t, start, end, fadeIn = 0.6, fadeOut = 0.7) {
  if (t < start || t > end) return 0;
  const a = Math.min(1, (t - start) / fadeIn);
  const b = Math.min(1, (end - t) / fadeOut);
  return Math.max(0, Math.min(a, b));
}

/* ============================================================
   Cintillo documental (lower third o centrado en el cierre)
   ============================================================ */
function Chyron({ cap, t }) {
  const op = windowOpacity(t, cap.start, cap.end, 0.9, 0.9);
  if (op <= 0.001) return null;
  const rise = (1 - Easing.easeOutCubic(Math.min(1, (t - cap.start) / 1.2))) * 16;
  const centered = !!cap.center;
  const wrapStyle = centered
    ? { position: "absolute", left: "50%", bottom: 150, transform: `translateX(-50%) translateY(${rise}px)`,
        textAlign: "center", opacity: op, maxWidth: 1300, textShadow: "0 2px 18px rgba(12,13,10,0.85)" }
    : { position: "absolute", left: 96, bottom: 92, transform: `translateY(${rise}px)`,
        opacity: op, maxWidth: 1180, textShadow: "0 2px 18px rgba(12,13,10,0.85)" };
  return (
    React.createElement("div", { style: wrapStyle },
      React.createElement("div", {
        style: {
          fontFamily: "'Archivo', sans-serif", fontWeight: 600,
          fontSize: 21, letterSpacing: "0.32em", textTransform: "uppercase",
          color: GOLD_HI, marginBottom: 12,
          display: "flex", alignItems: "center", gap: 16,
          justifyContent: centered ? "center" : "flex-start",
        },
      },
        React.createElement("span", { style: { width: 46, height: 2, background: `linear-gradient(to right, transparent, ${GOLD})` } }),
        cap.eyebrow,
        centered ? React.createElement("span", { style: { width: 46, height: 2, background: `linear-gradient(to left, transparent, ${GOLD})` } }) : null
      ),
      React.createElement("div", {
        style: {
          fontFamily: "'Cinzel', serif", fontWeight: 700,
          fontSize: centered ? 84 : 76, lineHeight: 1.0, letterSpacing: "0.02em", color: IVORY,
        },
      }, cap.title),
      React.createElement("div", {
        style: { display: "flex", alignItems: "center", gap: 18, marginTop: 16,
          justifyContent: centered ? "center" : "flex-start" },
      },
        React.createElement("span", { style: { width: 64, height: 1, background: GOLD, opacity: 0.8 } }),
        React.createElement("span", {
          style: {
            fontFamily: "'Cormorant Garamond', 'EB Garamond', serif", fontStyle: "italic",
            fontWeight: 500, fontSize: 33, color: "#e6dabf", letterSpacing: "0.01em",
          },
        }, cap.sub),
        centered ? React.createElement("span", { style: { width: 64, height: 1, background: GOLD, opacity: 0.8 } }) : null
      )
    )
  );
}

/* ============================================================
   Onda de voz animada — motivo "La Voz de su Amo"
   ============================================================ */
function VoiceWave({ t, win }) {
  const op = windowOpacity(t, win[0], win[1], 0.8, 0.9);
  if (op <= 0.001) return null;
  const N = 46;
  const bars = [];
  for (let i = 0; i < N; i++) {
    const d = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2);
    const env = 1 - d * 0.72;
    const h = (0.5 + 0.5 * Math.sin(t * 5.0 + i * 0.55) * Math.sin(t * 1.9 + i * 0.21)) * env * 120 + 6;
    bars.push(React.createElement("div", {
      key: i,
      style: {
        width: 6, height: h, borderRadius: 3,
        background: i % 2 ? GOLD : GOLD_HI,
        boxShadow: `0 0 10px rgba(200,160,74,${0.25 * env})`,
      },
    }));
  }
  return React.createElement("div", {
    style: {
      position: "absolute", left: "50%", top: 318, transform: "translateX(-50%)",
      display: "flex", alignItems: "center", gap: 5, height: 150, opacity: op * 0.9,
    },
  }, bars);
}

/* ============================================================
   Pulso sobre el marcador de Manila (sigue a la cámara)
   ============================================================ */
function ManilaPulse({ cam, t, win }) {
  const op = windowOpacity(t, win[0], win[1], 0.8, 0.9);
  if (op <= 0.001) return null;
  const p = project(cam, 0.726, 0.188);
  const ringP = (t * 0.7) % 1;
  const ringSize = 26 + ringP * 110;
  return React.createElement("div", { style: { position: "absolute", left: p.x, top: p.y, opacity: op } },
    React.createElement("div", {
      style: {
        position: "absolute", left: -ringSize / 2, top: -ringSize / 2,
        width: ringSize, height: ringSize, borderRadius: "50%",
        border: `2px solid ${GOLD_BRIGHT}`, opacity: (1 - ringP) * 0.9,
      },
    }),
    React.createElement("div", {
      style: {
        position: "absolute", left: -8, top: -8, width: 16, height: 16, borderRadius: "50%",
        background: GOLD_BRIGHT, boxShadow: `0 0 16px 4px rgba(217,183,104,0.8)`,
      },
    })
  );
}

/* ============================================================
   Línea de ruta migratoria animada (Manila → Madrid) — inserto mapa
   ============================================================ */
function RouteLine({ cam, t, cfg }) {
  const op = windowOpacity(t, cfg.win[0], cfg.win[1], 1.0, 1.0);
  if (op <= 0.001) return null;
  const a = project(cam, cfg.from.fx, cfg.from.fy);
  const b = project(cam, cfg.to.fx, cfg.to.fy);
  // punto de control para un arco suave
  const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.22;
  const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.22;
  const d = `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  const draw = clamp((t - cfg.win[0]) / 3.2, 0, 1);
  const e = Easing.easeInOutCubic(draw);
  // punto que avanza por la curva (cuadrática de Bézier)
  const u = e, iu = 1 - u;
  const px = iu * iu * a.x + 2 * iu * u * mx + u * u * b.x;
  const py = iu * iu * a.y + 2 * iu * u * my + u * u * b.y;
  return React.createElement("div", { style: { position: "absolute", inset: 0, opacity: op, pointerEvents: "none" } },
    React.createElement("svg", { width: W, height: H, style: { position: "absolute", inset: 0, overflow: "visible" } },
      React.createElement("path", {
        d, fill: "none", stroke: GOLD_BRIGHT, strokeWidth: 3,
        strokeLinecap: "round", strokeDasharray: "2 9", pathLength: 1,
        style: { strokeDasharray: 1, strokeDashoffset: 1 - e, filter: "drop-shadow(0 0 6px rgba(217,183,104,0.7))" },
      })
    ),
    React.createElement("div", {
      style: {
        position: "absolute", left: px - 7, top: py - 7, width: 14, height: 14, borderRadius: "50%",
        background: GOLD_BRIGHT, boxShadow: `0 0 14px 4px rgba(217,183,104,0.85)`,
      },
    }),
    e > 0.92 ? React.createElement("div", {
      style: {
        position: "absolute", left: b.x + 14, top: b.y - 14,
        fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: 22,
        letterSpacing: "0.16em", color: GOLD_BRIGHT, textShadow: "0 2px 12px rgba(12,13,10,0.9)",
      },
    }, cfg.label) : null
  );
}

/* ============================================================
   Subrayado dorado (apellido o pregunta) — sigue a la cámara
   ============================================================ */
function Underline({ cam, t, u }) {
  const op = windowOpacity(t, u.win[0], u.win[1], 0.7, 2.5);
  if (op <= 0.001) return null;
  const a = project(cam, u.a.fx, u.a.fy);
  const b = project(cam, u.b.fx, u.b.fy);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  const draw = Easing.easeOutCubic(Math.min(1, (t - u.win[0]) / 1.4));
  return React.createElement("div", {
    style: {
      position: "absolute", left: a.x, top: a.y, width: len, height: 5,
      transform: `rotate(${ang}deg) scaleX(${draw})`, transformOrigin: "left center",
      background: `linear-gradient(to right, ${GOLD}, ${GOLD_BRIGHT})`,
      borderRadius: 3, opacity: op, boxShadow: `0 0 18px 2px rgba(217,183,104,0.7)`,
    },
  });
}

/* ============================================================
   Escena principal
   ============================================================ */
function Scene({ scene }) {
  const t = useTime();
  const cfg = SCENES[scene] || SCENES["intro-a"];
  const cam = camAt(scene in SCENES ? scene : "intro-a", t);
  const cap = cfg.caps.find((c) => t >= c.start && t <= c.end);

  const breathe = 0.5 + 0.5 * Math.sin(t * 0.55);
  const vigAlpha = 0.42 + breathe * 0.06;

  return (
    React.createElement("div", {
      "data-screen-label": `${cfg.label} · t=${Math.floor(t)}s`,
      style: { position: "absolute", inset: 0, width: W, height: H, overflow: "hidden", background: INK },
    },
      React.createElement("div", {
        style: {
          position: "absolute", left: 0, top: 0, width: W, height: H,
          transformOrigin: "0 0",
          transform: `translate(${(960 - cam.z * cam.cx * W).toFixed(2)}px, ${(540 - cam.z * cam.cy * H).toFixed(2)}px) scale(${cam.z.toFixed(4)})`,
          willChange: "transform",
        },
      },
        React.createElement("img", {
          src: IMG, width: W, height: H, draggable: false,
          style: { display: "block", width: W, height: H, objectFit: "cover" },
        })
      ),

      // viñeta documental
      React.createElement("div", {
        style: {
          position: "absolute", inset: 0, pointerEvents: "none",
          background: `radial-gradient(125% 115% at 50% 42%, transparent 40%, rgba(12,13,10,${vigAlpha.toFixed(3)}) 100%)`,
        },
      }),
      // grano fino
      React.createElement("div", {
        style: {
          position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.07, mixBlendMode: "overlay",
          backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")",
          backgroundSize: "320px 320px",
        },
      }),
      // marco hairline dorado
      React.createElement("div", {
        style: {
          position: "absolute", inset: 40, pointerEvents: "none",
          border: "1px solid rgba(200,160,74,0.28)", boxShadow: "inset 0 0 60px rgba(200,160,74,0.06)",
        },
      }),
      // bug de marca
      React.createElement("div", {
        style: {
          position: "absolute", left: 96, top: 78,
          fontFamily: "'Archivo', sans-serif", fontWeight: 600, fontSize: 18,
          letterSpacing: "0.34em", textTransform: "uppercase", color: GOLD_HI,
          opacity: 0.9, textShadow: "0 2px 12px rgba(12,13,10,0.8)",
          display: "flex", alignItems: "center", gap: 14,
        },
      },
        React.createElement("span", null, "Finca de Carabás"),
        React.createElement("span", { style: { width: 7, height: 7, transform: "rotate(45deg)", background: GOLD } }),
        React.createElement("span", null, "Episodio 04")
      ),

      // motivos por escena
      cfg.wave ? React.createElement(VoiceWave, { t, win: cfg.wave }) : null,
      cfg.manila ? React.createElement(ManilaPulse, { cam, t, win: cfg.manila }) : null,
      cfg.route ? React.createElement(RouteLine, { cam, t, cfg: cfg.route }) : null,
      cfg.underline ? React.createElement(Underline, { cam, t, u: cfg.underline }) : null,

      cap ? React.createElement(Chyron, { cap, t }) : null
    )
  );
}

function PagumoIntro(props) {
  const scene = (props && props.scene && SCENES[props.scene]) ? props.scene : "intro-a";
  const cfg = SCENES[scene];
  // Modo "grabación": oculta la barra de controles, reproduce una vez y se congela
  // al final (ideal para grabar pantalla limpia mientras el export de vídeo no esté
  // habilitado). Modo "editor": controles + bucle para previsualizar.
  const rec = (props && props.modo) === "grabación";
  const stage = React.createElement(Stage, {
    width: W, height: H, duration: cfg.dur, background: INK,
    autoplay: rec, loop: !rec, persistKey: "pagumo:" + scene,
  }, React.createElement(Scene, { scene }));
  if (!rec) return stage;
  return React.createElement(React.Fragment, null,
    React.createElement("style", null, "[data-omelette-chrome]{display:none !important}"),
    stage
  );
}

window.PagumoIntro = PagumoIntro;
