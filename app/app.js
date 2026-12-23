(function () {
const P = window.PLAN, T = window.TEMAS, vista = document.getElementById("vista"), lateral = document.getElementById("lateral");
const almacen = (() => {
  const K = "atlas-datos";
  let d = {};
  try {
    d = JSON.parse(localStorage.getItem(K)) || {};
    // respuestas guardadas por la primera versión de la sesión 1
    const viejo = JSON.parse(localStorage.getItem("b01t01-s1"));
    if (viejo && !d.migrado) { for (const [k, v] of Object.entries(viejo)) d["B01-T01:" + k] ??= v; d.migrado = true; }
  } catch (e) {}
  const persistir = () => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} };
  return { leer: k => d[k], poner: (k, v) => { d[k] = v; persistir(); },
           todo: () => d, cargar: n => { Object.assign(d, n); persistir(); } };
})();

const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const temas = () => P.bloques.flatMap((b, i) => b.temas.map((nombre, j) => ({ codigo: `${b.id}-T0${j + 1}`, nombre, bloque: b, n: i + 1 })));
const respondidas = c => T[c].entrega.filter(id => (almacen.leer(c + ":" + id) || "").trim()).length;
const heroe = (titulo, texto, chips = []) => `<div class="heroe"><h1>${titulo}</h1><p>${texto}</p>${chips.length ? `<div class="chips">${chips.map(c => `<span class="chip">${c}</span>`).join("")}</div>` : ""}</div>`;


const VISTAS = {
  inicio: () => Mundos.casos(almacen),
  planeta: () => Mundos.planeta(almacen),
  resumen() {
    const disp = temas().filter(t => T[t.codigo]).length;
    return heroe("Mi formación en Ciencia de Datos", "Aprender haciendo: razona, programa, experimenta y demuestra. Todo tu plan en un solo lugar.", ["Autoaprendizaje", "Práctica integrada", "Multisectorial"]) +
      `<div class="rejilla"><div class="tarjeta kpi"><span>Temas disponibles</span><b>${disp} / 30</b><span>${disp < 30 ? "el resto se desarrolla según avances" : "plan completo"}</span></div>
       <div class="tarjeta kpi"><span>Temas dominados</span><b>0</b><span>requiere evidencia revisada</span></div>
       <div class="tarjeta kpi"><span>Respuestas escritas</span><b>${Object.keys(T).reduce((a, c) => a + respondidas(c), 0)}</b><span>pendientes de revisión</span></div></div>
       <p><a class="btn" href="#/temario">Recorrer los continentes</a></p>
       ${Graficos.INFO.mapa()}${Graficos.INFO.ciclo()}
       <h2>Alcance comprometido del curso completo</h2><div class="rejilla">${P.alcance.map(([n, q]) => `<div class="tarjeta kpi"><b>${n}</b><span>${q} planificados</span></div>`).join("")}</div>`;
  },
  temario: filtro => Mundos.continentes(almacen, filtro),
  tema: (codigo, paso) => Mundos.expediente(almacen, codigo, paso),
  laboratorio() {
    return Mundos.cabeza("Laboratorio libre") + `<p class="nota">Programa en Python o consulta con SQL sin instalar nada. Los CSV del curso ya están cargados. Ctrl+Enter ejecuta.</p>` +
      `<h2>Python</h2><div data-libre="python"></div><h2>SQL</h2><p class="nota">Tablas disponibles: ${window.ARCHIVOS.filter(a => a.nombre.endsWith(".csv")).map(a => a.nombre.replace(".csv", "")).join(", ")}.</p><div data-libre="sql"></div>`;
  },
  archivos() {
    return Mundos.cabeza("Archivos de los casos") +
      `<div class="hoja"><div class="scroll"><table><tr><th>Archivo</th><th>Tema</th><th>Descripción</th><th></th></tr>${window.ARCHIVOS.map((a, i) =>
        `<tr><td><b>${a.nombre}</b></td><td>${a.tema}</td><td>${a.descripcion}</td><td><button class="btn sec" data-ver="${i}">Ver</button> ${a.texto === null ? "" : `<button class="btn sec" data-copia="${i}">Copiar</button>`}</td></tr>`).join("")}</table></div></div><div id="visor"></div>`;
  },
  infografias() {
    return Mundos.cabeza("Infografías") + Object.values(Graficos.INFO).map(f => f()).join("");
  },
  proyectos: () => Mundos.obras(almacen),
  progreso() {
    return Mundos.cabeza("Mi avance", `<a class="btn sec" href="#/planeta">Ver el planeta</a>`) + `<p class="nota">Lo estudiado, las respuestas escritas y el dominio demostrado se registran por separado.</p>` +
      `<div class="hoja"><div class="scroll"><table><tr><th>Tema</th><th>Estado</th><th>Respuestas</th><th>Dominio</th></tr>${temas().map(t => `<tr><td><a href="#/tema/${t.codigo}">${t.codigo}</a> ${t.nombre}</td><td>${T[t.codigo] ? Mundos.estado(almacen, t.codigo) : "—"}</td><td>${T[t.codigo] ? respondidas(t.codigo) + " / " + T[t.codigo].entrega.length : "—"}</td><td><span class="estado">Pendiente de demostrar</span></td></tr>`).join("")}</table></div></div>
       <h2>Fases</h2><div class="rejilla">${P.fases.map(([n, d]) => `<div class="tarjeta"><span class="num">${n}</span><br>${d}</div>`).join("")}</div>
       <h2>Copia de seguridad</h2><p class="nota">Tus respuestas y tu código viven en este navegador. Exporta una copia para no perderlos.</p>
       <button class="btn" id="exportar">Copiar respaldo</button> <label class="btn sec">Importar archivo .json<input type="file" id="importar" accept=".json" hidden></label> <span class="nota" id="aviso-respaldo"></span><textarea id="respaldo" rows="6" aria-label="Respaldo: copiar o pegar"></textarea><p><button class="btn sec" id="restaurar">Restaurar desde el texto pegado</button></p>`;
  }
};

