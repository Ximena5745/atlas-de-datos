/* Simulador e infografías. */
(function () {
const fmt = x => x.toLocaleString("es-CO", { maximumFractionDigits: 2 });
const base = [120, 135, 128, 142, 131, 138, 125, 133];
function resumen(v) {
  const s = [...v].sort((a, b) => a - b), n = s.length, media = v.reduce((a, b) => a + b, 0) / n;
  return { media, mediana: n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, bajo: v.filter(x => x < media).length };
}
function barras(v, max) {
  const st = resumen(v), H = 230, y = x => H - x / max * 205;
  let h = "";
  for (let g = 0; g <= max; g += 250) h += `<line x1="36" x2="700" y1="${y(g)}" y2="${y(g)}" stroke="var(--bd)"/><text x="30" y="${y(g) + 4}" text-anchor="end">${g}</text>`;
  v.forEach((x, i) => {
    const px = 50 + i * 72, t = y(x), r = Math.min(4, H - t);
    h += `<path d="M${px} ${H}V${t + r}q0 ${-r} ${r} ${-r}h${40 - 2 * r}q${r} 0 ${r} ${r}V${H}Z" fill="var(--s1)"/>
      <rect x="${px - 14}" y="0" width="68" height="${H}" fill="transparent" data-tip="Día ${i + 1}: ${x} mil COP"/>
      <text x="${px + 20}" y="248" text-anchor="middle">Día ${i + 1}</text>`;
  });
  const linea = (val, color, guion) => `<line x1="36" x2="700" y1="${y(val)}" y2="${y(val)}" stroke="${color}" stroke-width="2" ${guion} pointer-events="none"/>`;
  h += linea(st.media, "var(--s2)", "") + linea(st.mediana, "var(--tx)", 'stroke-dasharray="7 5"');
  return `<div class="leyenda"><span><i></i>Media ${fmt(st.media)}</span><span><i class="med"></i>Mediana ${fmt(st.mediana)}</span></div>
    <svg viewBox="0 0 710 256" role="img" aria-label="Ventas por día. Media ${fmt(st.media)}, mediana ${fmt(st.mediana)}" style="min-width:520px">${h}</svg>`;
}
function simulador(nodo) {
  nodo.innerHTML = `<div class="rejilla">
      <div class="tarjeta kpi"><span>Media</span><b data-k="media"></b><span data-d="media"></span></div>
      <div class="tarjeta kpi"><span>Mediana</span><b data-k="mediana"></b><span data-d="mediana"></span></div>
      <div class="tarjeta kpi"><span>Días bajo la media</span><b data-k="bajo"></b><span>de 9</span></div></div>
    <label class="campo"><span>Ventas del día 9: <output></output> mil COP</span><input type="range" min="100" max="1000" value="610"></label>
    <p>${[100, 134, 610, 1000].map(v => `<button class="btn sec" data-v="${v}">${v}</button>`).join(" ")}</p>
    <figure></figure>`;
  const r = nodo.querySelector("input"), original = resumen([...base, 610]);
  const pintar = () => {
    const st = resumen([...base, +r.value]);
    nodo.querySelector("output").textContent = r.value;
    for (const k of ["media", "mediana", "bajo"]) nodo.querySelector(`[data-k=${k}]`).textContent = fmt(st[k]);
    for (const k of ["media", "mediana"]) {
      const d = st[k] - original[k];
      nodo.querySelector(`[data-d=${k}]`).textContent = d ? `${d > 0 ? "▲ +" : "▼ "}${fmt(d)} frente a 610` : "valor original";
    }
    nodo.querySelector("figure").innerHTML = barras([...base, +r.value], 1000);
  };
  r.oninput = pintar;
  nodo.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { r.value = b.dataset.v; pintar(); });
  pintar();
}

const hitos = [
  ["1654", "Pascal y Fermat", "Cartas sobre cómo repartir las apuestas de un juego interrumpido: importa lo que aún puede ocurrir.", "https://www.aps.org/apsnews/2009/07/pascal-letters-fermat-points", "APS News"],
  ["1662", "John Graunt", "Analiza registros de mortalidad de Londres y construye una de las primeras tablas de vida.", "https://mathshistory.st-andrews.ac.uk/Strick/graunt.pdf", "Strick, MacTutor"],
  ["1713", "Jakob Bernoulli", "Ars Conjectandi, publicación póstuma, con una primera ley de los grandes números.", "https://en.wikipedia.org/wiki/Problem_of_points", "Contexto"],
  ["1763", "Thomas Bayes", "Ensayo comunicado por Richard Price: razonar desde lo observado hacia la probabilidad desconocida.", "https://york.ac.uk/depts/maths/histstat/essay.htm", "U. de York"],
  ["1886", "Francis Galton", "Estaturas de padres e hijos: «regresión hacia la mediocridad», origen del nombre regresión.", "https://www.york.ac.uk/depts/maths/histstat/galton_reg.htm", "U. de York"]
];
const fig = (titulo, sub, cuerpo) => `<figure><figcaption>${titulo}<small>${sub}</small></figcaption>${cuerpo}</figure>`;
const INFO = {
  linea: () => fig("Orígenes de la probabilidad y la estadística", "Cinco hitos, 1654–1886",
    `<div class="linea">${hitos.map(h => `<div class="hito"><b>${h[0]}</b><i></i><div><h3>${h[1]}</h3>${h[2]}<br><a href="${h[3]}" target="_blank" rel="noopener">${h[4]}</a></div></div>`).join("")}</div>`),
  centro: () => fig("¿Media o mediana?", "Guía de decisión",
    `<div class="rejilla dos"><div class="tarjeta" style="border-top:4px solid var(--s2)"><h4>Usa la media</h4>Cuando importa el total (ingresos, consumo) y no hay extremos que dominen.<p class="nota">Media × n = total</p></div>
     <div class="tarjeta" style="border-top:4px solid var(--ac)"><h4>Usa la mediana</h4>Cuando quieres el caso típico y la distribución es asimétrica o tiene extremos.<p class="nota">50 % a cada lado</p></div></div>
     <p class="nota">Ante la duda, reporta ambas: que se separen ya es información.</p>`),
  poblacion: () => fig("Población y muestra", "Lo que quieres saber frente a lo que observaste",
    `<div class="anidado"><b>Población:</b> todos los días de operación de la tienda<div><b>Muestra:</b> los 9 días observados<br><span class="nota">Unidad de análisis: un día · Variable: ventas (cuantitativa)</span></div></div>`),
  ciclo: () => fig("Ciclo de aprendizaje de cada tema", "Se avanza con evidencia, no por calendario",
    `<div class="flujo">${window.PLAN.ciclo.map(p => `<span>${p}</span>`).join("")}</div>`),
  mapa: () => fig("Mapa del plan de formación", "5 bloques, 30 temas, un proyecto por bloque y un proyecto final",
    `<div class="rejilla">${window.PLAN.bloques.map((b, i) => `<a class="tarjeta" href="#/temario/${b.id}" style="--c:var(--b${i + 1});border-top:4px solid var(--c)"><span class="num">${i + 1}</span><h3>${b.nombre}</h3><span class="nota">${b.temas.join(" · ")}</span></a>`).join("")}</div>
     <div class="flujo"><span>Proyectos por bloque</span><span>Proyecto final en dos industrias</span><span>Portafolio</span></div>`)
};

const tip = document.getElementById("tip");
document.addEventListener("pointermove", e => {
  const t = e.target.closest && e.target.closest("[data-tip]");
  tip.hidden = !t;
  if (t) { tip.textContent = t.dataset.tip; tip.style.left = Math.min(e.clientX + 12, innerWidth - 160) + "px"; tip.style.top = e.clientY - 34 + "px"; }
});
const linea = (titulo, sub, hs) => fig(titulo, sub, `<div class="linea">${hs.map(h => `<div class="hito"><b>${h[0]}</b><i></i><div><h3>${h[1]}</h3>${h[2]}${h[3] ? `<br><a href="${h[3]}" target="_blank" rel="noopener">${h[4]}</a>` : ""}</div></div>`).join("")}</div>`);
window.Graficos = { simulador, INFO, fig, linea };
})();
