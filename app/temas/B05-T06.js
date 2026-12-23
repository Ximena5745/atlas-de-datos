crearTema("B05-T06", {
proposito: "Usar datos para servicios públicos y aprendizaje, cuidando derechos, transparencia y posibilidad de reclamo.",
resultado: "Medir tiempos de atención con percentiles y diseñar una alerta temprana de apoyo, revisando equidad.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editores Python y SQL integrados",
previos: "Problema y variable objetivo (B04-T01), segmentos (B04-T04).",
reto: { cita: "«El trámite tarda en promedio menos de 15 días. Estamos cumpliendo la meta.»", quien: "Informe de gestión (escenario ficticio)",
  html: `<p><b>solicitudes.csv</b> y <b>estudiantes.csv</b> son <b>sintéticos</b>.</p>`,
  pregunta: "¿Puede cumplirse el promedio y aun así haber muchas personas mal atendidas?" },
ejemplos: [
  { titulo: "Básico: percentiles y cumplimiento en SQL", lenguaje: "sql", html: `
    <p><b>Método:</b> además del promedio, la proporción que supera el plazo, por tipo y zona.</p>`,
    codigo: `SELECT tipo, zona,
       COUNT(*) AS solicitudes,
       ROUND(AVG(dias_respuesta), 1) AS promedio,
       ROUND(AVG(dias_respuesta > 15), 3) AS fuera_de_plazo,
       MAX(dias_respuesta) AS maximo
FROM solicitudes
GROUP BY tipo, zona
ORDER BY fuera_de_plazo DESC;
` },
  { titulo: "Técnico: la cola de la distribución", html: `
    <p><b>Método:</b> mediana y percentil 90. El promedio mezcla trámites distintos y oculta la cola.</p>`,
    codigo: `import pandas as pd
import matplotlib.pyplot as plt

s = pd.read_csv("solicitudes.csv")
print("promedio general:", round(s.dias_respuesta.mean(), 1), " mediana:", s.dias_respuesta.median(), " p90:", s.dias_respuesta.quantile(.9))
print(s.groupby(["tipo", "zona"]).dias_respuesta.quantile([.5, .9]).unstack().round(1))
plt.hist(s.dias_respuesta, bins=40, color="#2a78d6")
plt.axvline(15, color="gray", ls="--"); plt.xlabel("días de respuesta"); plt.ylabel("solicitudes"); plt.show()
` },
  { titulo: "Profesional multisectorial: alerta temprana con capacidad", html: `
    <p><b>Sector:</b> educación; la lógica sirve en programas sociales. <b>Método:</b> entrenar con cohortes anteriores y priorizar apoyo en la más reciente.</p>
    <p><b>Límite:</b> la alerta sirve para <b>ofrecer ayuda</b>, nunca para excluir.</p>`,
    codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("estudiantes.csv")
V = ["asistencia", "nota_parcial", "actividades"]
e, p = d[d.cohorte < 2026], d[d.cohorte == 2026]
p = p.assign(riesgo=LogisticRegression(max_iter=3000).fit(e[V], e.deserto).predict_proba(p[V])[:, 1])
cupos = 80
top = p.nlargest(cupos, "riesgo")
print(f"deserción en la cohorte: {p.deserto.mean():.3f}   entre los {cupos} priorizados: {top.deserto.mean():.3f}")
print(f"de quienes desertaron, alcanzados: {top.deserto.sum() / p.deserto.sum():.1%}")
` }
],
fundamentos: `
<p>Usos: asignar inspecciones, planear cupos y turnos, vigilar tiempos de atención, apoyar a estudiantes y publicar datos abiertos.</p>
<div data-info="c5_publico"></div>
<p>Las decisiones afectan <b>derechos</b>: se necesita finalidad legítima, explicación, revisión humana real y vía de reclamo.</p>
<p>Los registros administrativos reflejan <b>a quién se atendió o vigiló</b>, no necesariamente dónde está la necesidad; un modelo puede reforzar ese patrón.</p>
<p>Al publicar datos agregados, los grupos pequeños pueden identificar personas.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: calificaciones en Inglaterra (2020)</h4><p>Al cancelarse los exámenes, un algoritmo ajustó las notas propuestas por los colegios y más de un tercio de las calificaciones de A-level quedaron por debajo de la propuesta. Tras las protestas, el 17 de agosto el Gobierno y Ofqual anunciaron que se usarían las notas de los centros. <b>Lección:</b> una regla válida en el agregado puede ser injusta para una persona concreta.</p></div>
<p class="nota">Fuente: <a href="https://www.gov.uk/government/news/gcse-and-a-level-students-to-receive-centre-assessment-grades" target="_blank" rel="noopener">GOV.UK, anuncio de agosto de 2020</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Revisar a quién alcanza y a quién señala de más la alerta, por jornada"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "estudiantes.csv: cohorte, jornada, asistencia, nota, actividades, desertó. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "La selección no se reparte igual entre jornadas"], ["Errores frecuentes", "Mirar solo la precisión total"]],
  html: `<p><b>Experimentos:</b> añade jornada como variable; reserva cupos por jornada; cambia la capacidad.</p>`,
  codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("estudiantes.csv")
V = ["asistencia", "nota_parcial", "actividades"]
e, p = d[d.cohorte < 2026], d[d.cohorte == 2026].copy()
p["riesgo"] = LogisticRegression(max_iter=3000).fit(e[V], e.deserto).predict_proba(p[V])[:, 1]
p["priorizado"] = p.riesgo.rank(ascending=False) <= 80

for j, g in p.groupby("jornada"):
    print(f"{j:9} n={len(g):3}  deserción={g.deserto.mean():.2f}  priorizados={g.priorizado.mean():.2f}  "
          f"desertores alcanzados={g[g.deserto == 1].priorizado.mean():.2f}  señalados que no desertan={g[g.deserto == 0].priorizado.mean():.2f}")
`, pregunta: "¿Qué diferencias ves? ¿Qué criterio de equidad priorizarías y qué sacrificas al hacerlo?" },
ejercicios: [
["Promedio o percentil", "conceptual", "baja", 10, "Sector público", "Elegir indicador", "Elige para: tiempo de ambulancias, gasto total, espera en ventanilla.", "Los tres", "Papel", "Justifica", "Tabla", "Reconoce la cola", "¿Importa el peor caso?", "Promedio siempre"],
["Apoyo o sanción", "comparativo", "media", 15, "Educación", "Comparar usos", "Compara usar el mismo puntaje para ofrecer tutoría o para negar una beca.", "El caso", "Papel", "Efectos de un falso positivo", "Comparación", "El daño cambia con el uso", "¿Qué le pasa a la persona señalada?", "Juzgar solo la métrica"],
["Plazo por tipo", "práctico guiado", "media", 20, "Sector público", "Definir metas", "Propón un plazo distinto por tipo y calcula el cumplimiento.", "solicitudes.csv", "Editor", "Justifica el plazo", "Código", "Metas coherentes con la distribución", "Usa map por tipo", "Elegir el plazo para que se vea bien"],
["Protección en agregados", "práctico autónomo", "media-alta", 35, "Educación", "Publicar seguro", "Publica deserción por jornada y cohorte ocultando celdas pequeñas.", "estudiantes.csv", "Python", "Define el mínimo", "Tabla", "Ninguna celda bajo el mínimo", "Suprime o agrupa", "Creer que quitar nombres basta"],
["Mejorar el trámite", "caso empresarial", "alta", 55, "Sector público", "Actuar sobre el proceso", "La zona rural tarda más. Plantea causas, datos a recoger y piloto.", "solicitudes.csv", "Libre", "No culpar sin evidencia", "Plan", "Hipótesis comprobables", "Descompón el tiempo por etapa", "Proponer IA antes de mirar el proceso"],
["Evaluación de impacto", "desafío integrador", "alta", 90, "Educación", "Evaluar antes de usar", "Documenta finalidad, datos, personas afectadas, riesgos, mitigaciones, reclamo y criterio de retiro de la alerta.", "Supuestos declarados", "Libre", "Incluye a estudiantes en la consulta", "Documento", "Permite decidir no desplegar", "Empieza por quién puede salir dañado", "Tratarlo como trámite"]
],
mc: [
["El percentil 90 indica…", ["El promedio", "El valor bajo el que queda el 90 % de los casos", "El máximo", "El 90 % del total de días"]],
["Una alerta de deserción debe usarse para…", ["Negar matrícula", "Publicar nombres", "Ofrecer apoyo", "Calificar docentes"]],
["Los registros administrativos reflejan…", ["A quién se atendió o registró", "La necesidad exacta", "Toda la población", "Causalidad"]],
["En datos agregados, una celda con 2 personas…", ["Es siempre segura", "Mejora la precisión", "No importa", "Puede permitir identificarlas"]],
["La revisión humana es real cuando…", ["Firma sin mirar", "Puede cambiar la decisión con información y tiempo", "Ocurre después del reclamo legal", "Es automática"]]
],
abiertas: ["¿Qué debería saber una persona afectada por un sistema así?", "Explica cómo un modelo puede reforzar el patrón de sus datos.", "¿Qué indicador publicarías de un trámite y por qué?"],
criticas: ["«El algoritmo es justo porque trata a todos igual». Analízalo.", "Se priorizan inspecciones donde ya hubo más multas. ¿Qué ciclo puede crearse?"],
infografias: {
  c5_publico: () => Graficos.fig("Garantías mínimas", "Antes de automatizar una decisión sobre personas", `<div class="flujo"><span>Finalidad</span><span>Transparencia</span><span>Equidad revisada</span><span>Revisión humana</span><span>Reclamo</span></div>`)
}
});