function menu(ruta) {
  const a = (h, t, punto) => `<a href="#/${h}" class="${ruta === h ? "on" : ""}">${punto ? `<span class="punto" style="--c:${punto}"></span>` : ""}${t}</a>`;
  lateral.innerHTML = a("inicio", "Casos") + a("planeta", "El planeta") + `<h5>Continentes</h5>` + a("temario", "Todos") +
    P.bloques.map((b, i) => a("temario/" + b.id, b.nombre, `var(--b${i + 1})`)).join("") + a("proyectos", "Grandes casos") +
    `<h5>Taller</h5>` + a("laboratorio", "Laboratorio de código") + a("archivos", "Archivos") + a("infografias", "Infografías") +
    `<h5>Mi avance</h5>` + a("progreso", "Progreso y respaldo") + a("resumen", "Resumen del plan");
}

function montar() {
  const hoja = vista.querySelector("[data-tema]");
  if (hoja) {
    const codigo = hoja.dataset.tema, c = T[codigo];
    hoja.querySelectorAll("[data-r]").forEach(el => {
      el.value = almacen.leer(codigo + ":" + el.id) || "";
      el.addEventListener("input", () => almacen.poner(codigo + ":" + el.id, el.value));
    });
    hoja.querySelectorAll("[data-editor]").forEach(n => Codigo.editor(n, codigo + ":" + n.dataset.editor, c.editores[n.dataset.editor], almacen));
  }
  vista.querySelectorAll("[data-info]").forEach(n => n.outerHTML = Graficos.INFO[n.dataset.info]());
  vista.querySelectorAll("[data-simulador]").forEach(Graficos.simulador);
  vista.querySelectorAll("[data-libre]").forEach(n => {
    const lenguaje = n.dataset.libre;
    Codigo.editor(n, "libre:" + lenguaje, { lenguaje, codigo: lenguaje === "sql"
      ? "SELECT * FROM espera_urgencias ORDER BY espera_min DESC LIMIT 5;\n"
      : "import pandas as pd\n\ndatos = pd.read_csv(\"ventas_tienda.csv\")\nprint(datos.describe())\n" }, almacen);
  });
}

