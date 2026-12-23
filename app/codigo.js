/* Editor integrado. Python y SQL (sqlite3) corren en el navegador con Pyodide,
   dentro de un Web Worker para poder detener un bucle infinito. */
(function () {
const BASE = "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/";
const PREPARAR = `
import io, os, sys, csv, base64, html, sqlite3, glob, warnings
warnings.filterwarnings("ignore", message=".*non-GUI backend.*")
warnings.filterwarnings("ignore", category=DeprecationWarning)
def _tablas(consulta):
    db = sqlite3.connect(":memory:")
    for ruta in glob.glob("*.csv"):
        with open(ruta, encoding="utf-8-sig") as f:
            filas = list(csv.reader(f))
        nombre = os.path.splitext(ruta)[0]
        cols = ",".join('"%s" NUMERIC' % c for c in filas[0])
        db.execute('CREATE TABLE "%s" (%s)' % (nombre, cols))
        db.executemany('INSERT INTO "%s" VALUES (%s)' % (nombre, ",".join("?" * len(filas[0]))), filas[1:])
    cur = db.execute(consulta)
    if not cur.description:
        return "Consulta ejecutada."
    def fila(valores, t="td"):
        return "<tr>" + "".join("<%s>%s</%s>" % (t, html.escape(str(v)), t) for v in valores) + "</tr>"
    filas = cur.fetchmany(200)
    return "<table>" + fila([d[0] for d in cur.description], "th") + "".join(map(fila, filas)) + "</table>"
def _figuras():
    if "matplotlib.pyplot" not in sys.modules:
        return []
    plt = sys.modules["matplotlib.pyplot"]
    out = []
    for n in plt.get_fignums():
        b = io.BytesIO(); plt.figure(n).savefig(b, format="png", dpi=130, bbox_inches="tight")
        out.append(base64.b64encode(b.getvalue()).decode())
    plt.close("all")
    return out
`;
/* Motor común: se usa dentro del worker o, si la página está incrustada, en la propia página. */
async function motor({ lenguaje, codigo, archivos, preparar }, avisar, estado, base) {
  if (!estado.listo) estado.listo = (async () => {
    avisar("Descargando Python (la primera vez tarda)…");
    const py = await loadPyodide({ indexURL: base });
    avisar("Preparando SQLite…");
    await py.loadPackage("sqlite3");
    py.runPython("import os; os.environ['MPLBACKEND']='Agg'");
    py.runPython(preparar);
    return py;
  })();
  let py;
  try { py = await estado.listo; } catch (e) { estado.listo = null; throw e; }
  for (const [n, t] of Object.entries(archivos)) py.FS.writeFile(n, t);
  let texto = "", tabla = "", error = "";
  const acumula = { batched: s => { texto += s + "\n"; } };
  py.setStdout(acumula); py.setStderr(acumula);
  try {
    if (lenguaje === "sql") { py.globals.set("_q", codigo); tabla = py.runPython("_tablas(_q)"); }
    else {
      avisar("Cargando librerías…");
      await py.loadPackagesFromImports(codigo);
      avisar("Ejecutando…");
      const g = py.globals.get("dict")(); g.set("__name__", "__main__");
      await py.runPythonAsync(codigo, { globals: g }); g.destroy();
    }
  } catch (e) {
    const m = String(e.message || e).trim(), i = m.lastIndexOf('File "<exec>"');
    error = i < 0 ? m.split("\n").slice(-4).join("\n") : m.slice(i);
  }
  const f = py.runPython("_figuras()"); const figs = f.toJs(); f.destroy();
  return { texto, tabla, error, figs };
}
const fallo = e => ({ texto: "", tabla: "", figs: [], error: "No se pudo cargar Python. Se necesita conexión a internet.\n" + (e.message || e) });

const WORKER = `
importScripts("${BASE}pyodide.js");
const estado = {};
const fallo = ${fallo.toString()};
${motor.toString()}
onmessage = async ({data}) => {
  let r;
  try { r = await motor(data, aviso => postMessage({id: data.id, aviso}), estado, "${BASE}"); }
  catch (e) { r = fallo(e); }
  postMessage({id: data.id, ...r});
};`;

// Dentro de un marco aislado (enlace publicado) el worker no llega a cargar Python.
const incrustada = window.self !== window.top || location.search.includes("principal");
const estadoPagina = {};
let cargador = null;
function cargarScript() {
  if (!cargador) cargador = new Promise((ok, mal) => {
    const s = document.createElement("script");
    s.src = BASE + "pyodide.js"; s.onload = ok;
    s.onerror = () => { cargador = null; s.remove(); mal(new Error("No se pudo descargar pyodide.js")); };
    document.head.append(s);
  });
  return cargador;
}

/* Si el entorno bloquea WebAssembly o las descargas, Pyodide se queda esperando sin avisar. */
async function revisar() {
  try { await WebAssembly.compile(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0])); }
  catch (e) { throw new Error("Este entorno bloquea WebAssembly (" + e.message + ")."); }
  for (const f of ["pyodide-lock.json", "pyodide.asm.wasm"]) {
    const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 20000);
    try { const r = await fetch(BASE + f, { signal: corte.signal }); if (!r.ok) throw new Error("HTTP " + r.status); r.body?.cancel(); }
    catch (e) { throw new Error("Este entorno no permite descargar " + f + " (" + e.message + ")."); }
    finally { clearTimeout(reloj); }
  }
}

