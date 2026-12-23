/* Bandeja de casos (portada) y ciudad (progreso). Ambas leen las respuestas reales guardadas. */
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

let datos;                     // almacén de la aplicación
const horas = c => { const m = String(T[c]?.tiempo || "4").match(/\d+/g).map(Number); return m.length > 1 ? (m[0] + m[1]) / 2 : m[0]; };
const ruta = () => RUTAS[datos.leer("mundo:ruta")] ? datos.leer("mundo:ruta") : "Plan completo";
const estudiado = c => datos.leer("est:" + c) === "1";
const avance = c => T[c] ? T[c].entrega.filter(id => (datos.leer(c + ":" + id) || "").trim()).length / T[c].entrega.length : 0;
const pendientes = () => RUTAS[ruta()].filter(c => T[c] && !estudiado(c));
const actual = () => { const c = datos.leer("mundo:caso"); return c && RUTAS[ruta()].includes(c) && !estudiado(c) ? c : pendientes()[0]; };
function reto(c) {
  const m = T[c].pasos[0].html.match(/<div class="cita">([\s\S]*?)<small>([\s\S]*?)<\/small>/);
  return m ? { texto: m[1].trim().replace(/^«|»$/g, ""), quien: m[2].trim() } : { texto: N[c].n, quien: "Tu equipo" };
}
const color = i => `var(--b${i + 1}, var(--ac))`;
const selector = () => `<label class="ruta">Ruta <select data-mundo="ruta">${Object.keys(RUTAS).map(r => `<option ${r === ruta() ? "selected" : ""}>${r}</option>`).join("")}</select></label>`;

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
    hilo += `<div class="msj yo escribir"><label for="respuesta">Tu primera idea (se guarda en el tema)</label>
      <textarea id="respuesta" rows="3" data-mundo="respuesta" data-clave="${c}:${id}" placeholder="Antes de investigar, ¿qué harías?">${esc(datos.leer(c + ":" + id) || "")}</textarea></div>`;
  }
  return `<div class="bandeja"><header><h1>Bandeja de casos</h1>${selector()}<a class="btn sec" href="#/ciudad">Ver mi ciudad</a></header>
    <div class="hilo">${hilo}</div>
    ${c ? `<div class="acciones">
      <button class="btn sec" data-mundo="pista">¿Qué necesito saber?</button>
      <a class="btn" href="#/tema/${c}">Investigar el caso</a>
      <button class="btn sec" data-mundo="resuelto">Ya lo estudié</button>
      <button class="btn sec" data-mundo="otro">Pásame otro</button></div>` : ""}</div>`;
}

