/* El curso como casos sobre un planeta: bandeja, planeta, continentes, expedientes, grandes casos.
   Todo lee las respuestas reales guardadas. */
(function () {
const P = window.PLAN, T = window.TEMAS;
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* Temas y proyectos, en el orden del plan */
const N = {};
P.bloques.forEach((b, i) => {
  b.temas.forEach((n, k) => { const c = `${b.id}-T0${k + 1}`; N[c] = { c, n, i, k, b: b.nombre }; });
  N[b.id + "-P"] = { c: b.id + "-P", n: b.proyecto, i, k: 6, b: b.nombre };
});
N.PF = { c: "PF", n: "Proyecto final: decidir bajo incertidumbre", i: 5, k: 0, b: "La meta" };
const lista = s => s.split(" ");
const RUTAS = {
  "Plan completo": Object.keys(N),
  "Analista de datos": lista("B01-T01 B02-T01 B02-T02 B02-T03 B02-T06 B02-P B03-T01 B03-T05 B04-T01 B04-T03 B04-T04 B05-T03 B05-T05"),
  "Científico de datos": lista("B01-T01 B01-T02 B02-T02 B02-T03 B03-T02 B04-T01 B04-T02 B04-T03 B04-T04 B04-T05 B04-T06 B04-P B05-T01 B05-T02 B05-T05 PF"),
  "Ingeniero de datos": lista("B02-T01 B02-T04 B02-T05 B02-T06 B02-P B03-T03 B03-T06 B04-T02 B04-T03 B04-T06 B05-T04"),
  "ML Engineer": lista("B02-T06 B03-T02 B03-T04 B03-T06 B04-T05 B04-T06 B04-P B05-T04 PF"),
  "Historia e IA": lista("B01-T01 B01-T02 B01-T03 B01-T04 B01-T05 B01-T06 B01-P B03-T06")
};
const TONOS = ["#8b85ff", "#38c6e0", "#45c493", "#eb9a4a", "#ee75a3", "#ffffff"];   // sobre fondo de espacio

let datos;
const horas = c => { const m = String(T[c]?.tiempo || "4").match(/\d+/g).map(Number); return m.length > 1 ? (m[0] + m[1]) / 2 : m[0]; };
const ruta = () => RUTAS[datos.leer("mundo:ruta")] ? datos.leer("mundo:ruta") : "Plan completo";
const estudiado = c => datos.leer("est:" + c) === "1";
const escritas = c => T[c].entrega.filter(id => (datos.leer(c + ":" + id) || "").trim()).length;
const avance = c => T[c] ? escritas(c) / T[c].entrega.length : 0;
const estado = c => estudiado(c) ? "estudiado" : avance(c) ? "en curso" : "sin abrir";
const pendientes = () => RUTAS[ruta()].filter(c => T[c] && !estudiado(c));
const actual = () => { const c = datos.leer("mundo:caso"); return c && RUTAS[ruta()].includes(c) && !estudiado(c) ? c : pendientes()[0]; };
const CITA = /<div class="cita">([\s\S]*?)<small>([\s\S]*?)<\/small>\s*<\/div>/;
function reto(c) {
  const m = T[c].pasos[0].html.match(CITA);
  return m ? { texto: m[1].trim().replace(/^«|»$/g, ""), quien: m[2].trim() } : { texto: N[c].n, quien: "Tu equipo" };
}
const color = i => i > 4 ? "#ec4899" : `var(--b${i + 1})`;
const selector = () => `<div class="rutas" role="group" aria-label="Ruta">${Object.keys(RUTAS).map(r => `<button data-mundo="elegir-ruta" data-ruta="${r}" class="${r === ruta() ? "on" : ""}" aria-pressed="${r === ruta()}">${r}</button>`).join("")}</div>`;
const cabeza = (titulo, extra = "") => `<div class="bandeja"><header><h1>${titulo}</h1>${extra}</header></div>`;
const siglas = quien => quien.replace(/\(.*?\)/g, "").split(/\s+/).filter(p => p.length > 3).slice(0, 2).map(p => p[0].toUpperCase()).join("") || "?";
/* Una senda serpenteante: cada caso es una estación con quien lo pide y lo que pide */
function senda(codigos) {
  const proximo = codigos.find(c => !estudiado(c));
  return `<ol class="senda">${codigos.map(c => {
    const r = reto(c), meta = N[c].k === 6 || c === "PF", v = estudiado(c) ? 100 : Math.round(avance(c) * 100);
    return `<li class="${meta ? "meta " : ""}${c === proximo ? "proximo" : ""}" style="--c:${color(N[c].i)};--v:${v}">
      <a href="#/tema/${c}"><span class="hito" aria-hidden="true"><b>${estudiado(c) ? "✓" : siglas(r.quien)}</b></span>
      <span class="dicho">${c === proximo ? `<mark>Sigue aquí</mark>` : meta ? `<mark>Gran caso</mark>` : ""}<small>${r.quien}</small><q>${r.texto}</q>
      <span class="pie-dicho">${c} · ${N[c].n} · ${horas(c)} h · ${estado(c)}</span></span></a></li>`;
  }).join("")}</ol>`;
}
function portada(i, codigos, enlace) {
  const h = codigos.filter(estudiado).length, b = P.bloques[i], total = codigos.reduce((a, c) => a + horas(c), 0);
  return `<div class="portada" style="--c:${color(i)}"><span class="cifra" aria-hidden="true">${i + 1}</span>
    <div><small>Continente ${i + 1}</small><h2>${enlace ? `<a href="#/temario/${b.id}">${b.nombre}</a>` : b.nombre}</h2>
      <p>${codigos.length} casos · ${total} h aproximadas · ${h} estudiados</p>
      <div class="puntos">${codigos.map(c => `<a href="#/tema/${c}" class="${estudiado(c) ? "si" : avance(c) ? "medio" : ""}" title="${c} · ${N[c].n}" aria-label="${c} ${N[c].n}"></a>`).join("")}</div></div>
    <a class="astro" href="#/planeta" data-volar="${b.id}-P" title="Ver en el planeta"><canvas data-planeta="${b.id}-P" data-mini></canvas></a></div>`;
}

/* ---------- Bandeja de casos ---------- */
let pista = false;
function casos(almacen) {
  datos = almacen;
  const c = actual(), hechos = RUTAS[ruta()].filter(estudiado);
  const burbuja = (clase, html) => `<div class="msj ${clase}">${html}</div>`;
  let hilo = burbuja("aviso-hilo", "Trabajas como analista. Te llegan problemas reales del plan y se avanza resolviéndolos.");
  hechos.slice(-2).forEach(x => hilo += burbuja("aviso-hilo", `✓ Caso ${x} estudiado · <a href="#/tema/${x}">revisar</a>`));
  if (!c) hilo += burbuja("", "Recorriste todos los casos de esta ruta. Cambia de ruta o revisa tus entregas.");
  else {
    const r = reto(c), id = T[c].entrega[0];
    hilo += burbuja("aviso-hilo", `Caso ${c} · ${N[c].b}`) +
      burbuja("de", `<small style="color:${color(N[c].i)}">${r.quien}</small><p>${r.texto}</p>`);
    if (pista) hilo += burbuja("yo", "¿Qué necesito saber para resolverlo?") +
      burbuja("de", `<p>Está en <b>${N[c].n}</b>: unas ${horas(c)} horas. ${T[c].proposito}</p>`);
    hilo += `<div class="msj yo escribir"><label for="respuesta">Tu primera idea (se guarda en el caso)</label>
      <textarea id="respuesta" rows="3" data-mundo="respuesta" data-clave="${c}:${id}" placeholder="Antes de investigar, ¿qué harías?">${esc(datos.leer(c + ":" + id) || "")}</textarea></div>`;
  }
  return cabeza("Bandeja de casos", `<a class="btn sec" href="#/planeta">Ver el planeta</a>` + selector()) +
    `<div class="bandeja"><div class="hilo">${hilo}</div>
    ${c ? `<div class="acciones">
      <button class="btn sec" data-mundo="pista">¿Qué necesito saber?</button>
      <a class="btn" href="#/tema/${c}">Investigar el caso</a>
      <button class="btn sec" data-mundo="resuelto">Ya lo estudié</button>
      <button class="btn sec" data-mundo="otro">Pásame otro</button></div>` : ""}</div>`;
}

/* ---------- Planeta ---------- */
let elegido = null;
const R = Math.PI / 180;
const esfera = (lat, lon) => [Math.cos(lat * R) * Math.sin(lon * R), -Math.sin(lat * R), Math.cos(lat * R) * Math.cos(lon * R)];
const CENTROS = [[28, 0], [-22, 72], [28, 144], [-22, 216], [28, 288], [82, 30]];
const POS = {};
Object.values(N).forEach(n => {
  const [la, lo] = CENTROS[n.i];
  if (n.i === 5 || n.k === 6) { POS[n.c] = esfera(la, lo); return; }
  const a = n.k * 60 * R;
  POS[n.c] = esfera(la + 17 * Math.sin(a), lo + 17 * Math.cos(a) / Math.cos(la * R));
});
const haciaFrente = p => ({ y: -Math.atan2(p[0], p[2]), x: Math.atan2(p[1], Math.hypot(p[0], p[2])) });
const vuelta = { y: 0, x: .2 };

function lienzo(cv, foco, mini) {
  const g = cv.getContext("2d"), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const meta = haciaFrente(POS[foco]), giro = mini ? { ...meta } : vuelta;
  let t = 0, encima = null, ini = null, libre = false, W = 0, H = 0, puntos = [];
  const estrellas = Array.from({ length: mini ? 0 : 130 }, () => [Math.random(), Math.random(), Math.random()]);
  const radio = () => Math.min(W, H) * (mini ? .42 : .41);
  function proyecta(p, alto = 1) {
    const cy = Math.cos(giro.y), sy = Math.sin(giro.y), cx = Math.cos(giro.x), sx = Math.sin(giro.x);
    const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy;
    const y = p[1] * cx - z0 * sx, z = p[1] * sx + z0 * cx;
    const r = radio() * alto, f = 1 + z * .12;
    return [W / 2 + x * r * f, H / 2 + y * r * f, z];
  }
  function arco(a, b, u) {
    const p = a.map((v, k) => v + (b[k] - v) * u), l = Math.hypot(...p) || 1;
    return proyecta(p.map(v => v / l), 1.02 + .13 * Math.sin(Math.PI * u));
  }
  function cuadro() {
    if (!cv.isConnected) return;                 // la vista cambió: se detiene la animación
    t++;
    const r = devicePixelRatio || 1;
    if (cv.clientWidth !== W || cv.clientHeight !== H) {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r;
    }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    if (!ini && !libre) {
      const d = Math.atan2(Math.sin(meta.y - giro.y), Math.cos(meta.y - giro.y));
      giro.y += d * .07; giro.x += (meta.x - giro.x) * .07;
    } else if (!ini && !quieto) giro.y += .0015;
    estrellas.forEach(([x, y, z]) => { g.fillStyle = `rgba(255,255,255,${.15 + z * .35})`; g.fillRect(x * W, y * H, z * 2, z * 2); });
    const rad = radio();
    const gr = g.createRadialGradient(W / 2 - rad * .35, H / 2 - rad * .4, rad * .1, W / 2, H / 2, rad * 1.12);
    gr.addColorStop(0, "#3b57b8"); gr.addColorStop(.6, "#1d2668"); gr.addColorStop(.9, "#141048"); gr.addColorStop(1, "rgba(90,110,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(W / 2, H / 2, rad * 1.12, 0, 7); g.fill();
    CENTROS.slice(0, 5).forEach((c, i) => {      // continentes
      const [x, y, z] = proyecta(esfera(...c));
      if (z < -.1) return;
      g.fillStyle = TONOS[i] + "33"; g.beginPath();
      g.ellipse(x, y, rad * .37 * Math.max(z, .25), rad * .37, Math.atan2(y - H / 2, x - W / 2), 0, 7); g.fill();
      if (!mini && z > .45) { g.fillStyle = TONOS[i]; g.font = "bold 13px Segoe UI,sans-serif"; g.textAlign = "center"; g.fillText(P.bloques[i].nombre, x, y - rad * .4); }
    });
    const rec = RUTAS[ruta()];
    if (!mini) for (let i = 1; i < rec.length; i++) {
      const a = POS[rec[i - 1]], b = POS[rec[i]];
      let ant = arco(a, b, 0);
      for (let s = 1; s <= 18; s++) {
        const q = arco(a, b, s / 18);
        g.strokeStyle = `rgba(255,255,255,${q[2] > 0 ? .34 : .07})`; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(ant[0], ant[1]); g.lineTo(q[0], q[1]); g.stroke(); ant = q;
      }
      const q = arco(a, b, quieto ? .5 : (t * .006 + i * .17) % 1);
      if (q[2] > 0) { g.fillStyle = "#fff"; g.beginPath(); g.arc(q[0], q[1], 2.2, 0, 7); g.fill(); }
    }
    puntos = Object.values(N).map(n => { const [x, y, z] = proyecta(POS[n.c]); return { n, x, y, z }; }).sort((a, b) => a.z - b.z);
    puntos.forEach(p => {
      const n = p.n, e = estudiado(n.c), a = avance(n.c), sel = n.c === foco, col = TONOS[n.i];
      const rr = (mini ? Math.max(2.5, W / 58) : n.i === 5 ? 13 : n.k === 6 ? 10 : 7) * (.65 + Math.max(p.z, 0) * .45) * (sel ? 1.5 : 1);
      g.globalAlpha = p.z < 0 ? .16 : rec.includes(n.c) ? 1 : .4;
      if (e) {                                   // faro encendido sobre lo estudiado
        const [fx, fy] = proyecta(POS[n.c], 1.17);
        g.strokeStyle = col; g.lineWidth = mini ? 1 : 3; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(fx, fy); g.stroke();
        g.shadowColor = col; g.shadowBlur = 16; g.fillStyle = "#fff"; g.beginPath(); g.arc(fx, fy, rr * .4, 0, 7); g.fill();
      }
      g.shadowColor = col; g.shadowBlur = sel ? 24 : 0;
      g.fillStyle = e || sel ? col : "#12103a"; g.beginPath(); g.arc(p.x, p.y, rr, 0, 7); g.fill();
      g.lineWidth = 2; g.strokeStyle = col; g.stroke(); g.shadowBlur = 0;
      if (a && !e) { g.strokeStyle = "#fff"; g.beginPath(); g.arc(p.x, p.y, rr + 4, -1.57, -1.57 + a * 6.283); g.stroke(); }
      if (!mini && p.z > 0 && (sel || n === encima)) {
        g.font = "bold 14px Segoe UI,sans-serif"; g.textAlign = "center";
        const txt = n.n.length > 40 ? n.n.slice(0, 39) + "…" : n.n, an = g.measureText(txt).width + 18;
        g.fillStyle = "#000c"; g.fillRect(p.x - an / 2, p.y + rr + 8, an, 24);
        g.fillStyle = "#fff"; g.fillText(txt, p.x, p.y + rr + 25);
      }
      g.globalAlpha = 1;
    });
    requestAnimationFrame(cuadro);
  }
  const bajo = e => {
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    return [...puntos].reverse().find(p => p.z > 0 && Math.hypot(p.x - x, p.y - y) < 16)?.n || null;
  };
  if (!mini) {
    cv.onpointerdown = e => { ini = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY }; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => {
      if (!ini) { encima = bajo(e); cv.style.cursor = encima ? "pointer" : "grab"; return; }
      giro.y += (e.clientX - ini.px) * .007; giro.x = Math.max(-1.35, Math.min(1.35, giro.x - (e.clientY - ini.py) * .007));
      ini.px = e.clientX; ini.py = e.clientY; libre = true;
    };
    cv.onpointerup = e => {
      const clic = ini && Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 6, n = clic && bajo(e);
      ini = null;
      if (n) cv.dispatchEvent(new CustomEvent("parada", { bubbles: true, detail: n.c }));
    };
    cv.onpointercancel = () => ini = null;
  }
  requestAnimationFrame(cuadro);
}

function ficha() {
  const n = N[elegido], rec = RUTAS[ruta()], r = reto(elegido), i = rec.indexOf(elegido);
  return `<div class="ficha-obra"><div><small>${r.quien} · ${n.c} · ${n.b}</small><q>${r.texto}</q>
      <span class="nota">${horas(elegido)} h · ${estado(elegido)} · ${i >= 0 ? `parada ${i + 1} de ${rec.length}` : "fuera de tu ruta"} · ${rec.filter(estudiado).length} estudiados</span></div>
    <a class="btn" href="#/tema/${elegido}">Abrir el caso</a>
    <button class="btn sec" data-mundo="marcar">${estudiado(elegido) ? "Quitar «estudiado»" : "Marcar como estudiado"}</button>
    <button class="btn sec" data-mundo="siguiente">Siguiente parada</button>
    <select data-mundo="ir" aria-label="Volar a un tema">${Object.values(N).map(x => `<option value="${x.c}" ${x.c === elegido ? "selected" : ""}>${x.c} · ${x.n}</option>`).join("")}</select></div>`;
}
function planeta(almacen) {
  datos = almacen;
  if (!elegido) elegido = actual() || RUTAS[ruta()][0];
  return cabeza("El planeta", `<a class="btn sec" href="#/inicio">Volver a los casos</a>` + selector()) +
    `<p class="nota">Cada continente es un bloque. Arrástralo para girar y toca una parada. Un anillo blanco muestra respuestas escritas; un faro, un tema que marcaste como estudiado.</p>
     <div class="espacio"><canvas data-planeta="${elegido}" aria-label="Planeta con los temas del curso"></canvas></div>${ficha()}`;
}

/* ---------- Continentes (temario) ---------- */
function continentes(almacen, filtro) {
  datos = almacen;
  const uno = P.bloques.findIndex(b => b.id === filtro);
  const bloques = P.bloques.map((b, i) => ({ b, i })).filter(x => uno < 0 || x.i === uno);
  const codigos = i => Object.keys(N).filter(c => N[c].i === i && T[c]);
  return cabeza(uno < 0 ? "Los continentes" : "Expedición", `<a class="btn sec" href="#/planeta">Ver el planeta</a>`) +
    bloques.map(({ i }) => `<section class="continente">${portada(i, codigos(i), uno < 0)}${senda(codigos(i))}</section>`).join("") +
    (uno < 0 && T.PF ? `<section class="continente"><h2 class="polo">El polo: la meta</h2>${senda(["PF"])}</section>` : "");
}

/* ---------- Expediente: el tema como caso ---------- */
const INVESTIGA = ["demo", "fundamentos", "historia", "ejemplos", "dispersion", "experimenta"], ENTREGA = ["evaluacion", "entrega"];
const fase = (p, k) => k === 0 ? 0 : INVESTIGA.includes(p.id) ? 1 : ENTREGA.includes(p.id) ? 3 : 2;
const FASES = ["El encargo", "Investigar", "Resolver", "Entregar"];
function expediente(almacen, codigo, paso) {
  datos = almacen;
  const c = T[codigo], n = N[codigo];
  if (!c || !n) return continentes(almacen);
  const i = Math.max(0, c.pasos.findIndex(p => p.id === paso)), p = c.pasos[i], r = reto(codigo);
  const ir = k => `#/tema/${codigo}/${c.pasos[k].id}`;
  const fases = FASES.map((nombre, f) => {
    const suyos = c.pasos.map((x, k) => ({ x, k })).filter(q => fase(q.x, q.k) === f);
    if (!suyos.length) return "";
    return `<li class="${f === fase(p, i) ? "on" : ""}"><b>${nombre}</b><div>${suyos.map(({ x, k }) =>
      `<button data-ir="${ir(k)}" class="${k === i ? "on" : ""}" ${k === i ? 'aria-current="step"' : ""}>${x.titulo}</button>`).join("")}</div></li>`;
  }).join("");
  return `<div class="expediente" style="--c:${color(n.i)}">
    <a class="globo" href="#/planeta" data-volar="${codigo}" title="Ubicar en el planeta"><canvas data-planeta="${codigo}" data-mini></canvas></a>
    <div><small>Caso ${codigo} · ${n.i < 5 ? `<a href="#/temario/${P.bloques[n.i].id}">${n.b}</a>` : n.b} · ${r.quien}</small>
      <h1>${r.texto}</h1>
      <p><b>${n.n}.</b> ${c.proposito}</p>
      <span class="nota">${c.tiempo} · ${c.nivel} · ${escritas(codigo)} de ${c.entrega.length} respuestas · ${estado(codigo)}</span></div></div>
    <ol class="fases">${fases}</ol>
    ${i === 0 ? `<p><b>Al cerrar el caso podrás:</b> ${c.resultado} <span class="nota">Herramientas: ${c.herramientas}.</span></p>` : ""}
    <article class="hoja" data-tema="${codigo}"><h2>${p.titulo}</h2>${i === 0 ? p.html.replace(CITA, "") : p.html}</article>
    <div class="pie">${i ? `<a class="btn sec" href="${ir(i - 1)}">← ${c.pasos[i - 1].titulo}</a>` : "<span></span>"}
    ${i < c.pasos.length - 1 ? `<a class="btn" href="${ir(i + 1)}">${c.pasos[i + 1].titulo} →</a>`
      : `<button class="btn" data-mundo="cerrar" data-c="${codigo}">${estudiado(codigo) ? "Reabrir el caso" : "Marcar como estudiado y pasar al siguiente"}</button>`}</div>`;
}

/* ---------- Grandes casos (proyectos) ---------- */
function obras(almacen) {
  datos = almacen;
  return cabeza("Grandes casos", `<a class="btn sec" href="#/planeta">Ver el planeta</a>`) +
    `<p class="nota">Los proyectos integran todo un continente. El final une varios y cambia de sector.</p>
     <section class="continente"><h2 class="polo">Uno por continente</h2>${senda(P.bloques.map(b => b.id + "-P").filter(c => T[c]))}</section>
     ${T.PF ? `<section class="continente"><h2 class="polo">El caso final</h2>${senda(["PF"])}</section>` : ""}
     <details class="hoja"><summary>Banco de alternativas y sectores</summary><ol>${P.banco.map(x => `<li>${x}</li>`).join("")}</ol><p class="fichas">${P.sectores.map(s => `<i>${s}</i>`).join("")}</p></details>`;
}

/* Eventos: repintar() vuelve a dibujar la vista actual */
function conectar(vista, repintar) {
  const siguienteDe = (l, c) => l[(l.indexOf(c) + 1) % l.length];
  vista.addEventListener("click", e => {
    const v = e.target.closest("[data-volar]");
    if (v) elegido = v.dataset.volar;
    const el = e.target.closest("[data-mundo]");
    if (!el || el.tagName === "SELECT" || el.tagName === "TEXTAREA") return;
    const k = el.dataset.mundo;
    if (k === "elegir-ruta") { datos.poner("mundo:ruta", el.dataset.ruta); datos.poner("mundo:caso", ""); pista = false; elegido = null; }
    else if (k === "pista") pista = true;
    else if (k === "resuelto") { datos.poner("est:" + actual(), "1"); datos.poner("mundo:caso", ""); pista = false; }
    else if (k === "otro") { datos.poner("mundo:caso", siguienteDe(pendientes(), actual())); pista = false; }
    else if (k === "marcar") datos.poner("est:" + elegido, estudiado(elegido) ? "" : "1");
    else if (k === "siguiente") elegido = siguienteDe(RUTAS[ruta()], elegido);
    else if (k === "cerrar") {
      const c = el.dataset.c, era = estudiado(c);
      datos.poner("est:" + c, era ? "" : "1");
      if (!era) { datos.poner("mundo:caso", ""); elegido = null; pista = false; location.hash = "#/inicio"; return; }
    }
    repintar();
  });
  vista.addEventListener("parada", e => { elegido = e.detail; repintar(); });
  vista.addEventListener("change", e => {
    const k = e.target.dataset.mundo;
    if (k === "ir") elegido = e.target.value;
    else return;
    repintar();
  });
  vista.addEventListener("input", e => {
    if (e.target.dataset.mundo === "respuesta") datos.poner(e.target.dataset.clave, e.target.value);
  });
}
function montar(vista) {
  vista.querySelectorAll("canvas[data-planeta]").forEach(cv => lienzo(cv, cv.dataset.planeta, "mini" in cv.dataset));
}

window.Mundos = { casos, planeta, continentes, expediente, obras, conectar, montar, cabeza, estado: (a, c) => (datos = a, estado(c)) };
})();
