/* Proyecto integrador del Bloque 2. */
(function () {
const campo = (id, texto) => `<label class="campo" for="${id}"><span>${texto}</span><textarea id="${id}" data-r></textarea></label>`;
const ficha = n => `<dl class="ficha">${n.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>`;

const perfil = `import json
import pandas as pd

ventas = pd.read_csv("ventas_crudas.csv", dtype="string")
crm = pd.read_csv("clientes_crm.txt", sep="|", dtype="string")
catalogo = pd.json_normalize(json.load(open("catalogo.json", encoding="utf-8"))["productos"])

for nombre, t in (("ventas", ventas), ("crm", crm), ("catalogo", catalogo)):
    print(f"== {nombre}: {len(t)} filas, {t.shape[1]} columnas")
    print(t.head(3).to_string(index=False))
    print("vacíos:", int(t.isna().sum().sum()), " duplicados exactos:", int(t.duplicated().sum()), "\\n")
print("ciudades escritas:", sorted(crm.ciudad.unique()))
`;

const integrar = `import json, sqlite3, unicodedata
import pandas as pd

ventas = pd.read_csv("ventas_crudas.csv", dtype="string")
crm = pd.read_csv("clientes_crm.txt", sep="|", dtype="string")
catalogo = pd.json_normalize(json.load(open("catalogo.json", encoding="utf-8"))["productos"])

def normalizar(t):
    return unicodedata.normalize("NFD", t.strip().lower()).encode("ascii", "ignore").decode().title()
crm["ciudad"] = crm.ciudad.map(normalizar)

v = ventas.copy()
v["cantidad_n"] = pd.to_numeric(v.cantidad, errors="coerce")
v["fecha_n"] = pd.to_datetime(v.fecha, format="%Y-%m-%d", errors="coerce")

reglas = {                      # una regla por fila: verdadera = rechazar
    "duplicado":          v.duplicated(subset=list(ventas.columns)),
    "cantidad_invalida":  ~(v.cantidad_n > 0).fillna(False),
    "fecha_invalida":     v.fecha_n.isna(),
    "cliente_inexistente": ~v.cliente_id.isin(crm.cliente_id),
    "producto_inexistente": ~v.producto_id.isin(catalogo.id),
}
motivos = pd.DataFrame(reglas).astype(bool)
malas = motivos.any(axis=1)
rechazos = ventas[malas].assign(motivo=motivos[malas].apply(lambda f: ", ".join(f.index[f]), axis=1))
limpias = (v[~malas]
           .merge(crm, on="cliente_id", validate="many_to_one")
           .merge(catalogo, left_on="producto_id", right_on="id", validate="many_to_one"))
limpias["total"] = limpias.cantidad_n * limpias["precio.valor"]

print(rechazos.to_string(index=False))
# Reconciliación: nada se pierde sin explicación
assert len(ventas) == len(limpias) + len(rechazos)
print(f"\\nentradas {len(ventas)} = limpias {len(limpias)} + rechazadas {len(rechazos)}")
print(limpias.groupby("ciudad").total.sum().astype(int).sort_values(ascending=False))
`;

const pruebas = `import pandas as pd

def reglas(v, clientes, productos):
    """Devuelve el conjunto de motivos de rechazo de una fila (amplíalo)."""
    m = set()
    if not str(v["cantidad"]).isdigit() or int(v["cantidad"]) <= 0:
        m.add("cantidad_invalida")
    if pd.isna(pd.to_datetime(v["fecha"], format="%Y-%m-%d", errors="coerce")):
        m.add("fecha_invalida")
    if v["cliente_id"] not in clientes:
        m.add("cliente_inexistente")
    if v["producto_id"] not in productos:
        m.add("producto_inexistente")
    return m

C, P = {"C01"}, {"P1"}
buena = {"cantidad": "2", "fecha": "2025-03-01", "cliente_id": "C01", "producto_id": "P1"}
casos = [({}, set()), ({"cantidad": "0"}, {"cantidad_invalida"}),
         ({"fecha": "2025-02-31"}, {"fecha_invalida"}), ({"cliente_id": "C99"}, {"cliente_inexistente"})]
for cambio, esperado in casos:
    assert reglas({**buena, **cambio}, C, P) == esperado, cambio
print("Pasan", len(casos), "pruebas. Añade dos casos tuyos.")
`;

window.TEMAS["B02-P"] = {
  titulo: "Proyecto integrador: integrar fuentes heterogéneas", sesion: "Proyecto", tiempo: "6–8 h", nivel: "Intermedio",
  proposito: "Unir un CSV, un JSON y un archivo de texto con errores en una sola fuente confiable, con reglas, rechazos explicados y reconciliación.",
  resultado: "Entregar un flujo reproducible que valide, integre y documente lo que rechaza.",
  herramientas: "Editor Python integrado (pandas)",
  entrega: ["negocio", "perfil", "reglas", "resultado", "pruebas", "modelo", "riesgos", "transfer", "conclusion"],
  nombres: ["Contexto y decisión", "Perfil de las fuentes", "Reglas de calidad", "Resultados y reconciliación", "Pruebas", "Modelo de datos", "Riesgos", "Transferencia", "Conclusiones"],
  editores: { perfil: { lenguaje: "python", codigo: perfil }, integrar: { lenguaje: "python", codigo: integrar }, pruebas: { lenguaje: "python", codigo: pruebas } },
  pasos: [
    { id: "problema", titulo: "Problema", html: `
      <div class="cita">«Cada área me da un total de ventas distinto. Quiero un número, y saber qué quedó por fuera.»<small>Gerente de una tienda (escenario ficticio)</small></div>
      ${ficha([["Fuentes", "ventas_crudas.csv, catalogo.json, clientes_crm.txt"], ["Datos", "Sintéticos, con errores sembrados a propósito"], ["Indicadores", "Filas rechazadas por motivo y diferencia de totales"], ["Alcance", "Prototipo local, no un sistema en producción"]])}
      <div data-info="flujoETL"></div>
      ${campo("negocio", "¿Qué decisión depende del total y qué pasa si está mal?")}` },
    { id: "perfil", titulo: "Perfil de fuentes", html: `<div data-editor="perfil"></div>${campo("perfil", "Por fuente: tipo de estructura, claves, problemas que ves")}` },
    { id: "integrar", titulo: "Reglas e integración", html: `
      <div class="aviso">Antes de ejecutar, escribe qué reglas aplicarías.</div>
      ${campo("reglas", "Reglas: campo, condición, qué hacer y quién lo corrige")}
      <div data-editor="integrar"></div>
      ${campo("resultado", "¿Coinciden con tus reglas? ¿Rechazarías o corregirías cada caso? ¿Cuánto cambia el total?")}` },
    { id: "pruebas", titulo: "Pruebas", html: `<p>Una regla sin prueba se rompe sin avisar.</p><div data-editor="pruebas"></div>${campo("pruebas", "Casos que añadiste y qué descubrieron")}` },
    { id: "cierre", titulo: "Modelo y riesgos", html: `
      ${campo("modelo", "Diseña las tablas finales con claves. ¿Qué guardarías en SQL, JSON o Parquet y por qué?")}
      ${campo("riesgos", "Calidad, privacidad, seguridad, costo y mantenimiento")}
      ${campo("transfer", "Adapta el flujo a dos sectores: ¿qué reglas se reutilizan y cuáles cambian?")}
      ${campo("conclusion", "Conclusiones y límites")}` },
    { id: "entrega", titulo: "Entrega", html: `
      <h4>Criterios esenciales</h4><ol><li>Perfil de las tres fuentes.</li><li>Reglas escritas antes de ejecutar.</li><li>Reconciliación que cuadra.</li><li>Al menos una regla o prueba tuya.</li><li>Decisión justificada sobre rechazar o corregir.</li><li>Transferencia a dos sectores.</li></ol>
      <p class="nota">Se avanza sin refuerzo con al menos 5 de 6.</p>
      <button class="btn" data-copiar="B02-P">Copiar mi entrega</button> <span class="nota" data-msg></span>
      <textarea data-salida hidden readonly rows="10" aria-label="Entrega para copiar"></textarea>` }
  ]
};
Graficos.INFO.flujoETL = () => Graficos.fig("Flujo de integración", "Lo rechazado también se conserva", `<div class="flujo"><span>Extraer</span><span>Perfilar</span><span>Validar</span><span>Integrar</span><span>Reconciliar</span><span>Publicar</span></div>`);
})();
