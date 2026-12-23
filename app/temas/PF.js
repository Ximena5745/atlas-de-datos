/* Proyecto final multisectorial: pronóstico con incertidumbre y optimización bajo restricciones. */
(function () {
const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const tabla = (cab, filas) => `<div class="scroll"><table><tr>${cab.map(c => `<th>${c}</th>`).join("")}</tr>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

/* ---------- Componentes comunes a los dos sectores ---------- */
const PRONOSTICO = `import numpy as np
import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.ensemble import HistGradientBoostingRegressor

H_PRUEBA, H_VALID = 56, 84

def variables(d, valor, extra):
    """Solo usa información disponible 7 días antes."""
    d = d.sort_values("fecha").copy()
    y = d[valor].where(d.quiebre == 0) if "quiebre" in d else d[valor]   # venta censurada = desconocida
    d["lag7"] = y.shift(7).fillna(y.shift(14))
    d["lag14"] = y.shift(14).fillna(d.lag7)
    d["media28"] = y.shift(7).rolling(28, min_periods=14).mean()
    d["t"] = (d.fecha - d.fecha.min()).dt.days
    for k in range(7):
        d[f"dia{k}"] = (d.fecha.dt.dayofweek == k).astype(int)
    V = ["lag7", "lag14", "media28", "t", "festivo", extra] + [f"dia{k}" for k in range(7)]
    d["objetivo"] = y
    return d.dropna(subset=["lag7", "lag14", "media28"]), V

def predecir(nombre, ent, fut, V):
    if nombre == "semana anterior":
        return fut.lag7.to_numpy()
    m = Ridge(alpha=1.0) if nombre == "lineal" else HistGradientBoostingRegressor(max_depth=3, max_iter=150, learning_rate=0.05, random_state=0)
    e = ent.dropna(subset=["objetivo"])
    return m.fit(e[V], e.objetivo).predict(fut[V])

def pronosticar(datos, serie, valor, extra):
    """Elige modelo en validación; devuelve la prueba con escenarios de error."""
    pruebas, errores, resumen = [], {}, []
    for s, d in datos.groupby(serie, sort=False):
        d, V = variables(d, valor, extra)
        ent, val, pru = d.iloc[:-(H_PRUEBA + H_VALID)], d.iloc[-(H_PRUEBA + H_VALID):-H_PRUEBA], d.iloc[-H_PRUEBA:]
        mae = {n: np.nanmean(np.abs(val.objetivo - predecir(n, ent, val, V)))
               for n in ["semana anterior", "lineal", "boosting"]}
        mejor = min(mae, key=mae.get)
        err = (val.objetivo - predecir(mejor, ent, val, V)).dropna().to_numpy()
        p = pru.assign(pred=predecir(mejor, d.iloc[:-H_PRUEBA], pru, V))
        pruebas.append(p); errores[s] = err
        resumen.append({"serie": s, **mae, "elegido": mejor,
                        "MAE_prueba": np.mean(np.abs(p[valor] - p.pred)),
                        "cobertura_80": np.mean((p[valor] >= p.pred + np.quantile(err, .1)) & (p[valor] <= p.pred + np.quantile(err, .9)))})
    return pd.concat(pruebas), errores, pd.DataFrame(resumen)
`;

const OPTIMIZADOR = `from scipy.optimize import milp, LinearConstraint, Bounds

def optimizar(esc, cap, c_unidad, c_falta, c_sobra, peso, limite, minimo=0):
    """Decide enteros q_i que minimizan el costo esperado sobre los escenarios.
    esc: matriz (series x escenarios) de demanda. Servicio de la serie i = cap[i]*q_i."""
    n, S = esc.shape
    N = n + 2 * n * S                          # q, faltantes u, sobrantes o
    u = lambda i, s: n + i * S + s
    o = lambda i, s: n + n * S + i * S + s
    c = np.zeros(N); c[:n] = c_unidad
    A, lb = np.zeros((2 * n * S + 1, N)), np.zeros(2 * n * S + 1)
    ub = np.full(2 * n * S + 1, np.inf)
    f = 0
    for i in range(n):
        for s in range(S):
            c[u(i, s)], c[o(i, s)] = c_falta[i] / S, c_sobra[i] / S
            A[f, i], A[f, u(i, s)], lb[f] = cap[i], 1, esc[i, s]; f += 1
            A[f, i], A[f, o(i, s)], lb[f] = -cap[i], 1, -esc[i, s]; f += 1
    A[f, :n], lb[f], ub[f] = peso, -np.inf, limite
    enteros = np.r_[np.ones(n), np.zeros(N - n)]
    bajo = np.r_[np.full(n, minimo), np.zeros(N - n)]
    r = milp(c, constraints=LinearConstraint(A, lb, ub), integrality=enteros,
             bounds=Bounds(bajo, np.inf), options={"time_limit": 10, "mip_rel_gap": 1e-3})
    assert r.x is not None, r.message
    return np.round(r.x[:n]).astype(int)

def escenarios(fila_pred, errores, series):
    q = np.linspace(0.02, 0.98, 25)            # 25 cuantiles del error de validación
    return np.array([np.maximum(0, fila_pred[s] + np.quantile(errores[s], q)) for s in series])

def costo(q, real, cap, c_unidad, c_falta, c_sobra):
    servicio = q * cap
    return float(np.sum(c_unidad * q + c_falta * np.maximum(real - servicio, 0) + c_sobra * np.maximum(servicio - real, 0)))

def recortar(q, peso, limite, minimo):
    """Ajusta una regla simple para que respete las mismas restricciones."""
    q = np.maximum(q, minimo).astype(int)
    while np.dot(q, peso) > limite:
        q[np.argmax(q - minimo)] -= 1
    return q

def comparar_politicas(pred, errores, series, serie, valor, p):
    filas, detalle = {}, []
    real = pred.pivot(index="fecha", columns=serie, values=valor)[series]
    punto = pred.pivot(index="fecha", columns=serie, values="pred")[series]
    antes = pred.pivot(index="fecha", columns=serie, values="lag7")[series]
    cap, cu, cf, cs, peso = p["cap"], p["c_unidad"], p["c_falta"], p["c_sobra"], p["peso"]
    for dia in real.index:
        d = real.loc[dia].to_numpy()
        decisiones = {
            "repetir semana pasada": recortar(np.ceil(antes.loc[dia].to_numpy() / cap), peso, p["limite"], p["minimo"]),
            "pronóstico puntual": recortar(np.ceil(punto.loc[dia].to_numpy() / cap), peso, p["limite"], p["minimo"]),
            "escenarios + optimización": optimizar(escenarios(punto.loc[dia], errores, series), cap, cu, cf, cs, peso, p["limite"], p["minimo"])}
        for nombre, q in decisiones.items():
            detalle.append({"fecha": dia, "politica": nombre, "costo": costo(q, d, cap, cu, cf, cs),
                            "sin_atender": float(np.sum(np.maximum(d - q * cap, 0))), "demanda": float(d.sum())})
    det = pd.DataFrame(detalle)
    res = det.groupby("politica")[["costo", "sin_atender", "demanda"]].sum()
    res["nivel_servicio"] = 1 - res.sin_atender / res.demanda
    return res[["costo", "sin_atender", "nivel_servicio"]].sort_values("costo"), det
`;

/* ---------- Reglas, parámetros y métricas de cada sector ---------- */
const RETAIL = `
ventas = pd.read_csv("pf_ventas.csv", parse_dates=["fecha"])
prod = pd.read_csv("pf_productos.csv")
series = list(prod.producto)
pred, errores, resumen = pronosticar(ventas, "producto", "unidades", "promo")
p = dict(cap=np.ones(5), c_unidad=np.zeros(5), c_falta=prod.margen.to_numpy(float),
         c_sobra=prod.costo_sobrante.to_numpy(float), peso=prod.volumen_l.to_numpy(float),
         limite=650, minimo=0)          # 650 litros de refrigeración por día (supuesto)
`;
const URGENCIAS = `
urg = pd.read_csv("pf_urgencias.csv", parse_dates=["fecha"])
series = ["manana", "tarde", "noche"]
pred, errores, resumen = pronosticar(urg, "franja", "llegadas", "brote")
p = dict(cap=np.full(3, 5.0),                    # pacientes por profesional y turno (supuesto)
         c_unidad=np.full(3, 400_000.0),         # costo de un profesional-turno (supuesto)
         c_falta=np.full(3, 250_000.0),          # penalización por paciente sin atender (supuesto)
         c_sobra=np.zeros(3), peso=np.ones(3),
         limite=32, minimo=3)                    # máximo diario y mínimo por turno (supuesto)
`;

const datos = `import pandas as pd

for archivo, serie, valor in [("pf_ventas.csv", "producto", "unidades"), ("pf_urgencias.csv", "franja", "llegadas")]:
    d = pd.read_csv(archivo, parse_dates=["fecha"])
    print(f"\\n{archivo}: {len(d)} filas, {d.fecha.min().date()} a {d.fecha.max().date()}")
    print("duplicados fecha-serie:", d.duplicated(["fecha", serie]).sum(), " faltantes:", int(d.isna().sum().sum()))
    dias = d.groupby(serie).fecha.nunique()
    print("días sin registro por serie:", ((d.fecha.max() - d.fecha.min()).days + 1 - dias).to_dict())
    print(d.groupby(serie)[valor].describe().round(1))
    if "quiebre" in d:
        print("días con quiebre (venta censurada):", d.quiebre.sum())
        print((d.groupby(["producto", "quiebre"]).unidades.mean().unstack()).round(1))
`;
const eda = `import pandas as pd
import matplotlib.pyplot as plt

v = pd.read_csv("pf_ventas.csv", parse_dates=["fecha"]).query("quiebre == 0")
u = pd.read_csv("pf_urgencias.csv", parse_dates=["fecha"])
corte = v.fecha.max() - pd.Timedelta(days=56)          # la prueba no se mira
v, u = v[v.fecha <= corte], u[u.fecha <= corte]

print("efecto aparente de la promoción:")
print(v.groupby(["producto", "promo"]).unidades.mean().unstack().round(1))
print("\\nllegadas medias con y sin brote:")
print(u.groupby(["franja", "brote"]).llegadas.mean().unstack().round(1))

fig, (a, b) = plt.subplots(2, 1, figsize=(7, 6))
v.groupby(v.fecha.dt.dayofweek).unidades.mean().plot.bar(ax=a, color="#2a78d6", title="Unidades medias por día (0 = lunes)")
u.groupby("fecha").llegadas.sum().rolling(7).mean().plot(ax=b, color="#2a78d6", title="Urgencias: media móvil de 7 días")
plt.tight_layout(); plt.show()
`;
const pronostico = PRONOSTICO + `
import matplotlib.pyplot as plt

ventas = pd.read_csv("pf_ventas.csv", parse_dates=["fecha"])
pred, errores, resumen = pronosticar(ventas, "producto", "unidades", "promo")
print(resumen.round(2).to_string(index=False))

s = pred[pred.producto == "pan"]
plt.fill_between(s.fecha, s.pred + np.quantile(errores["pan"], .1), s.pred + np.quantile(errores["pan"], .9), alpha=.25, label="intervalo 80 %")
plt.plot(s.fecha, s.pred, label="pronóstico"); plt.plot(s.fecha, s.unidades, ".", color="#444", label="real")
plt.legend(); plt.xticks(rotation=45); plt.title("Pan: periodo de prueba"); plt.tight_layout(); plt.show()
`;
const optimizacion = PRONOSTICO + OPTIMIZADOR + RETAIL + `
# Una decisión: el primer sábado del periodo de prueba
dia = pred.fecha[pred.fecha.dt.dayofweek == 5].iloc[0]
punto = pred[pred.fecha == dia].set_index("producto").pred
for limite in (2000, p["limite"], 500):
    q = optimizar(escenarios(punto, errores, series), p["cap"], p["c_unidad"], p["c_falta"], p["c_sobra"], p["peso"], limite)
    print(f"\\ncapacidad {limite} L -> usados {np.dot(q, p['peso']):.0f} L")
    print(pd.DataFrame({"pronóstico": punto[series].round(0), "pedido": q,
                        "razón_crítica": (p["c_falta"] / (p["c_falta"] + p["c_sobra"])).round(2)}, index=series))
`;
const simulacion = PRONOSTICO + OPTIMIZADOR + RETAIL + `
res, det = comparar_politicas(pred, errores, series, "producto", "unidades", p)
print("Comercio: 56 días de prueba")
print(res.round(3).to_string())

import matplotlib.pyplot as plt
det.pivot(index="fecha", columns="politica", values="costo").cumsum().plot(title="Costo acumulado (COP)")
plt.xlabel(""); plt.tight_layout(); plt.show()
`;
const sector2 = PRONOSTICO + OPTIMIZADOR + URGENCIAS + `
print(resumen.round(2).to_string(index=False))
res, det = comparar_politicas(pred, errores, series, "franja", "llegadas", p)
print("\\nUrgencias: 56 días de prueba")
print(res.round(3).to_string())
`;
const estres = PRONOSTICO + OPTIMIZADOR + URGENCIAS + `
import time
punto = pred[pred.fecha == pred.fecha.iloc[0]].set_index("franja").pred
base = escenarios(punto, errores, series)
filas = []
for demanda in (1.0, 1.3):
    for penal in (150_000, 250_000, 600_000):
        for limite in (32, 40):
            t0 = time.perf_counter()
            q = optimizar(base * demanda, p["cap"], p["c_unidad"], np.full(3, float(penal)), p["c_sobra"], p["peso"], limite, p["minimo"])
            esperado = np.maximum(base * demanda - (q * p["cap"])[:, None], 0).mean(axis=1).sum()
            filas.append((demanda, penal, limite, *q, int(q.sum()), round(esperado, 1), round(1000 * (time.perf_counter() - t0))))
print(pd.DataFrame(filas, columns=["demanda", "penaliz", "máximo", *series, "total", "sin_atender_esp", "ms"]).to_string(index=False))
`;

const paso = (id, titulo, antes, pregunta) => ({ id, titulo, html: `${antes}<div data-editor="${id}"></div>${campo(id, pregunta)}` });
const codigos = { datos, eda, pronostico, optimizacion, simulacion, sector2, estres };

window.TEMAS.PF = {
  titulo: "Proyecto final: decidir bajo incertidumbre", sesion: "Proyecto final", tiempo: "25–35 h", nivel: "Avanzado",
  proposito: "Unir pronóstico, incertidumbre, optimización y simulación, aplicarlos a comercio y adaptarlos a urgencias.",
  resultado: "Un prototipo con componentes comunes y reglas sectoriales, comparado con políticas simples, con riesgos, costos y documentación.",
  herramientas: "Editor Python integrado (pandas, scikit-learn, SciPy, matplotlib)",
  entrega: ["problema", "datos", "eda", "pronostico", "optimizacion", "simulacion", "sector2", "estres", "arquitectura", "riesgos", "decision", "documentacion"],
  nombres: ["Objetivos y requisitos", "Datos y calidad", "Exploración", "Pronóstico", "Optimización", "Simulación comercio", "Adaptación a urgencias", "Sensibilidad", "Componentes y reutilización", "Riesgos y costos", "Recomendación", "Documentación"],
  editores: Object.fromEntries(Object.entries(codigos).map(([k, codigo]) => [k, { lenguaje: "python", codigo }])),
  pasos: [
    { id: "problema", titulo: "Problema", html: `
      <div class="cita">«¿Cuánto pedimos mañana? ¿Cuántas personas programamos? Hoy se decide repitiendo la semana pasada.»<small>Dos organizaciones ficticias: un comercio y un servicio de urgencias</small></div>
      <p><b>Problema transversal:</b> asignar un recurso limitado antes de conocer la demanda.</p>
      <h4>Alternativas consideradas</h4>
      ${tabla(["Alternativa", "Técnicas", "Por qué no o por qué sí"], [
        ["<b>Pronóstico + optimización</b> (elegida)", "Series, incertidumbre, programación entera, simulación", "Termina en una decisión medible y se traslada bien"],
        ["Fraude en redes", "Grafos, anomalías", "Requiere etiquetas y relaciones más difíciles de simular con realismo"],
        ["Clasificar y enrutar texto", "Lenguaje natural, colas", "Depende de un corpus en español que aquí no hay"],
        ["Mantenimiento + programación", "Supervivencia, asignación", "Se acerca al caso de sensores ya visto en B05-T04"]])}
      ${ficha([["Sector 1", "Comercio: pedido diario de cinco perecederos con capacidad de refrigeración"], ["Sector 2", "Urgencias: profesionales por turno con máximo diario y mínimo por turno"], ["Datos", "Sintéticos, 700 días; los supuestos de costos están declarados en el código"], ["Horizonte", "Se decide con información de 7 días antes"], ["Referencia", "Repetir la semana pasada"], ["Alcance", "Prototipo; no es un sistema en producción ni una guía de dotación clínica"]])}
      <div data-info="pf_flujo"></div>
      ${campo("problema", "Objetivo, requisitos, métrica principal y secundarias, restricciones y criterio para no usar la solución, en cada sector")}` },
    paso("datos", "Datos y calidad", `<p><b>Fuentes:</b> pf_ventas.csv, pf_productos.csv y pf_urgencias.csv, generados para este proyecto. Para replicarlo con datos reales, documenta fuente, licencia y fecha.</p>`, "¿Qué es un quiebre y cómo afecta a la demanda observada? ¿Qué más verificarías antes de confiar en estos datos?"),
    paso("eda", "Exploración", "", "Tres hipótesis con su límite. ¿Se sabe con 7 días de anticipación que habrá brote?"),
    paso("pronostico", "Pronóstico", `<p>Se comparan tres métodos. El modelo se elige en <b>validación</b> y la prueba se mira una sola vez. La incertidumbre sale de los errores de validación.</p><div class="aviso">Anota antes qué método esperas que gane.</div>`, "¿Ganó el método más complejo? ¿La cobertura se acerca a 80 %? ¿Qué haces si no?"),
    paso("optimizacion", "Optimización", `<p>Variables: <b>q<sub>i</sub></b> entero (unidades o profesionales). Se minimiza el costo esperado sobre escenarios:</p><p><code>min Σ c<sub>i</sub>q<sub>i</sub> + (1/S) Σ (cf<sub>i</sub>·faltante + cs<sub>i</sub>·sobrante)</code>, sujeto a <code>Σ peso<sub>i</sub>q<sub>i</sub> ≤ límite</code> y <code>q<sub>i</sub> ≥ mínimo</code>.</p>`, "Explica con la razón crítica por qué se pide por encima o por debajo del pronóstico. ¿Qué producto se sacrifica cuando falta capacidad?"),
    paso("simulacion", "Comercio", `<p>Cada política decide día a día y luego se revela la demanda. Todas respetan las mismas restricciones.</p>`, "¿Cuánto ahorra la optimización y qué pasa con el nivel de servicio? ¿Cuánto del ahorro viene del pronóstico y cuánto de la optimización?"),
    paso("sector2", "Urgencias", `<p>Mismos componentes; cambian datos, parámetros, restricciones y el significado de la métrica.</p>`, "¿Qué cambió en el código y qué no? ¿Es aceptable tratar a un paciente sin atender como un costo en pesos?"),
    paso("estres", "Sensibilidad", `<p>Se altera la demanda, la penalización y el máximo de profesionales.</p>`, "¿Qué supuesto cambia más la decisión? ¿Quién debería fijarlo?"),
    { id: "arquitectura", titulo: "Arquitectura y riesgos", html: `
      ${tabla(["Componente", "Común", "Propio del sector"], [
        ["Datos", "Validación, variables sin información futura", "Censura por quiebre; aviso de brote"],
        ["Pronóstico", "Selección en validación, escenarios", "Series y variable externa"],
        ["Decisión", "Optimizador entero", "Costos, capacidad, mínimos"],
        ["Métricas", "Costo simulado y nivel de servicio", "Desperdicio; pacientes sin atender y tiempo de espera"],
        ["Gobierno", "Versiones, monitoreo, reversión", "Responsable, norma aplicable y revisión humana"]])}
      ${campo("arquitectura", "¿Qué reutilizarías en un tercer sector y qué habría que rehacer? Dibuja el flujo de ejecución semanal y cómo escalaría a 2.000 productos")}
      ${campo("riesgos", "Riesgos, equidad, privacidad, costo de construir y mantener, monitoreo y plan de reversión")}` },
    { id: "cierre", titulo: "Decisión y documentación", html: `
      <p class="nota">Lo que este prototipo <b>no</b> modela: inventario que pasa de un día a otro, tiempos de entrega del proveedor, colas entre turnos, gravedad de los pacientes ni el efecto de la falta de producto sobre ventas futuras.</p>
      ${campo("decision", "Recomendación por sector: usar, pilotar o descartar, con el diseño del piloto y su grupo de comparación")}
      ${campo("documentacion", "README de tu solución: cómo reproducirla, supuestos, límites y siguiente mejora")}` },
    { id: "entrega", titulo: "Entrega", html: `
      <h4>Criterios esenciales</h4><ol><li>Objetivo, restricciones y métrica definidos antes de ejecutar.</li><li>Calidad de datos y censura tratadas.</li><li>Pronóstico comparado con una referencia, con incertidumbre.</li><li>Optimización formulada y explicada con tus palabras.</li><li>Comparación de políticas con las mismas restricciones.</li><li>Segundo sector con componentes comunes separados.</li><li>Una mejora propia probada en al menos un editor.</li><li>Riesgos, límites y documentación reproducible.</li></ol>
      <p class="nota">Se aprueba sin refuerzo con al menos 7 de 8 (criterio del 80 %). La demostración es tuya: ejecutar el código dado no la sustituye.</p>
      <button class="btn" data-copiar="PF">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ]
};
Graficos.INFO.pf_flujo = () => Graficos.fig("Del dato a la decisión", "Cada flecha se evalúa por separado", `<div class="flujo"><span>Datos</span><span>Pronóstico</span><span>Escenarios</span><span>Optimización</span><span>Simulación</span><span>Seguimiento ↺</span></div>`);
})();
