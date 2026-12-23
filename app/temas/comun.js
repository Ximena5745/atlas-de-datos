/* Plantilla común de tema completo: convierte la definición en los pasos de la lección. */
window.crearTema = function (codigo, d) {
  const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
  const editores = {}, entrega = ["r0"], nombres = ["Reto inicial"];
  const ed = (id, codigoFuente, lenguaje = "python") => { editores[id] = { codigo: codigoFuente, lenguaje }; return `<div data-editor="${id}"></div>`; };
  const pide = (id, texto, nombre) => { entrega.push(id); nombres.push(nombre); return campo(id, texto); };
  const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

  const ejercicio = (e, i) => {
    const num = "E0" + (i + 1), id = "e" + (i + 1);
    const [titulo, tipo, dif, min, sector, objetivo, enunciado, datos, herramientas, restricciones, entregable, criterios, pista, error] = e;
    return `<div class="tarjeta ejercicio"><span class="codigo-tema">${num} · ${tipo}</span><h4>${titulo}</h4>
      <p class="nota">${sector} · dificultad ${dif} · ${min} min</p><p>${enunciado}</p>
      ${ficha([["Objetivo", objetivo], ["Datos", datos], ["Herramientas", herramientas], ["Restricciones", restricciones], ["Entregable", entregable], ["Se comprueba", criterios]])}
      <details><summary>Pista y error frecuente</summary><p><b>Pista:</b> ${pista}<br><b>Error frecuente:</b> ${error}</p></details>
      ${pide(id, "Mi respuesta", num + " " + titulo)}</div>`;
  };
  const ejemplo = (x, i) => `<h3>Ejemplo ${i + 1}. ${x.titulo}</h3>${x.html}${x.codigo ? ed("ej" + (i + 1), x.codigo, x.lenguaje) : ""}`;

  const pasos = [
    { id: "reto", titulo: "Reto inicial", html: `<div class="cita">${d.reto.cita}<small>${d.reto.quien}</small></div>${d.reto.html}
      <p class="nota"><b>Conocimientos previos:</b> ${d.previos}</p>${campo("r0", d.reto.pregunta)}` },
    { id: "demo", titulo: "Demostración", html: ejemplo(d.ejemplos[0], 0) },
    { id: "fundamentos", titulo: "Fundamentos", html: d.fundamentos },
    { id: "historia", titulo: "Historia y caso real", html: d.historia },
    { id: "ejemplos", titulo: "Ejemplos resueltos", html: d.ejemplos.slice(1).map((x, i) => ejemplo(x, i + 1)).join("<hr>") },
    { id: "laboratorio", titulo: "Laboratorio", html: `${ficha(d.lab.ficha)}${d.lab.html}${ed("lab", d.lab.codigo, d.lab.lenguaje)}
      ${pide("lab", d.lab.pregunta, "Laboratorio")}` },
    { id: "practica", titulo: "Ejercicios guiados", html: d.ejercicios.slice(0, 3).map(ejercicio).join("") },
    { id: "retos", titulo: "Retos autónomos", html: `<div class="aviso">Inténtalos <b>después</b> de que revisemos tus ejercicios guiados. No se publican soluciones antes de tu intento.</div>` +
      d.ejercicios.slice(3).map((e, i) => ejercicio(e, i + 3)).join("") },
    { id: "evaluacion", titulo: "Evaluación", html: `<p class="nota">Responde sin consultar. La clave se entrega después de revisar tus respuestas.</p>
      <h4>Selección múltiple</h4>${d.mc.map(([p, ops], i) => { const id = "q" + (i + 1); entrega.push(id); nombres.push("Pregunta " + (i + 1));
        return `<label class="campo" for="${id}"><span>${i + 1}. ${p}</span><select id="${id}" data-r><option value="">Elige…</option>${ops.map((o, k) => `<option>${"ABCD"[k]}. ${o}</option>`).join("")}</select></label>`; }).join("")}
      <h4>Abiertas</h4>${d.abiertas.map((p, i) => pide("ab" + (i + 1), p, "Abierta " + (i + 1))).join("")}
      <h4>Análisis crítico</h4>${d.criticas.map((p, i) => pide("cr" + (i + 1), p, "Crítica " + (i + 1))).join("")}` },
    { id: "entrega", titulo: "Entrega", html: `<p>Reúne tus respuestas, el código que modificaste y la última salida. Puedes enviar entregas parciales.</p>
      <button class="btn" data-copiar="${codigo}">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ];
  window.TEMAS[codigo] = { sesion: "Tema completo", proposito: d.proposito, resultado: d.resultado, tiempo: d.tiempo, nivel: d.nivel,
    herramientas: d.herramientas, pasos, editores, entrega, nombres };
  Object.assign(window.Graficos.INFO, d.infografias || {});
};
