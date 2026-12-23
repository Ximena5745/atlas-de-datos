crearTema("B03-T04", {
proposito: "Vivir el trabajo de ML Engineer: llevar un modelo a un servicio confiable, versionado, probado y vigilado.",
resultado: "Empaquetar un modelo con contrato de entrada, registrar su versión y detectar deriva.",
tiempo: "5 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python con scikit-learn",
previos: "el modelo de abandono de B03-T02.",
reto: { cita: "«El modelo funcionaba en el portátil de quien lo creó. En producción da números raros.»", quien: "Líder de tecnología",
  html: `<p>Datos <b>simulados</b>: <b>abandono.csv</b> para entrenar y <b>abandono_nuevo.csv</b>, clientes posteriores.</p>`,
  pregunta: "Haz una lista de causas posibles. ¿Cómo comprobarías cada una?" },
ejemplos: [
  { titulo: "Básico: guardar el modelo con su ficha", html: `
    <p><b>Problema:</b> saber qué modelo está corriendo. <b>Método:</b> serializar el modelo y registrar versión, datos, variables y métrica; una huella identifica los datos usados.</p>
    <p><b>Seguridad:</b> nunca cargues un <code>pickle</code> de origen desconocido: puede ejecutar código.</p>`,
    codigo: `import hashlib, json, pickle
import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("abandono.csv")
variables = ["antiguedad_meses", "reclamos", "uso_horas"]
modelo = LogisticRegression(max_iter=1000).fit(d[variables], d.abandono)

binario = pickle.dumps(modelo)
ficha = {"version": "1.0.0", "variables": variables, "filas": len(d),
         "huella_datos": hashlib.sha256(open("abandono.csv", "rb").read()).hexdigest()[:12],
         "tasa_entrenamiento": round(float(d.abandono.mean()), 3)}
print(json.dumps(ficha, indent=1))
copia = pickle.loads(binario)
assert (copia.predict(d[variables]) == modelo.predict(d[variables])).all()
print("el modelo recuperado predice igual;", len(binario), "bytes")
` },
  { titulo: "Técnico: contrato de entrada y pruebas", html: `
    <p><b>Problema:</b> que un dato imposible no produzca una predicción. <b>Método:</b> validar tipos y rangos antes de predecir y probar el contrato. En un servicio real esta función se expone como API.</p>
    <p><b>Alternativa:</b> procesar por lotes cada noche si no se necesita respuesta inmediata.</p>`,
    codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("abandono.csv")
V = ["antiguedad_meses", "reclamos", "uso_horas"]
modelo = LogisticRegression(max_iter=1000).fit(d[V], d.abandono)
RANGOS = {"antiguedad_meses": (0, 600), "reclamos": (0, 100), "uso_horas": (0, 744)}

def predecir(entrada):
    for campo, (minimo, maximo) in RANGOS.items():
        v = entrada.get(campo)
        if not isinstance(v, (int, float)) or not minimo <= v <= maximo:
            return {"ok": False, "error": f"{campo} inválido: {v!r}"}
    p = modelo.predict_proba(pd.DataFrame([entrada])[V])[0, 1]
    return {"ok": True, "version": "1.0.0", "riesgo": round(float(p), 3)}

for caso in ({"antiguedad_meses": 3, "reclamos": 4, "uso_horas": 10},
             {"antiguedad_meses": -1, "reclamos": 0, "uso_horas": 10},
             {"antiguedad_meses": 3, "reclamos": "dos", "uso_horas": 10}):
    print(predecir(caso))
` },
  { titulo: "Profesional multisectorial: medir la deriva", html: `
    <p><b>Problema:</b> los datos cambian con el tiempo. <b>Sector:</b> suscripciones (transferible a sensores industriales o crédito). <b>Método:</b> índice de estabilidad poblacional (PSI) por variable.</p>
    <div class="formula">PSI = Σ (pᵃ − pᵇ) · ln(pᵃ / pᵇ)</div>
    <p><b>Guía habitual, no ley:</b> menos de 0,1 estable; de 0,1 a 0,25 revisar; más de 0,25 cambio grande. La deriva de entradas no prueba que el modelo falle.</p>`,
    codigo: `import numpy as np
import pandas as pd

base, nuevo = pd.read_csv("abandono.csv"), pd.read_csv("abandono_nuevo.csv")

def psi(a, b, cortes=5):
    bordes = np.unique(np.quantile(a, np.linspace(0, 1, cortes + 1)))
    bordes[0], bordes[-1] = -np.inf, np.inf
    pa = np.histogram(a, bordes)[0] / len(a) + 1e-4
    pb = np.histogram(b, bordes)[0] / len(b) + 1e-4
    return float(((pb - pa) * np.log(pb / pa)).sum())

for v in ["antiguedad_meses", "reclamos", "uso_horas"]:
    print(f"{v:18s} PSI={psi(base[v], nuevo[v]):.3f}  media {base[v].mean():.1f} -> {nuevo[v].mean():.1f}")
` }
],
fundamentos: `
<p>El <b>ML Engineer</b> convierte un modelo en un sistema que funciona. <b>MLOps</b> aplica prácticas de ingeniería y operación a ese sistema: versiones de código, datos y modelo; pruebas; despliegue; monitoreo y reentrenamiento.</p>
<div data-info="mlops"></div>
<p><b>Sesgo entrenamiento-servicio:</b> calcular una variable distinto al entrenar y al predecir. Se evita compartiendo la misma transformación.</p>
<p><b>Despliegue prudente:</b> modo sombra (predice sin decidir), canario (una parte pequeña) y plan de reversa.</p>
<p><b>Se vigila:</b> servicio (latencia, errores), datos (rangos, deriva) y resultados (métrica cuando llega la etiqueta real, que puede tardar meses).</p>`,
historia: `<div data-info="lineaML"></div>
<div class="tarjeta"><h4>Referencia central: deuda técnica en aprendizaje automático</h4><p>Sculley y colegas (2015) argumentan que estos sistemas acumulan costos ocultos: dependencias de datos, ciclos de retroalimentación, consumidores no declarados y cambios del mundo externo. <b>Lección:</b> el modelo es una parte pequeña del sistema.</p></div>
<p class="nota">Fuente: Sculley, D. et al. (2015). Hidden technical debt in machine learning systems. <i>Advances in NIPS 28</i>, 2503–2511 (<a href="https://proceedings.neurips.cc/paper/2015/file/86df7dcfd896fcaf2674f757a2463eba-Paper.pdf" target="_blank" rel="noopener">PDF</a>); revisé el resumen, no el texto completo.</p>`,
lab: {
  ficha: [["Objetivo", "Comparar el desempeño en datos nuevos y decidir si reentrenar"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Datasets", "abandono.csv y abandono_nuevo.csv. Simulados"], ["Instalación", "Ninguna"], ["Resultado esperado", "Cambian las entradas y la tasa, pero la capacidad de ordenar no empeora: la deriva sola no indica fallo"], ["Errores frecuentes", "Reentrenar automáticamente sin validar la versión nueva"]],
  html: `<p><b>Experimentos:</b> cambia la regla de decisión; entrena con ambos conjuntos y evalúa en una parte reservada del nuevo. <b>Transferencia:</b> demanda tras un cambio de precios.</p>`,
  codigo: `import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, brier_score_loss

base, nuevo = pd.read_csv("abandono.csv"), pd.read_csv("abandono_nuevo.csv")
V = ["antiguedad_meses", "reclamos", "uso_horas"]
m = LogisticRegression(max_iter=1000).fit(base[V], base.abandono)

for nombre, d in (("base", base), ("nuevo", nuevo)):
    p = m.predict_proba(d[V])[:, 1]
    print(f"{nombre:6s} tasa real {d.abandono.mean():.3f}  predicha {p.mean():.3f}  "
          f"AUC {roc_auc_score(d.abandono, p):.3f}  Brier {brier_score_loss(d.abandono, p):.3f}")

disparadores = {"cambio_tasa": abs(nuevo.abandono.mean() - base.abandono.mean()) > 0.1}
print("revisar el modelo:", any(disparadores.values()), disparadores)
`, pregunta: "¿Reentrenarías? Escribe la regla que activaría la revisión y quién decide." },
ejercicios: [
["Qué se versiona", "conceptual", "baja", 10, "Seguros", "Lograr reproducibilidad", "Enumera todo lo que hace falta para reproducir una predicción de hace seis meses.", "Ninguno", "Papel", "Justifica cada elemento", "Lista", "Código, datos, modelo y entorno", "¿Y las librerías?", "Versionar solo el código"],
["Lote o API", "comparativo", "media", 15, "Salud", "Elegir despliegue", "Compara para priorizar pacientes al ingreso y para planear turnos semanales.", "Los dos casos", "Papel", "Incluye qué pasa si falla", "Comparación", "Respaldo ante caída", "¿Quién espera la respuesta?", "API para todo"],
["Amplía el contrato", "práctico guiado", "media", 25, "Manufactura", "Probar entradas", "Añade el plan como entrada permitida y escribe cinco pruebas, incluidas faltantes.", "Ejemplo 2", "Editor", "Las pruebas usan assert", "Código", "Cinco casos pasan", "Prueba None y campos ausentes", "Probar solo entradas válidas"],
["Deriva sembrada", "práctico autónomo", "media-alta", 35, "Energía", "Detectar cambios", "Genera un cambio solo en una variable y comprueba que tu alerta lo señale sin avisar de las otras.", "Simulados tuyos", "Python", "Semilla fija", "Código y resultado", "Una sola alerta", "Usa la función psi", "Umbral ajustado al resultado"],
["Plan de despliegue", "caso empresarial", "alta", 45, "Banca", "Planear operación", "Define sombra, canario, métricas de parada, reversa y responsables.", "Supuestos declarados", "Libre", "Reversa en minutos", "Plan de dos páginas", "Criterios medibles", "Decide antes qué te haría detenerte", "Sin plan de reversa"],
["Servicio con monitoreo", "desafío integrador", "alta", 90, "Logística", "Integrar en Colab", "Empaqueta un modelo, expón una función o API local, registra predicciones y genera un informe de deriva.", "abandono o público", "Python", "Sin datos personales en registros", "Repositorio", "Pruebas y registro verificables", "Registra versión con cada predicción", "Guardar entradas sensibles"]
],
mc: [
["El sesgo entrenamiento-servicio ocurre cuando…", ["El modelo es grande", "Las variables se calculan distinto en cada lugar", "Hay muchos usuarios", "Se usa SQL"]],
["El modo sombra…", ["Decide por todos", "Apaga el modelo", "Predice sin afectar decisiones", "Cifra datos"]],
["Cargar un pickle desconocido es…", ["Riesgoso porque puede ejecutar código", "Inofensivo", "Obligatorio", "Más rápido"]],
["La deriva de datos significa que…", ["El modelo está roto seguro", "Se perdió el archivo", "Hay duplicados", "Cambió la distribución de entradas"]],
["Antes de reemplazar el modelo actual conviene…", ["Borrar el anterior", "Compararlos y conservar reversa", "Probar solo en entrenamiento", "Esperar una queja"]]
],
abiertas: ["¿Por qué un buen modelo puede fallar en producción?", "Diseña el registro mínimo de una predicción.", "¿Qué harías mientras la etiqueta real aún no llega?"],
criticas: ["«Reentrenar cada noche resuelve la deriva». Analízalo.", "Un modelo de priorización se cae un viernes. ¿Qué debió estar previsto?"],
infografias: {
  mlops: () => Graficos.fig("Ciclo MLOps", "Un ciclo, no una línea", `<div class="flujo"><span>Datos</span><span>Entrenar</span><span>Validar</span><span>Registrar</span><span>Desplegar</span><span>Vigilar</span><span>Reentrenar</span></div>`),
  lineaML: () => Graficos.linea("Del cuaderno al servicio", "Hitos de referencia", [["2009", "DevOps", "Desarrollo y operación trabajan juntos."], ["2015", "Deuda técnica en ML", "Sculley y colegas describen los costos ocultos."], ["2018+", "MLOps", "Registros de modelos, pipelines y monitoreo."]])
}
});
