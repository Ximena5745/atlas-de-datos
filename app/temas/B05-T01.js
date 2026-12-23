crearTema("B05-T01", {
proposito: "Aplicar el ciclo de datos en banca, donde cada error tiene un costo en dinero y en personas.",
resultado: "Estimar pérdida esperada, detectar operaciones atípicas y elegir un umbral según costos, revisando su efecto por grupo.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio-avanzado", herramientas: "Editor Python integrado (pandas, scikit-learn)",
previos: "Ciclo de vida completo (Bloque 4).",
reto: { cita: "«Aprobemos solo a quien nunca se atrasó. Así no hay pérdidas.»", quien: "Comité de crédito (escenario ficticio)",
  html: `<p><b>creditos.csv</b> y <b>transacciones.csv</b> son <b>sintéticos</b>. Este tema enseña método; no es asesoría financiera ni una política de crédito.</p>`,
  pregunta: "¿Qué se pierde al aplicar esa regla y quién queda fuera?" },
ejemplos: [
  { titulo: "Básico: pérdida esperada de una cartera", html: `
    <p><b>Método:</b> pérdida esperada = probabilidad de incumplir × fracción que se pierde × monto expuesto.</p>
    <p><b>Límite:</b> la fracción perdida (45 %) es un <b>supuesto</b>, y la probabilidad aquí es la frecuencia histórica del segmento.</p>`,
    codigo: `import pandas as pd

c = pd.read_csv("creditos.csv")
c["tramo"] = pd.cut(c.moras_previas, [-1, 0, 1, 99], labels=["0", "1", "2 o más"])
t = c.groupby("tramo", observed=True).agg(creditos=("credito_id", "count"), pd=("incumplio", "mean"), expuesto=("monto_millones", "sum"))
perdida_si_incumple = 0.45
t["perdida_esperada"] = t["pd"] * perdida_si_incumple * t.expuesto
print(t.round(3))
print(f"total: {t.perdida_esperada.sum():,.1f} millones sobre {t.expuesto.sum():,.1f}")
` },
  { titulo: "Técnico: fraude, regla contra detección de anomalías", html: `
    <p><b>Método:</b> comparar una regla escrita a mano con un bosque de aislamiento, que puntúa lo raro sin usar la etiqueta.</p>
    <p><b>Límite:</b> raro no es lo mismo que fraudulento; la etiqueta solo se usa para evaluar.</p>`,
    codigo: `import pandas as pd
from sklearn.ensemble import IsolationForest

t = pd.read_csv("transacciones.csv")
V = ["monto", "hora", "distancia_km"]
m = IsolationForest(n_estimators=200, random_state=0).fit(t[V])
t["rareza"] = -m.score_samples(t[V])

regla = (t.monto > 200000) & (t.hora < 6)
top = t.rareza.rank(ascending=False) <= regla.sum()      # mismas alertas que la regla
for nombre, alerta in [("regla", regla), ("aislamiento", top)]:
    ok = t[alerta].fraude.sum()
    print(f"{nombre:12} alertas={alerta.sum():3}  precisión={ok / max(alerta.sum(), 1):.2f}  cobertura={ok / t.fraude.sum():.2f}")
` },
  { titulo: "Profesional multisectorial: umbral por costo", html: `
    <p><b>Aplica a:</b> seguros, telecomunicaciones, mantenimiento. <b>Método:</b> elegir el umbral que minimiza el costo total, no el 0,5 por defecto.</p>`,
    codigo: `import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression

c = pd.read_csv("creditos.csv")
V = ["ingreso_millones", "deuda_ingreso", "moras_previas", "antiguedad_meses"]
e, p = c.iloc[:1800], c.iloc[1800:]
pr = LogisticRegression(max_iter=3000).fit(e[V], e.incumplio).predict_proba(p[V])[:, 1]

costo_fn, costo_fp = 5.0, 1.0     # aprobar a quien incumple vs. rechazar a quien pagaría (supuesto)
for u in (0.05, 0.10, 0.17, 0.25, 0.40, 0.50):
    rech = pr >= u
    fn = ((~rech) & (p.incumplio == 1)).sum(); fp = (rech & (p.incumplio == 0)).sum()
    print(f"umbral {u:.2f}: rechazo {rech.mean():5.1%}  costo {fn*costo_fn + fp*costo_fp:6.0f}")
` }
],
fundamentos: `
<p>Usos habituales: riesgo de crédito, fraude, mora, segmentación y liquidez.</p>
<div data-info="c5_banca"></div>
<p>El sector está <b>regulado</b>: se exige explicar decisiones, proteger datos, validar modelos de forma independiente y dejar rastro. Verifica la norma vigente de tu país antes de aplicar.</p>
<p><b>Sesgo de selección:</b> solo se observa el pago de quienes fueron aprobados. <b>Fraude:</b> es raro y cambia porque el atacante se adapta.</p>
<p>No usar un atributo sensible no garantiza equidad: otras variables pueden sustituirlo.</p>`,
historia: `<div class="tarjeta"><h4>Caso documentado: la «London Whale» de JPMorgan (2012)</h4><p>El informe interno describió un modelo de riesgo que funcionaba en hojas de cálculo con copiado manual y una fórmula que dividía por la suma en lugar del promedio, lo que probablemente redujo la volatilidad calculada. <b>Lección:</b> un modelo incluye sus cálculos, sus controles y quién los revisa.</p></div>
<p class="nota">Fuente: informe del grupo de trabajo de JPMorgan (2013), resumido por <a href="https://www.ifre.com/story/1744757/derivatives-jpm-report-unveils-var-errors" target="_blank" rel="noopener">IFR</a>.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar tasas de aprobación y de error por región con un mismo umbral"], ["Dificultad y tiempo", "Media-alta · 75 min"], ["Dataset", "creditos.csv: region, ingreso, deuda/ingreso, moras, antigüedad, monto, incumplió. Sintético"], ["Instalación", "Ninguna"], ["Resultado esperado", "La aprobación difiere por región aunque la región no sea variable del modelo"], ["Errores frecuentes", "Creer que quitar la columna elimina la diferencia"]],
  html: `<p><b>Experimentos:</b> cambia el umbral; quita el ingreso; calcula la diferencia entre regiones con cada cambio.</p>`,
  codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

c = pd.read_csv("creditos.csv")
V = ["ingreso_millones", "deuda_ingreso", "moras_previas", "antiguedad_meses"]
e, p = c.iloc[:1800], c.iloc[1800:].copy()
p["riesgo"] = LogisticRegression(max_iter=3000).fit(e[V], e.incumplio).predict_proba(p[V])[:, 1]
umbral = 0.17
p["aprobado"] = p.riesgo < umbral

for region, g in p.groupby("region"):
    buenos = g[g.incumplio == 0]
    print(f"{region:11} n={len(g):3}  aprobación={g.aprobado.mean():.2f}  buenos pagadores rechazados={1 - buenos.aprobado.mean():.2f}  incumplimiento entre aprobados={g[g.aprobado].incumplio.mean():.2f}")
`, pregunta: "¿Hay diferencias entre regiones? ¿Cuáles podrían deberse al azar y qué revisarías antes de usar este umbral?" },
ejercicios: [
["Tipos de riesgo", "conceptual", "baja", 10, "Banca", "Distinguir", "Clasifica: un cliente no paga; un sistema cae; el precio de un bono baja; no hay efectivo para un retiro masivo.", "Los cuatro", "Papel", "Una frase por caso", "Tabla", "Crédito, operativo, mercado y liquidez", "¿Qué falla?", "Llamar riesgo de crédito a todo"],
["Regla o modelo", "comparativo", "media", 15, "Seguros", "Comparar", "Compara ambos para detectar reclamaciones sospechosas.", "El caso", "Papel", "Explicabilidad y mantenimiento", "Comparación", "Propone cuándo combinarlos", "¿Quién revisa la alerta?", "Rechazar automáticamente"],
["Otro supuesto", "práctico guiado", "media", 20, "Banca", "Sensibilidad", "En el ejemplo 3 cambia el costo de fn a 2 y a 10 y observa el mejor umbral.", "creditos.csv", "Editor", "Informa ambos", "Tabla", "Explica la dirección del cambio", "Más caro el fn, más estricto", "Fijar costos sin fuente"],
["Pérdida por región", "práctico autónomo", "media-alta", 35, "Banca", "Agregar riesgo", "Calcula pérdida esperada por región usando las probabilidades del modelo.", "creditos.csv", "Python", "Solo datos de prueba", "Código y lectura", "Suma coherente", "Multiplica fila a fila y agrupa", "Usar la etiqueta como probabilidad"],
["Carga de alertas", "caso empresarial", "alta", 55, "Comercio electrónico", "Dimensionar", "El equipo revisa 20 alertas diarias. Define priorización, métrica y qué pasa con lo no revisado.", "transacciones.csv", "Python", "Incluye al cliente afectado", "Plan", "Capacidad y apelación explícitas", "Precisión en las primeras k", "Bloquear sin vía de reclamo"],
["Informe de validación", "desafío integrador", "alta", 90, "Banca", "Validar de forma independiente", "Revisa el modelo del ejemplo 3: datos, estabilidad, calibración, segmentos, límites y recomendación.", "creditos.csv", "Python", "No ajustar sobre la prueba", "Informe", "Cada conclusión con evidencia", "Actúa como quien no lo construyó", "Repetir solo la métrica original"]
],
mc: [
["Pérdida esperada es…", ["Monto total", "Probabilidad × fracción perdida × exposición", "Ingreso menos deuda", "El peor caso"]],
["Un bosque de aislamiento puntúa…", ["El fraude confirmado", "El ingreso", "Lo atípico", "La causalidad"]],
["El umbral óptimo depende de…", ["Los costos de cada error", "El color del tablero", "El número de columnas", "Siempre es 0,5"]],
["Solo observar pagos de aprobados produce…", ["Fuga de memoria", "Duplicados", "Ruido de redondeo", "Sesgo de selección"]],
["Quitar la columna sensible…", ["Garantiza equidad", "No garantiza equidad", "Elimina el riesgo", "Mejora siempre el modelo"]]
],
abiertas: ["Explica a un cliente por qué se le pidió más información, sin tecnicismos.", "¿Por qué el fraude obliga a monitorear más seguido?", "¿Qué controles pondrías a un cálculo en hoja de cálculo?"],
criticas: ["«El modelo es exacto en 98 % detectando fraude». Analízalo si el fraude es el 2 %.", "Se propone usar contactos del celular para calificar crédito. ¿Qué objeciones hay?"],
infografias: {
  c5_banca: () => Graficos.fig("Decisión de crédito", "El modelo es una parte del proceso", `<div class="flujo"><span>Solicitud</span><span>Puntaje</span><span>Política y límites</span><span>Revisión humana</span><span>Explicación y reclamo</span></div>`)
}
});