let worker = null, pendiente = null, turno = 0;
function crear() {
  worker = new Worker(URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" })));
  worker.onmessage = ({ data }) => {
    if (!pendiente || data.id !== pendiente.id) return;
    if (data.aviso) pendiente.avisar(data.aviso); else { pendiente.ok(data); pendiente = null; }
  };
  worker.onerror = e => { e.preventDefault(); detener("No se pudo cargar Python. Se necesita conexión a internet."); };
}
function detener(motivo) {
  if (worker) worker.terminate();
  worker = null;
  if (pendiente) { pendiente.ok({ texto: "", tabla: "", figs: [], error: motivo }); pendiente = null; }
}
function ejecutar(lenguaje, codigo, avisar) {
  if (pendiente) return Promise.resolve(null);
  const archivos = {};
  window.ARCHIVOS.filter(a => a.texto !== null && /\.(csv|json|txt)$/.test(a.nombre)).forEach(a => archivos[a.nombre] = a.texto);
  const msg = { lenguaje, codigo, archivos, preparar: PREPARAR };
  if (incrustada) {
    pendiente = { id: ++turno };
    avisar("Conectando…");
    return revisar().then(cargarScript).then(() => motor(msg, avisar, estadoPagina, BASE))
      .catch(() => ({ texto: "", tabla: "", figs: [], error: "En este enlace no se puede ejecutar código: la página publicada bloquea la descarga de Python.\nPulsa «Copiar para Colab», pégalo en colab.research.google.com y ejecútalo allí." }))
      .finally(() => { pendiente = null; });
  }
  if (!worker) crear();
  return new Promise(ok => {
    pendiente = { id: ++turno, ok, avisar };
    worker.postMessage({ ...msg, id: turno });
  });
}

const esc = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const RE = {
  python: /(#.*)|("""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(import|from|as|def|return|for|in|if|else|elif|while|with|assert|print|len|sum|sorted|None|True|False|and|or|not)\b|\b(\d+(?:\.\d+)?)\b/g,
  sql: /(--.*)|('(?:[^'])*')|\b(SELECT|FROM|WHERE|GROUP|BY|ORDER|LIMIT|AS|AND|OR|COUNT|SUM|AVG|ROUND|MIN|MAX|JOIN|ON|DESC|ASC|WITH|HAVING)\b|\b(\d+(?:\.\d+)?)\b/gi
};
function colorear(codigo, lenguaje) {
  let out = "", i = 0;
  for (const m of codigo.matchAll(RE[lenguaje])) {
    const clase = m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : "n";
    out += esc(codigo.slice(i, m.index)) + `<span class="${clase}">${esc(m[0])}</span>`;
    i = m.index + m[0].length;
  }
  return out + esc(codigo.slice(i)) + "\n ";
}

/* Versión autosuficiente para un cuaderno externo: crea los CSV que el código usa. */
function paraColab(codigo, lenguaje) {
  const csv = window.ARCHIVOS.filter(a => /\.(csv|json|txt)$/.test(a.nombre) &&
    (lenguaje === "sql" ? new RegExp("\\b" + a.nombre.slice(0, -4) + "\\b").test(codigo) : codigo.includes(a.nombre)));
  const crear = csv.map(a => `open(${JSON.stringify(a.nombre)}, "w", encoding="utf-8").write(${JSON.stringify(a.texto)})`).join("\n");
  if (lenguaje !== "sql") return (crear ? crear + "\n\n" : "") + codigo;
  return `import sqlite3\nimport pandas as pd\n${crear}\ndb = sqlite3.connect(":memory:")\n` +
    csv.filter(a => a.nombre.endsWith(".csv")).map(a => `pd.read_csv(${JSON.stringify(a.nombre)}).to_sql(${JSON.stringify(a.nombre.slice(0, -4))}, db, index=False)`).join("\n") +
    `\nprint(pd.read_sql_query(${JSON.stringify(codigo)}, db))\n`;
}

/* id: clave de guardado; def: {lenguaje, codigo} */
function editor(nodo, id, def, almacen) {
  nodo.innerHTML = `<div class="editor"><header><b>${def.lenguaje === "sql" ? "SQL · SQLite" : "Python"}</b>
    <button class="btn" data-a="run">▶ Ejecutar</button><button class="btn sec" data-a="stop" hidden>■ Detener</button>
    <button class="btn sec" data-a="colab">Copiar para Colab</button>
    <button class="btn sec" data-a="reset">Restaurar</button></header>
    <div class="lienzo"><pre aria-hidden="true"></pre><textarea spellcheck="false" wrap="off" aria-label="Editor de código"></textarea></div>
    <div class="salida" hidden aria-live="polite"></div></div>`;
  const ta = nodo.querySelector("textarea"), pre = nodo.querySelector("pre"), out = nodo.querySelector(".salida");
  const run = nodo.querySelector("[data-a=run]"), stop = nodo.querySelector("[data-a=stop]");
  const pintar = () => pre.innerHTML = colorear(ta.value, def.lenguaje);
  const guardar = () => { pintar(); almacen.poner("cod:" + id, ta.value); };
  ta.value = almacen.leer("cod:" + id) ?? def.codigo; pintar();
  ta.addEventListener("input", guardar);
  ta.addEventListener("scroll", () => pre.scrollLeft = ta.scrollLeft);
  ta.addEventListener("keydown", e => {
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); guardar(); }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run.click(); }
    if (e.key === "Escape") ta.blur();
  });
  const reset = nodo.querySelector("[data-a=reset]");
  reset.onclick = () => {
    if (!reset.dataset.seguro) {
      reset.dataset.seguro = "1"; reset.textContent = "¿Borrar tus cambios? Pulsa otra vez";
      setTimeout(() => { delete reset.dataset.seguro; reset.textContent = "Restaurar"; }, 4000);
      return;
    }
    delete reset.dataset.seguro; reset.textContent = "Restaurar";
    ta.value = def.codigo; guardar(); out.hidden = true;
  };
  stop.onclick = () => detener("Ejecución detenida.");
  const colab = nodo.querySelector("[data-a=colab]");
  colab.onclick = () => {
    const texto = paraColab(ta.value, def.lenguaje);
    const manual = () => { out.hidden = false; out.textContent = texto; getSelection().selectAllChildren(out); colab.textContent = "Selecciona y pulsa Ctrl+C"; };
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(texto).then(() => { colab.textContent = "Copiado"; setTimeout(() => colab.textContent = "Copiar para Colab", 2500); }, manual);
  };
  run.onclick = async () => {
    out.hidden = false; const antes = out.innerHTML;
    out.textContent = "Ejecutando… (la primera vez se descarga Python y puede tardar)";
    run.disabled = true; stop.hidden = incrustada;
    const r = await ejecutar(def.lenguaje, ta.value, aviso => out.textContent = aviso);
    run.disabled = false; stop.hidden = true;
    if (!r) { out.innerHTML = antes; out.append("\nHay otro código en ejecución."); return; }
    out.innerHTML = esc(r.texto) + r.tabla + (r.error ? `<span class="err">${esc(r.error)}</span>` : "") +
      r.figs.map(f => `<img alt="Gráfico generado por el código" src="data:image/png;base64,${f}">`).join("");
    if (!out.innerHTML) out.textContent = "Terminó sin salida. Usa print() para ver resultados.";
    almacen.poner("sal:" + id, (r.texto + (r.error ? "\n" + r.error : "")).trim());
  };
}
window.Codigo = { editor };
})();
