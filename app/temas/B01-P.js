/* Proyecto integrador del Bloque 1. */
(function () {
const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

const explorar = `import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits

d = load_digits()
X, y = d.data, d.target
print("imágenes:", X.shape[0], " variables:", X.shape[1])
print("valores:", X.min(), "a", X.max(), " faltantes:", int(np.isnan(X).sum()))
print("por dígito:", np.bincount(y))

fig, ejes = plt.subplots(2, 5, figsize=(7, 3))
for n, ax in enumerate(ejes.flat):
    ax.imshow(d.images[y == n][0], cmap="gray_r"); ax.set_title(n); ax.axis("off")
plt.show()
`;

const experimento = `import time
import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestCentroid, KNeighborsClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

d = load_digits()
Xe, Xp, ye, yp = train_test_split(d.data / 16, d.target, test_size=0.3,
                                  stratify=d.target, random_state=42)

class ReglaTinta:
    """Regla escrita a mano: decide solo por la cantidad de tinta."""
    def fit(self, X, y):
        self.tinta = np.array([X[y == c].sum(1).mean() for c in range(10)])
        return self
    def predict(self, X):
        return np.abs(X.sum(1)[:, None] - self.tinta).argmin(1)

modelos = {
    "1 Regla a mano": ReglaTinta(),
    "2 Centroides (estadística)": NearestCentroid(),
    "3 Regresión logística": LogisticRegression(max_iter=2000),
    "4 Vecinos cercanos": KNeighborsClassifier(3),
    "5 Red neuronal": MLPClassifier((64,), max_iter=600, random_state=0),
}
for nombre, m in modelos.items():
    t = time.perf_counter()
    m.fit(Xe, ye)
    seg = time.perf_counter() - t
    acierto = (m.predict(Xp) == yp).mean()
    print(f"{nombre:28s} exactitud {acierto:.3f}   entrenamiento {seg:.2f} s")
`;

const sensibilidad = `import numpy as np
import matplotlib.pyplot as plt
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestCentroid
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier

d = load_digits()
Xe, Xp, ye, yp = train_test_split(d.data / 16, d.target, test_size=0.3,
                                  stratify=d.target, random_state=42)
tam = [30, 100, 300, 1000]
for nombre, crear, color in (
    ("centroides", NearestCentroid, "#2a78d6"),
    ("logística", lambda: LogisticRegression(max_iter=2000), "#eb6834"),
    ("red", lambda: MLPClassifier((64,), max_iter=600, random_state=0), "#1baf7a")):
    res = []
    for n in tam:
        rep = []
        for semilla in range(3):
            i = np.random.default_rng(semilla).choice(len(Xe), n, replace=False)
            rep.append((crear().fit(Xe[i], ye[i]).predict(Xp) == yp).mean())
        res.append(np.mean(rep))
    print(f"{nombre:11s}", " ".join(f"{n}:{r:.3f}" for n, r in zip(tam, res)))
    plt.plot(tam, res, "o-", label=nombre, color=color)
plt.xscale("log"); plt.xlabel("ejemplos de entrenamiento"); plt.ylabel("exactitud en prueba")
plt.legend(); plt.show()
`;

const robustez = `import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.neighbors import KNeighborsClassifier

d = load_digits()
Xe, Xp, ye, yp = train_test_split(d.data / 16, d.target, test_size=0.3,
                                  stratify=d.target, random_state=42)

def desplazar(X):      # mueve cada imagen un píxel a la derecha
    img = np.roll(X.reshape(-1, 8, 8), 1, axis=2)
    img[:, :, 0] = 0
    return img.reshape(-1, 64)

for m in (LogisticRegression(max_iter=2000), KNeighborsClassifier(3)):
    m.fit(Xe, ye)
    for nombre, X in (("original", Xp), ("desplazada", desplazar(Xp))):
        print(f"{type(m).__name__:22s} {nombre:10s} {(m.predict(X) == yp).mean():.3f}")
`;

const t01 = window.TEMAS;
t01["B01-P"] = {
  titulo: "Proyecto integrador: la evolución de los métodos", sesion: "Proyecto", tiempo: "6–8 h", nivel: "Intermedio",
  proposito: "Comprobar con un experimento propio qué ganó y qué perdió cada generación de métodos, de una regla escrita a una red neuronal.",
  resultado: "Entregar una investigación reproducible con hipótesis, resultados, límites y transferencia.",
  herramientas: "Editor Python integrado (scikit-learn)",
  entrega: ["negocio", "hipotesis", "datos", "resultados", "sensib", "robust", "economia", "riesgos", "transfer", "conclusion"],
  nombres: ["Contexto y usuarios", "Pregunta e hipótesis", "Calidad de datos", "Resultados", "Sensibilidad", "Robustez", "Economía", "Riesgos", "Transferencia", "Conclusiones"],
  editores: {
    explorar: { lenguaje: "python", codigo: explorar }, experimento: { lenguaje: "python", codigo: experimento },
    sensibilidad: { lenguaje: "python", codigo: sensibilidad }, robustez: { lenguaje: "python", codigo: robustez }
  },
  pasos: [
    { id: "problema", titulo: "Problema", html: `
      <div class="cita">«Antes de invertir en IA: ¿cuánto mejora de verdad cada tipo de método para leer dígitos escritos a mano, y a qué costo?»<small>Dirección de operaciones de una empresa de mensajería (escenario ficticio)</small></div>
      ${ficha([["Sector base", "Logística: lectura de códigos manuscritos"], ["Usuarios", "Quienes digitan y corrigen envíos"], ["Objetivo", "Comparar cinco métodos en iguales condiciones"], ["Indicadores", "Exactitud en prueba, tiempo, datos necesarios, explicabilidad"], ["Alcance", "Prototipo de laboratorio, no un sistema en producción"]])}
      <h4>Cómo se conecta con el bloque</h4><div data-info="evolucion"></div>
      ${campo("negocio", "¿Quién usaría el resultado y qué decisión tomaría? ¿Qué cuesta un dígito mal leído?")}` },
    { id: "metodo", titulo: "Antecedentes y método", html: `
      <p>Cada método representa una manera de aprender de datos: reglas escritas, resúmenes por clase (tradición discriminante de Fisher, 1936), modelos lineales, comparación con ejemplos (vecinos cercanos) y redes con retropropagación.</p>
      ${ficha([["Variables de entrada", "64 intensidades de píxel (0 a 16) por imagen"], ["Variable objetivo", "Dígito de 0 a 9"], ["Validación", "70 % entrenamiento, 30 % prueba, estratificado, semilla 42"], ["Supuestos", "La prueba se parece al entrenamiento"], ["Reproducibilidad", "Semillas fijas y código en el proyecto"]])}
      <div class="aviso">Escribe tu hipótesis <b>antes</b> de ejecutar el experimento.</div>
      ${campo("hipotesis", "Pregunta, hipótesis y orden en que esperas que queden los cinco métodos")}` },
    { id: "datos", titulo: "Datos y exploración", html: `
      ${ficha([["Nombre", "Optical Recognition of Handwritten Digits (copia incluida en scikit-learn)"], ["Responsables", "E. Alpaydin y C. Kaynak, repositorio UCI"], ["Enlace", `<a href="https://doi.org/10.24432/C50P49" target="_blank" rel="noopener">doi.org/10.24432/C50P49</a>`], ["Licencia", "CC BY 4.0 según UCI"], ["Formato", "Matriz de 64 columnas y etiqueta"], ["Límites", "Imágenes de 8×8 ya preprocesadas; no representan sobres reales"], ["Privacidad", "Sin datos que identifiquen personas en la tabla"]])}
      <p>La primera ejecución descarga scikit-learn y puede tardar.</p><div data-editor="explorar"></div>
      ${campo("datos", "Registros, balance de clases, faltantes y sesgos posibles (¿quién escribió estos dígitos?)")}` },
    { id: "experimento", titulo: "Experimento", html: `<div data-editor="experimento"></div>
      ${campo("resultados", "Tabla de resultados, comparación con tu hipótesis y explicación de la diferencia")}` },
    { id: "sensibilidad", titulo: "Sensibilidad", html: `<p>¿Cuántos ejemplos necesita cada método?</p><div data-editor="sensibilidad"></div>
      ${campo("sensib", "¿Qué método conviene con 30 ejemplos y con 1000? ¿Por qué?")}
      <p>¿Qué pasa si los datos reales llegan un poco movidos?</p><div data-editor="robustez"></div>
      ${campo("robust", "¿Cuánto cae cada método y qué implica para el despliegue?")}` },
    { id: "impacto", titulo: "Economía, riesgos y transferencia", html: `
      <p>Las cifras de costo que escribas son <b>estimaciones</b>: decláralas como tales y muestra el cálculo.</p>
      ${campo("economia", "Recursos, licencias, operación, mantenimiento y beneficio estimado. ¿Cuándo no se justificaría la red neuronal?")}
      ${campo("riesgos", "Calidad, privacidad, sesgo, explicabilidad, degradación y supervisión humana")}
      ${campo("transfer", "Adáptalo a dos sectores: ¿qué se reutiliza y qué cambia en datos, métrica y costo del error?")}
      ${campo("conclusion", "Conclusión en 10 líneas: ¿qué aportó cada generación y qué no resuelve ninguna?")}` },
    { id: "entrega", titulo: "Entrega", html: `
      <h4>Criterios esenciales</h4>
      <ol><li>Hipótesis escrita antes de los resultados.</li><li>Experimento ejecutado y resultados propios.</li><li>Comparación justa: mismos datos de prueba.</li><li>Al menos un cambio tuyo al código, explicado.</li><li>Límites y riesgos concretos.</li><li>Transferencia a dos sectores.</li></ol>
      <p class="nota">Se avanza sin refuerzo con al menos 5 de 6. Reconocimiento: si eliges hiperparámetros mirando la prueba, tu exactitud final será optimista.</p>
      <button class="btn" data-copiar="B01-P">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ]
};

Graficos.INFO.evolucion = () => Graficos.fig("Cinco generaciones en un mismo experimento", "De escribir la regla a aprenderla",
  `<div class="flujo"><span>Regla a mano</span><span>Resumen estadístico</span><span>Modelo lineal</span><span>Ejemplos cercanos</span><span>Red neuronal</span></div>`);
})();