let ultima = null;
function pintar() {
  const [ruta = "inicio", a, b] = location.hash.replace(/^#\//, "").split("/");
  const v = VISTAS[ruta] ? ruta : ruta === "ciudad" ? "planeta" : "inicio";
  menu(v === "temario" && a ? "temario/" + a : v);
  vista.innerHTML = VISTAS[v](a, b);
  montar();
  Mundos.montar(vista);
  lateral.classList.remove("abierta");
  if (location.hash !== ultima) window.scrollTo({ top: 0, behavior: "instant" });
  ultima = location.hash;
}

function copiarTexto(texto, bien, mal) {
  if (navigator.clipboard) navigator.clipboard.writeText(texto).then(bien, mal); else mal();
}
function restaurar(texto) {
  try { almacen.cargar(JSON.parse(texto)); pintar(); }
  catch (e) { document.getElementById("aviso-respaldo").textContent = "Eso no es un respaldo válido."; }
}

function copiar(boton) {
  const codigo = boton.dataset.copiar, c = T[codigo], hoja = boton.parentElement, eds = c.editorEntrega ? [c.editorEntrega] : Object.keys(c.editores).filter(e => almacen.leer(`sal:${codigo}:${e}`) !== undefined || almacen.leer(`cod:${codigo}:${e}`) !== undefined);
  const texto = `Entrega ${codigo} · ${c.sesion}\n\n` +
    c.entrega.map((id, k) => `${c.nombres[k]}:\n${(almacen.leer(codigo + ":" + id) || "").trim() || "(sin responder)"}`).join("\n\n") +
    (eds.length ? eds.map(e => `\n\nCódigo (${e}):\n${almacen.leer(`cod:${codigo}:${e}`) || "(sin modificar)"}\n\nÚltima salida (${e}):\n${almacen.leer(`sal:${codigo}:${e}`) || "(sin ejecutar)"}`).join("") : "\n\nCódigo: sin ejecuciones.");
  const msg = hoja.querySelector("[data-msg]"), out = hoja.querySelector("[data-salida]");
  const manual = () => { out.hidden = false; out.value = texto; out.select(); msg.textContent = "Copia el texto de abajo con Ctrl+C."; };
  if (navigator.clipboard) navigator.clipboard.writeText(texto).then(() => msg.textContent = "Copiada. Pégala en el chat.", manual); else manual();
}

vista.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.ir) location.hash = b.dataset.ir;
  if (b.dataset.copiar) copiar(b);
  if (b.dataset.ver) {
    const a = window.ARCHIVOS[+b.dataset.ver], visor = document.getElementById("visor");
    visor.innerHTML = `<figure><figcaption>${a.nombre}</figcaption>${a.texto === null ? `<img src="${a.ruta}" alt="${a.descripcion}" style="max-width:100%">` : `<pre style="overflow:auto;max-height:420px">${esc(a.texto)}</pre>`}</figure>`;
    visor.scrollIntoView({ behavior: "smooth" });
  }
  if (b.dataset.copia) copiarTexto(window.ARCHIVOS[+b.dataset.copia].texto, () => b.textContent = "Copiado", () => b.textContent = "Usa Ver y Ctrl+C");
  if (b.id === "exportar") {
    const caja = document.getElementById("respaldo"), aviso = document.getElementById("aviso-respaldo");
    caja.value = JSON.stringify(almacen.todo(), null, 2);
    copiarTexto(caja.value, () => aviso.textContent = "Copiado. Guárdalo en un archivo .json.", () => { caja.select(); aviso.textContent = "Cópialo con Ctrl+C."; });
  }
  if (b.id === "restaurar") restaurar(document.getElementById("respaldo").value);
});
vista.addEventListener("change", e => {
  if (e.target.id !== "importar" || !e.target.files[0]) return;
  e.target.files[0].text().then(restaurar);
});

const raiz = document.documentElement;
raiz.dataset.theme = almacen.leer("tema") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
document.getElementById("tema").onclick = () => { raiz.dataset.theme = raiz.dataset.theme === "dark" ? "light" : "dark"; almacen.poner("tema", raiz.dataset.theme); };
document.getElementById("menu").onclick = () => lateral.classList.toggle("abierta");
window.addEventListener("hashchange", pintar);
Mundos.conectar(vista, pintar);
pintar();
})();
