/* Plan de formación (Prompt Maestro V3.0). Para publicar un tema nuevo:
   crear app/temas/<código>.js y agregar su <script> en index.html. */
window.TEMAS = {};

window.PLAN = {
  bloques: [
    { id: "B01", nombre: "Historia de la Ciencia de Datos", carpeta: "01_Historia_Data_Science",
      proyecto: "Investigación y experimentación sobre la evolución de los métodos de datos e IA",
      temas: ["Estadística y probabilidad: los orígenes", "Alan Turing y el nacimiento de la IA", "Big Data y bases de datos",
              "El nacimiento oficial del Data Science", "La revolución del Deep Learning", "La era de la IA Generativa"] },
    { id: "B02", nombre: "Tipos de datos y formatos", carpeta: "02_Tipos_Datos_Formatos",
      proyecto: "Integración, transformación y validación de fuentes heterogéneas",
      temas: ["Datos estructurados y no estructurados", "Datos cuantitativos y cualitativos", "Series de tiempo",
              "Datos geoespaciales", "Formatos: CSV, JSON y Parquet", "Bases de datos: SQL vs. NoSQL"] },
    { id: "B03", nombre: "Roles en el ecosistema de datos", carpeta: "03_Roles_Ecosistema_Datos",
      proyecto: "Solución de datos desde distintas funciones profesionales",
      temas: ["Data Analyst", "Data Scientist", "Data Engineer", "ML Engineer y MLOps",
              "Business Intelligence Analyst", "El stack moderno de herramientas"] },
    { id: "B04", nombre: "Ciclo de vida de un proyecto", carpeta: "04_Ciclo_Vida_Proyectos",
      proyecto: "Solución analítica desde el problema hasta el prototipo y su monitoreo",
      temas: ["Definición del problema de negocio", "Recolección de datos", "Limpieza y preparación de datos",
              "Análisis Exploratorio de Datos (EDA)", "Modelado y evaluación", "Despliegue y monitoreo"] },
    { id: "B05", nombre: "Data Science en la industria", carpeta: "05_Data_Science_Industria",
      proyecto: "Aplicaciones analíticas con comparación multisectorial",
      temas: ["Finanzas y banca", "Salud y medicina", "Retail y e-commerce", "Manufactura e industria",
              "Marketing digital", "Sector público y educación"] }
  ],
  fases: [
    ["0", "Entorno y diagnóstico breve"], ["1", "Bloque 1 y su proyecto"], ["2", "Bloque 2: datos, formatos y SQL"],
    ["3", "Bloque 3: experiencias de roles"], ["4", "Bloque 4: solución de extremo a extremo"],
    ["5", "Bloque 5: casos industriales"], ["6", "Proyecto final en dos industrias"],
    ["7", "Consolidación del portafolio"], ["8", "Profundización posterior"]
  ],
  alcance: [["30", "temas"], ["90", "ejemplos resueltos"], ["30", "laboratorios"], ["180", "ejercicios"],
            ["300", "preguntas"], ["6", "proyectos principales"]],
  banco: ["Predicción de demanda", "Detección de anomalías", "Gestión de riesgos", "Segmentación de clientes",
    "Optimización de recursos", "Inteligencia de negocios", "Pronóstico de series de tiempo", "Análisis documental con IA",
    "Medición de desempeño e impacto", "Mantenimiento predictivo", "Recomendación", "Optimización de precios",
    "Análisis geoespacial", "Control de calidad", "Simulación de escenarios", "Optimización de inventarios",
    "Predicción de abandono", "Analítica de sostenibilidad", "Detección de fraude", "Gestión inteligente de datos"],
  sectores: ["Finanzas y banca", "Mercados financieros", "Seguros", "Salud y medicina", "Manufactura", "Retail",
    "Comercio electrónico", "Energía", "Servicios públicos", "Telecomunicaciones", "Transporte", "Logística",
    "Agricultura", "Agroindustria", "Marketing y publicidad", "Recursos humanos", "Educación", "Sector público",
    "Medio ambiente", "Sostenibilidad", "Turismo y hotelería", "Construcción", "Infraestructura", "Ciberseguridad",
    "Tecnología y software", "Investigación científica", "Bienes raíces", "Minería"],
  ciclo: ["Problema", "Demostración", "Fundamento", "Reproducción", "Modificación", "Reto autónomo",
          "Validación", "Transferencia", "Reflexión"]
};
