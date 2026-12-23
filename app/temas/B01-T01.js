/* Contenido del tema B01-T01. Los ids de las respuestas (r0, r1, a1…) no deben cambiar:
   con ellos se guarda lo que el estudiante ya escribió. */
(function () {
const campo = (id, texto, extra = "") =>
  `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r ${extra}></textarea></label>`;
const tabla = (cab, fila, nombreCab, nombreFila) =>
  `<div class="scroll"><table class="datos"><tr><th>${nombreCab}</th>${cab.map(c => `<td>${c}</td>`).join("")}</tr>
   <tr><th>${nombreFila}</th>${fila.map(c => `<td>${c}</td>`).join("")}</tr></table></div>`;

const demo = `import csv, statistics
import matplotlib.pyplot as plt

with open("ventas_tienda.csv", encoding="utf-8") as f:
    ventas = [int(fila["ventas_miles_cop"]) for fila in csv.DictReader(f)]

media = sum(ventas) / len(ventas)
mediana = statistics.median(ventas)
print("media  :", round(media, 2))
print("mediana:", mediana)

plt.figure(figsize=(7, 3.5))
plt.bar(range(1, len(ventas) + 1), ventas, color="#2a78d6")
plt.axhline(media, color="#eb6834", label="media")
plt.axhline(mediana, color="#0b0b0b", linestyle="--", label="mediana")
plt.xlabel("Día"); plt.ylabel("Miles de COP"); plt.legend()
plt.show()
`;

const practica = `import statistics

espera_min = [18, 25, 22, 31, 19, 27, 24, 95, 21, 28]

n = ___                     # cuántos pacientes hay
media = ___                 # suma dividida entre n (usa sum y n)
ordenados = ___             # la lista de menor a mayor
mediana = ___               # con n par: promedio de los dos valores centrales
                            # ojo: en Python las posiciones empiezan en 0

print("n =", n)
print("media =", round(media, 2))
print("ordenados =", ordenados)
print("mediana =", mediana)

# Comprobación automática contra la librería estándar
assert abs(media - statistics.mean(espera_min)) < 1e-9, "Revisa la media"
assert mediana == statistics.median(espera_min), "Revisa la mediana"
print("Todo coincide")
`;

const sql = `-- La tabla ventas_tienda se crea a partir del CSV
SELECT COUNT(*) AS dias,
       SUM(ventas_miles_cop) AS total,
       ROUND(AVG(ventas_miles_cop), 2) AS media
FROM ventas_tienda;
`;

window.TEMAS["B01-T01"] = {
  sesion: "Sesión 1",
  proposito: "Aprender a resumir un conjunto de datos, saber cuándo el resumen engaña y entender de dónde viene esta forma de pensar.",
  resultado: "Calcular media y mediana a mano y en Python, y justificar cuál comunicar ante un valor extremo.",
  tiempo: "45–60 min", nivel: "Desde cero",
  herramientas: "Editor integrado (Python y SQL), papel o calculadora",
  entrega: ["r0", "r1", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "d1", "d2"],
  nombres: ["Reto inicial", "Simulador", "a) Unidad y variable", "b) Media", "c) Mediana", "d) Notas sobre el código",
            "e) 95 por 250", "f) Informe", "g) Graunt y límites", "Experiencia con Python", "Estadística, Excel, SQL"],
  editorEntrega: "practica",
  pasos: [
    { id: "reto", titulo: "Reto inicial", html: `
      <div class="cita">«¿Cuánto vendo en un día normal? Quiero usar esa cifra para decidir cuánto inventario pedir.»
        <small>Dueña de una tienda</small></div>
      <p>Estas son sus ventas de 9 días, en miles de pesos colombianos:</p>
      ${tabla([1,2,3,4,5,6,7,8,9], [120,135,128,142,131,138,125,133,610], "Día", "Ventas")}
      <p class="nota">Datos <b>sintéticos</b>, creados para este curso. El día 9 representa un pedido corporativo único.</p>
      ${campo("r0", "Antes de calcular nada: ¿qué cifra le dirías y por qué?")}` },

    { id: "demo", titulo: "Demostración", html: `
      <p><b>Ejemplo resuelto básico.</b> Sector: comercio minorista. Unidad de análisis: un día de operación. Variable: ventas diarias (cuantitativa). Método: comparar dos medidas de tendencia central.</p>
      <div class="rejilla dos">
        <div class="tarjeta"><span class="num">1</span><h4>Media: repartir el total por igual</h4>
          <p>120+135+128+142+131+138+125+133+610 = <b>1662</b><br>1662 / 9 = <b class="c-media">184,67</b></p></div>
        <div class="tarjeta"><span class="num">2</span><h4>Mediana: el valor del centro</h4>
          <p class="fichas"><i>120</i><i>125</i><i>128</i><i>131</i><i class="centro">133</i><i>135</i><i>138</i><i>142</i><i>610</i></p>
          <p>Con 9 datos, el central es el 5.º: <b>133</b>.</p></div>
      </div>
      <h4>3. Ejecútalo y modifícalo</h4>
      <div data-editor="demo"></div>
      <h4>4. Interpretación, límites y alternativas</h4>
      <p><b>Validación:</b> 8 de 9 días venden menos que la media. Una cifra que casi ningún día alcanza no describe un día normal.</p>
      <p><b>Interpretación:</b> para planear un día habitual, 133 es la mejor referencia. La media responde otra pregunta: media × días = ingreso total.</p>
      <p><b>Límites:</b> 9 días no muestran estacionalidad ni tendencia. <b>Alternativas:</b> reportar aparte los pedidos corporativos o usar una media recortada.</p>
      <div class="aviso">Un valor extremo <b>no es automáticamente un error</b>. Antes de quitarlo, pregunta qué lo produjo.</div>` },

    { id: "fundamentos", titulo: "Fundamentos", html: `
      <p>La <b>estadística descriptiva</b> resume los datos que tienes. La <b>inferencia</b> usa esos datos para afirmar algo sobre lo que no observaste, con incertidumbre. La <b>probabilidad</b> es el lenguaje matemático de esa incertidumbre.</p>
      <div data-info="poblacion"></div>
      <div class="rejilla dos">
        <div class="tarjeta"><h4>Media aritmética</h4><div class="formula">x̄ = (x₁ + x₂ + … + xₙ) / n</div>
          <p>x̄: media · xᵢ: cada observación · n: cantidad. Mismas unidades que los datos. Requiere que sumar tenga sentido. Los extremos la arrastran.</p></div>
        <div class="tarjeta"><h4>Mediana</h4><div class="formula">n impar: posición (n+1)/2<br>n par: promedio de n/2 y n/2+1</div>
          <p>Siempre con datos ordenados. Deja la mitad a cada lado. Resiste los extremos, pero ignora cuánto miden.</p></div>
      </div>
      <p><b>Moda:</b> el valor más repetido; sirve también para categorías. <b>Rango:</b> máximo − mínimo; depende solo de dos datos.</p>
      <div data-info="centro"></div>` },

    { id: "experimenta", titulo: "Experimenta", html: `
      <p>Predice antes de mover: <i>si el día 9 sube de 610 a 1000, ¿cuál de las dos medidas cambia?</i></p>
      <div data-simulador></div>
      ${campo("r1", "¿Qué observaste con el día 9 en 100, 134 y 1000? ¿Se cumplió tu predicción?")}` },

    { id: "historia", titulo: "Historia", html: `
      <p>Condensar registros en pocas cifras para decidir es antiguo. La probabilidad nació en buena parte de preguntas sobre juegos; la estadística, de registros sobre poblaciones. Con el tiempo se unieron.</p>
      <div data-info="linea"></div>
      <p class="nota">Fechas y enlaces contrastados por búsqueda web, sin lectura completa de cada fuente. Galton también promovió la eugenesia: sus aportes técnicos no validan esas ideas.</p>` },

    { id: "practica", titulo: "Práctica guiada", html: `
      <p><b>Sector salud.</b> Una jefa de urgencias quiere informar cuánto espera un paciente. Minutos de espera de 10 pacientes (datos <b>sintéticos</b>):</p>
      ${tabla([1,2,3,4,5,6,7,8,9,10], [18,25,22,31,19,27,24,95,21,28], "Paciente", "Minutos")}
      <h4>Primero a mano</h4>
      ${campo("a1", "a) Unidad de análisis, variable, tipo y unidad de medida")}
      ${campo("a2", "b) Suma, n y media (muestra la operación)")}
      ${campo("a3", "c) Lista ordenada y mediana (n es par)")}
      <h4>Después en Python: completa cada ___ y ejecuta</h4>
      <div data-editor="practica"></div>
      ${campo("a4", "d) Notas o dudas sobre el código (el código y su salida se adjuntan solos)")}
      <h4>Experimenta e interpreta</h4>
      ${campo("a5", "e) Cambia el 95 por 250. ¿Qué cambió, cuánto y por qué?")}
      ${campo("a6", "f) ¿Qué le informarías a la jefa de urgencias y qué harías con la espera de 95 minutos?")}
      ${campo("a7", "g) ¿En qué se parece tu tabla a los registros que analizó Graunt, y qué no puedes concluir con 10 pacientes?")}
      <h4>El mismo resumen en SQL (opcional)</h4>
      <div data-editor="sql"></div>` },

    { id: "entrega", titulo: "Entrega", html: `
      <h4>Diagnóstico breve, para ajustar el ritmo</h4>
      <label class="campo" for="d1"><span>Tu experiencia con Python</span><select id="d1" data-r><option value="">Elige…</option><option>Nunca he programado</option><option>He ejecutado código de otros</option><option>Escribo scripts sencillos</option><option>Programo con soltura</option></select></label>
      ${campo("d2", "Tu experiencia con estadística y con Excel o SQL")}
      <button class="btn" data-copiar="B01-T01">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="8" aria-label="Entrega para copiar"></textarea>
      <p class="nota">Pégala en el chat para revisarla. Para avanzar sin refuerzo se requiere cumplir al menos el 80 % de lo esencial: clasificar la variable, calcular media y mediana, ejecutar el código y justificar la medida elegida.</p>
      <div class="aviso"><b>Se desarrolla según tus resultados:</b> dispersión, probabilidad con simulación, ejemplos técnico y profesional, laboratorio, ejercicios E01–E06, reto autónomo y evaluación.</div>` }
  ],
  editores: {
    demo: { lenguaje: "python", codigo: demo },
    practica: { lenguaje: "python", codigo: practica },
    sql: { lenguaje: "sql", codigo: sql }
  }
};
})();
