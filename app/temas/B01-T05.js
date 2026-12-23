crearTema("B01-T05", {
proposito: "Entender qué es una red neuronal, cómo aprende ajustando pesos y por qué el aprendizaje profundo despegó en la década de 2010.",
resultado: "Entrenar un perceptrón y una red pequeña, explicar el descenso de gradiente y detectar sobreajuste.",
tiempo: "5–6 h en varias sesiones", nivel: "Intermedio", herramientas: "Editor Python integrado (numpy)",
previos: "recta y error (B01-T04), multiplicar y sumar listas. La derivada se introduce aquí como «cuánto cambia el error al mover un peso».",
reto: {
  cita: "«Revisamos piezas a ojo para encontrar rayones. ¿Puede una máquina aprender a verlos sin que describamos qué es un rayón?»", quien: "Jefe de calidad de una planta",
  html: `<p>Imagina imágenes de 5×5 píxeles: unas tienen una línea oscura y otras solo ruido.</p>`,
  pregunta: "¿Qué regla escribirías? ¿Qué pasaría si el rayón cambia de posición o de forma?" },
ejemplos: [
  { titulo: "Básico: un perceptrón aprende AND y fracasa con XOR", html: `
    <p><b>Problema:</b> separar dos clases. <b>Variables:</b> dos entradas 0/1 y una salida. <b>Método:</b> sumar entradas ponderadas y corregir los pesos cuando falla.</p>
    <div class="formula">salida = 1 si w₁x₁ + w₂x₂ + b &gt; 0 &nbsp;·&nbsp; w ← w + η·(real − salida)·x</div>
    <p><b>Símbolos:</b> w pesos, b sesgo, η tasa de aprendizaje. <b>Resultado:</b> aprende AND (4/4) y nunca logra XOR, porque ninguna recta separa sus clases. <b>Limitación:</b> una sola capa. <b>Alternativa:</b> añadir una capa oculta.</p>`,
    codigo: `datos = [(0, 0), (0, 1), (1, 0), (1, 1)]

def entrenar(salidas, epocas=25, eta=0.1):
    w1 = w2 = b = 0.0
    for _ in range(epocas):
        for (x1, x2), real in zip(datos, salidas):
            pred = int(w1 * x1 + w2 * x2 + b > 0)
            error = real - pred
            w1 += eta * error * x1
            w2 += eta * error * x2
            b += eta * error
    aciertos = sum(int(w1 * x1 + w2 * x2 + b > 0) == r for (x1, x2), r in zip(datos, salidas))
    return aciertos, round(w1, 2), round(w2, 2), round(b, 2)

print("AND (aciertos, w1, w2, b):", entrenar([0, 0, 0, 1]))
print("XOR (aciertos, w1, w2, b):", entrenar([0, 1, 1, 0]))
` },
  { titulo: "Técnico: una capa oculta y retropropagación resuelven XOR", html: `
    <p><b>Problema:</b> XOR. <b>Método:</b> red 2-4-1 con activación sigmoide, entrenada por descenso de gradiente. La <b>retropropagación</b> aplica la regla de la cadena para repartir el error entre los pesos.</p>
    <p><b>Validación:</b> la pérdida debe bajar y las cuatro salidas quedar del lado correcto de 0,5. <b>Limitación:</b> depende de la inicialización; con otra semilla puede tardar más. <b>Alternativa:</b> otras activaciones, como ReLU.</p>`,
    codigo: `import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], float)
y = np.array([[0], [1], [1], [0]], float)
rng = np.random.default_rng(3)
W1, b1 = rng.normal(0, 1, (2, 4)), np.zeros(4)
W2, b2 = rng.normal(0, 1, (4, 1)), np.zeros(1)
sig = lambda z: 1 / (1 + np.exp(-z))

for paso in range(5001):
    h = sig(X @ W1 + b1)              # hacia adelante
    p = sig(h @ W2 + b2)
    d2 = (p - y) * p * (1 - p)        # hacia atrás
    d1 = (d2 @ W2.T) * h * (1 - h)
    W2 -= 1.0 * h.T @ d2; b2 -= 1.0 * d2.sum(0)
    W1 -= 1.0 * X.T @ d1; b1 -= 1.0 * d1.sum(0)
    if paso % 1000 == 0:
        print(f"paso {paso:5d}  pérdida {((p - y) ** 2).mean():.4f}")

print("salidas:", p.ravel().round(2))
` },
  { titulo: "Profesional multisectorial: detectar rayones en imágenes", html: `
    <p><b>Problema:</b> clasificar piezas. <b>Sector:</b> manufactura (transferible a radiografías o cultivos). <b>Datos:</b> imágenes <b>sintéticas</b> de 5×5 generadas por el programa. <b>Método:</b> una neurona con salida de probabilidad (regresión logística) sobre los píxeles.</p>
    <p><b>Validación:</b> exactitud en imágenes no vistas. <b>Interpretación:</b> funciona con rayones verticales en columnas conocidas. <b>Límite:</b> no generaliza por sí sola a rayones horizontales; pruébalo. <b>Alternativa:</b> redes convolucionales, que reutilizan el mismo detector en toda la imagen.</p>`,
    codigo: `import numpy as np
rng = np.random.default_rng(0)

def generar(n):
    X = rng.random((n, 5, 5)) * 0.4
    y = rng.integers(0, 2, n)
    for i in np.where(y == 1)[0]:
        X[i, :, rng.integers(0, 5)] += 0.6      # rayón vertical
    return X, y

def rasgos(X):   # media por columna y su máximo
    col = X.mean(axis=1)
    return np.c_[col.max(1), col.max(1) - col.min(1), np.ones(len(X))]

Xe, ye = generar(400); Xp, yp = generar(200)
w = np.zeros(3)
for _ in range(3000):
    p = 1 / (1 + np.exp(-rasgos(Xe) @ w))
    w -= 1.0 * rasgos(Xe).T @ (p - ye) / len(ye)

pred = (rasgos(Xp) @ w > 0).astype(int)
print("exactitud en imágenes nuevas:", (pred == yp).mean())
print("rayones no detectados:", int(((pred == 0) & (yp == 1)).sum()))
` }
],
fundamentos: `
<p>Una <b>neurona artificial</b> calcula una suma ponderada y le aplica una función de activación. Una <b>red</b> encadena capas; «profunda» significa varias capas que construyen representaciones cada vez más abstractas.</p>
<div data-info="red"></div>
<p><b>Entrenar</b> es buscar pesos que reduzcan una función de pérdida. El <b>gradiente</b> indica hacia dónde sube; se avanza en sentido contrario.</p>
<div class="formula">w ← w − η · ∂L/∂w</div>
<p><b>Ejemplo manual:</b> L = (w·x − y)² con w = 0,5, x = 2, y = 3. El gradiente es 2(w·x − y)·x = −8. Con η = 0,1, el nuevo w es 1,3 y la pérdida baja de 4 a 0,16. <b>Sensibilidad:</b> con η = 0,5 el paso se pasa de largo (w = 4,5 y la pérdida sube a 36).</p>
<p>El <b>sobreajuste</b> ocurre cuando la red memoriza el entrenamiento y falla con datos nuevos. Se vigila separando validación y se combate con más datos, regularización o detener a tiempo.</p>
<p>El auge de los años 2010 combinó grandes conjuntos etiquetados, procesadores gráficos (GPU) y mejoras de algoritmos. <b>Evítalo</b> si tienes pocos datos tabulares, necesitas explicar cada decisión o un modelo simple rinde igual. <b>Riesgos:</b> sesgo, opacidad y consumo de cómputo.</p>`,
historia: `<div data-info="lineaDL"></div>
<div class="tarjeta"><h4>Caso real: AlexNet en ImageNet (2012)</h4><p><b>Problema:</b> clasificar imágenes en 1000 categorías. <b>Método:</b> red convolucional entrenada en GPU. <b>Resultado documentado:</b> error top-5 de 15,3 % frente a 26,2 % del segundo lugar. <b>Lección:</b> datos, cómputo y arquitectura juntos cambiaron el estado del arte.</p></div>
<div class="aviso"><b>Caso de fallo: Gender Shades.</b> Buolamwini y Gebru (2018) evaluaron clasificadores comerciales de género: el error llegó a 34,7 % en mujeres de piel más oscura y fue como máximo 0,8 % en hombres de piel más clara. Un promedio global puede ocultar fallos graves en un grupo.</div>
<p class="nota">Fuentes: LeCun, Y., Bengio, Y. y Hinton, G. (2015). Deep learning. <i>Nature, 521</i>, 436–444 (<a href="https://doi.org/10.1038/nature14539" target="_blank" rel="noopener">DOI</a>). Buolamwini y Gebru (2018), <i>PMLR, 81</i>, 77–91 (<a href="https://proceedings.mlr.press/v81/buolamwini18a.html" target="_blank" rel="noopener">texto</a>). Rumelhart, Hinton y Williams (1986), <i>Nature, 323</i>, 533–536. La cifra de AlexNet y los hitos anteriores provienen de resúmenes secundarios. La retropropagación tuvo antecedentes previos a 1986.</p>`,
lab: {
  ficha: [["Objetivo", "Ver el sobreajuste al variar el tamaño de la red"], ["Dificultad y tiempo", "Media-alta · 60 min"], ["Dataset", "Dos medias lunas sintéticas con ruido: x1, x2, clase. 60 puntos de entrenamiento y 400 de prueba"], ["Instalación", "Ninguna"], ["Resultado esperado", "Más neuronas mejoran el entrenamiento; la prueba no mejora indefinidamente"], ["Errores frecuentes", "Elegir el tamaño mirando la prueba y reportar esa misma cifra"]],
  html: `<p><b>Experimentos:</b> cambia la lista de neuronas, el ruido (0.25), el número de puntos y los pasos. <b>Transferencia:</b> detectar fraude con dos variables; ¿qué grupo podría quedar mal servido?</p>`,
  codigo: `import numpy as np
import matplotlib.pyplot as plt

def lunas(n, semilla):
    r = np.random.default_rng(semilla)
    c = r.integers(0, 2, n); t = r.random(n) * np.pi
    X = np.c_[np.where(c, 1 - np.cos(t), np.cos(t)), np.where(c, 0.5 - np.sin(t), np.sin(t))]
    return X + r.normal(0, 0.25, X.shape), c.reshape(-1, 1)

Xe, ye = lunas(60, 1); Xp, yp = lunas(400, 2)
sig = lambda z: 1 / (1 + np.exp(-z))

def entrenar(neuronas, pasos=6000, eta=0.5):
    r = np.random.default_rng(0)
    W1, b1 = r.normal(0, 1, (2, neuronas)), np.zeros(neuronas)
    W2, b2 = r.normal(0, 1, (neuronas, 1)), np.zeros(1)
    for _ in range(pasos):
        h = np.tanh(Xe @ W1 + b1); p = sig(h @ W2 + b2)
        d2 = (p - ye) / len(ye); d1 = (d2 @ W2.T) * (1 - h ** 2)
        W2 -= eta * h.T @ d2; b2 -= eta * d2.sum(0)
        W1 -= eta * Xe.T @ d1; b1 -= eta * d1.sum(0)
    return lambda X: sig(np.tanh(X @ W1 + b1) @ W2 + b2) > 0.5

tam = [1, 2, 4, 16, 64]
ent, pru = [], []
for n in tam:
    f = entrenar(n)
    ent.append((f(Xe) == ye).mean()); pru.append((f(Xp) == yp).mean())
    print(f"{n:3d} neuronas  entrenamiento {ent[-1]:.2f}  prueba {pru[-1]:.2f}")

plt.figure(figsize=(7, 3.5))
plt.plot(tam, ent, "o-", color="#2a78d6", label="entrenamiento")
plt.plot(tam, pru, "o-", color="#eb6834", label="prueba")
plt.xscale("log"); plt.xlabel("neuronas ocultas"); plt.ylabel("exactitud"); plt.legend(); plt.show()
`,
  pregunta: "¿Qué tamaño elegirías y con qué datos habría que decidirlo?" },
ejercicios: [
["Piezas de una neurona", "conceptual", "baja", 10, "Tecnología", "Nombrar componentes", "Explica entrada, peso, sesgo y activación con un ejemplo de aprobar un crédito.", "Tus propios ejemplos", "Papel", "Sin fórmulas sin explicar", "Esquema etiquetado", "Cada componente tiene función", "El sesgo mueve el umbral", "Confundir el sesgo de la neurona con el sesgo social"],
["Simple o profundo", "comparativo", "media", 15, "Salud", "Elegir modelo", "Compara regresión logística y red profunda para (a) 500 historias tabulares y (b) 100 000 radiografías.", "Los dos escenarios", "Papel", "Incluye explicabilidad y costo", "Tabla comparativa", "La elección se justifica por datos", "Mira cantidad y tipo de dato", "Creer que más profundo es siempre mejor"],
["Un paso de gradiente", "práctico guiado", "media", 20, "Fundamentos", "Calcular y verificar", "Con w = 1, x = 3, y = 6 y η = 0,05 calcula pérdida, gradiente, nuevo w y nueva pérdida. Verifica en Python.", "Los valores dados", "Papel y Laboratorio", "Muestra cada operación", "Cálculo y código", "La pérdida disminuye", "Gradiente = 2(wx − y)x", "Sumar el gradiente en vez de restarlo"],
["Puerta OR y NAND", "práctico autónomo", "media", 30, "Electrónica", "Entrenar y explicar", "Entrena el perceptrón para OR y NAND; dibuja la recta que separa cada caso.", "Tablas de verdad que escribas", "Editor", "Sin librerías de modelos", "Código, gráfico y explicación", "4/4 aciertos en ambos", "La recta es w1·x1 + w2·x2 + b = 0", "No despejar bien x2"],
["Calidad en planta", "caso empresarial", "media-alta", 45, "Manufactura", "Definir métricas y despliegue", "La planta revisa 10 000 piezas al día y 1 % es defectuosa. Define datos, métrica, umbral, costo de errores y supervisión.", "Supuestos declarados", "Libre", "No usar solo exactitud", "Informe de una página", "Estima falsas alarmas diarias", "99 % de exactitud puede no detectar nada", "Ignorar cambios de luz o cámara"],
["Auditoría por grupos", "desafío integrador", "alta", 60, "Recursos humanos (agregado)", "Medir desigualdad de errores", "Genera datos sintéticos de dos grupos con distinta cantidad de ejemplos, entrena un clasificador y compara errores por grupo. Propón y prueba una mitigación.", "Sintéticos y documentados", "numpy", "Sin datos personales reales", "Notebook con conclusiones", "Error por grupo antes y después", "Reduce los datos de un grupo para provocar el efecto", "Reportar solo el promedio"]
],
mc: [
["Un perceptrón de una capa no puede resolver…", ["AND", "OR", "XOR", "NOT"]],
["El descenso de gradiente actualiza los pesos…", ["En la dirección que reduce la pérdida", "Al azar siempre", "Solo una vez", "Sin usar el error"]],
["La retropropagación sirve para…", ["Guardar la red", "Calcular cuánto contribuye cada peso al error", "Etiquetar datos", "Comprimir imágenes"]],
["Alta exactitud en entrenamiento y baja en prueba indica…", ["Subajuste", "Fuga de memoria", "Un buen modelo", "Sobreajuste"]],
["Gender Shades mostró que…", ["Las redes no sirven", "El promedio puede ocultar errores muy distintos entre grupos", "Las GPU causan sesgo", "La exactitud basta"]]
],
abiertas: ["Explica por qué una capa oculta permite resolver XOR.", "¿Qué pasa si la tasa de aprendizaje es demasiado grande o demasiado pequeña?", "¿Qué tres factores impulsaron el auge del aprendizaje profundo?"],
criticas: ["«La red acierta 98 %, así que está lista para producción». ¿Qué preguntarías?", "¿Cuándo es éticamente problemático usar un modelo que no puede explicar su decisión?"],
infografias: {
  red: () => Graficos.fig("Una red neuronal pequeña", "Entradas, capa oculta y salida", `<svg viewBox="0 0 420 180" role="img" aria-label="Red de dos entradas, tres neuronas ocultas y una salida" style="max-width:520px">${[60, 120].flatMap(a => [30, 90, 150].map(b => `<line x1="60" y1="${a}" x2="210" y2="${b}" stroke="var(--bd)" stroke-width="2"/>`)).join("")}${[30, 90, 150].map(b => `<line x1="210" y1="${b}" x2="360" y2="90" stroke="var(--bd)" stroke-width="2"/>`).join("")}${[60, 120].map(a => `<circle cx="60" cy="${a}" r="16" fill="var(--s1)"/>`).join("")}${[30, 90, 150].map(b => `<circle cx="210" cy="${b}" r="16" fill="var(--ac)"/>`).join("")}<circle cx="360" cy="90" r="16" fill="var(--s2)"/><text x="60" y="160" text-anchor="middle">entradas</text><text x="210" y="178" text-anchor="middle">capa oculta</text><text x="360" y="130" text-anchor="middle">salida</text></svg>`),
  lineaDL: () => Graficos.linea("Del perceptrón al aprendizaje profundo", "Hitos seleccionados", [
    ["1958", "Perceptrón", "Rosenblatt publica su modelo que aprende a clasificar."],
    ["1969", "Límites", "Minsky y Papert analizan lo que un perceptrón simple no puede hacer."],
    ["1986", "Retropropagación", "Rumelhart, Hinton y Williams muestran que redes con capas aprenden representaciones."],
    ["2012", "AlexNet", "Salto de resultados en ImageNet."],
    ["2015", "Síntesis", "LeCun, Bengio y Hinton revisan el campo.", "https://doi.org/10.1038/nature14539", "Nature"]])
}
});