/* ---------- Ciudad ---------- */
let elegido = null;
const HW = 34, HH = 18;
const pt = (x, y, z = 0) => [(x - y) * HW, (x + y) * HH - z];
const poli = (p, relleno, extra = "") => `<polygon points="${p.join(" ")}" style="fill:${relleno};${extra}"/>`;
const mezcla = (col, p, con = "#000") => `color-mix(in srgb, ${col} ${p}%, ${con})`;
function ciudad(almacen) {
  datos = almacen;
  const en = c => RUTAS[ruta()].includes(c);
  if (!elegido || !en(elegido)) elegido = actual() || RUTAS[ruta()][0];
  const piezas = Object.values(N).map(n => {
    const bx = [0, 8, 16, 0, 8][n.i], by = [0, 0, 0, 9, 9][n.i];
    return { ...n, x: n.c === "PF" ? 16.6 : bx + (n.k % 3) * 2.1, y: n.c === "PF" ? 10 : by + Math.floor(n.k / 3) * 2.1 };
  }).sort((a, b) => a.x + a.y - b.x - b.y);
  let s = "";
  piezas.forEach(n => {
    const a = avance(n.c), e = estudiado(n.c), a0 = n.x, b0 = n.y, w = n.c === "PF" ? 2.6 : 1.6;
    const pleno = e ? 1 : a;                               // terreno → obra → edificio
    const maximo = n.c === "PF" ? 160 : n.k === 6 ? 105 : 62;
    const alto = pleno ? 14 + pleno * (maximo - 14) : 6;
    const base = n.c === "PF" ? "#ec4899" : color(n.i);
    const tono = pleno ? base : en(n.c) ? mezcla(base, 34, "var(--sup)") : mezcla(base, 10, "var(--sup2)");
    let g = `<g class="edif" data-mundo="edificio" data-c="${n.c}" tabindex="0" role="button" aria-label="${n.c} ${n.n}"><title>${n.c} · ${n.n}</title>`;
    g += poli([pt(a0, b0 + w), pt(a0 + w, b0 + w), pt(a0 + w, b0 + w, alto), pt(a0, b0 + w, alto)], mezcla(tono, 78)) +
      poli([pt(a0 + w, b0 + w), pt(a0 + w, b0), pt(a0 + w, b0, alto), pt(a0 + w, b0 + w, alto)], mezcla(tono, 60)) +
      poli([pt(a0, b0, alto), pt(a0 + w, b0, alto), pt(a0 + w, b0 + w, alto), pt(a0, b0 + w, alto)], tono,
        !pleno && en(n.c) ? `stroke:${base};stroke-dasharray:4 3` : "");
    for (let z = 12; pleno && z < alto - 8; z += 15)
      g += poli([pt(a0 + .25, b0 + w, z), pt(a0 + w - .25, b0 + w, z), pt(a0 + w - .25, b0 + w, z + 7), pt(a0 + .25, b0 + w, z + 7)], e ? "#fff3a0" : "#ffffff66");
    if (n.c === elegido) {
      const [x, y] = pt(a0 + w / 2, b0 + w / 2, alto + 34);
      g += `<g class="marcador"><path d="M${x} ${y + 24}c-22-24-14-42 0-42s22 18 0 42z"/><circle cx="${x}" cy="${y - 4}" r="6"/></g>`;
    }
    s += g + "</g>";
  });
  P.bloques.forEach((b, i) => {
    const [x, y] = pt([0, 8, 16, 0, 8][i] + 2.9, [0, 0, 0, 9, 9][i] + 6.6);
    s += `<text x="${x}" y="${y + 10}" text-anchor="middle" style="fill:${color(i)}">${i + 1}. ${b.nombre}</text>`;
  });
  const n = N[elegido], r = RUTAS[ruta()], resp = Math.round(avance(elegido) * 100);
  return `<div class="bandeja"><header><h1>Mi ciudad</h1>${selector()}<a class="btn sec" href="#/inicio">Volver a los casos</a></header></div>
    <p class="nota">Cada barrio es un bloque. Un terreno se vuelve obra cuando escribes respuestas y edificio cuando marcas el tema como estudiado. El dominio se confirma aparte, al revisar tu entrega.</p>
    <div class="ciudad"><svg viewBox="-640 -130 1460 980" role="group" aria-label="Ciudad de tu avance">${s}</svg></div>
    <div class="ficha-obra"><div><b>${n.c} · ${n.n}</b><br><span class="nota">${n.b} · ${horas(elegido)} h · ${resp} % de respuestas escritas · ${r.filter(estudiado).length} de ${r.length} estudiados en esta ruta</span></div>
      <a class="btn" href="#/tema/${elegido}">Entrar</a>
      <button class="btn sec" data-mundo="marcar">${estudiado(elegido) ? "Quitar «estudiado»" : "Marcar como estudiado"}</button>
      <button class="btn sec" data-mundo="obra">Siguiente obra</button></div>`;
}

/* Eventos: repintar() vuelve a dibujar la vista actual */
function conectar(vista, repintar) {
  const accion = e => {
    const el = e.target.closest("[data-mundo]");
    if (!el || el.tagName === "SELECT" || el.tagName === "TEXTAREA") return;
    const k = el.dataset.mundo;
    if (k === "edificio") elegido = el.dataset.c;
    else if (k === "pista") pista = true;
    else if (k === "resuelto") { datos.poner("est:" + actual(), "1"); datos.poner("mundo:caso", ""); pista = false; }
    else if (k === "otro") {
      const c = actual(), l = pendientes();
      datos.poner("mundo:caso", l[(l.indexOf(c) + 1) % l.length]); pista = false;
    }
    else if (k === "marcar") datos.poner("est:" + elegido, estudiado(elegido) ? "" : "1");
    else if (k === "obra") { const l = pendientes(); elegido = l[(l.indexOf(elegido) + 1) % l.length] || elegido; }
    repintar();
  };
  vista.addEventListener("click", accion);
  vista.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest("g[data-mundo]")) { e.preventDefault(); accion(e); }
  });
  vista.addEventListener("change", e => {
    if (e.target.dataset.mundo !== "ruta") return;
    datos.poner("mundo:ruta", e.target.value); datos.poner("mundo:caso", ""); pista = false; elegido = null; repintar();
  });
  vista.addEventListener("input", e => {
    if (e.target.dataset.mundo === "respuesta") datos.poner(e.target.dataset.clave, e.target.value);
  });
}

window.Mundos = { casos, ciudad, conectar };
})();
