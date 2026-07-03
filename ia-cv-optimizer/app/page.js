'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  // Estados para el formulario
  const [urlVacante, setUrlVacante] = useState('');
  const [textoCV, setTextoCV] = useState('');
  const [nombreArchivo, setNombreArchivo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  
  // Estado para almacenar la respuesta estructurada de la API
  const [resultado, setResultado] = useState(null);

  // Función para extraer texto de un archivo PDF subido
  const manejarSubidaPDF = async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    
    if (archivo.type !== 'application/pdf') {
      setError('Por favor, sube un archivo en formato PDF válido.');
      return;
    }

    setNombreArchivo(archivo.name);
    setError(null);
    setCargando(true);

    try {
      // Importación dinámica para evitar errores de servidor (SSR)
      const pdfjsLib = await import('pdfjs-dist');
      
      // Carga el worker local desde node_modules usando la URL del módulo
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.mjs',
        import.meta.url
      ).toString();

      const arrayBuffer = await archivo.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let textoExtraido = '';

      // Iteramos página por página del PDF para extraer los bloques de texto
      for (let i = 1; i <= pdf.numPages; i++) {
        const pagina = await pdf.getPage(i);
        const contenidoTexto = await pagina.getTextContent();
        const textoPagina = contenidoTexto.items.map((item) => item.str).join(' ');
        textoExtraido += textoPagina + '\n';
      }

      if (!textoExtraido.trim()) {
        throw new Error('El PDF parece estar vacío o escaneado como imagen. Asegúrate de que contenga texto seleccionable.');
      }

      setTextoCV(textoExtraido);
    } catch (err) {
      console.error(err);
      setError('Error al leer el archivo PDF: ' + err.message);
      setNombreArchivo('');
    } finally {
      setCargando(false);
    }
  };

  const manejarEnvio = async (e) => {
    if (e) e.preventDefault();
    if (!textoCV) {
      setError('Por favor, sube primero tu CV en formato PDF.');
      return;
    }

    setCargando(true);
    setError(null);
    setResultado(null);

    try {
      const respuesta = await fetch('/api/optimizar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ urlVacante, textoCV }),
      });

      const datos = await respuesta.json();

      if (!datos.éxito) {
        throw new Error(datos.error || 'Ocurrió un error al procesar la solicitud.');
      }

      setResultado(datos.datos);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const descargarPDF = () => {
    const tituloOriginal = document.title;
    document.title = `CV_${resultado?.cv?.nombreCompleto?.replace(/\s+/g, '_')}_Optimizado`;
    window.print();
    document.title = tituloOriginal;
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-teal-500 selection:text-slate-950">
      
      {/* SECCIÓN DE ENTRADA Y FORMULARIO (Se oculta por completo al imprimir) */}
      <div className="max-w-4xl mx-auto px-4 py-12 print:hidden relative">
        
        {/* ENLACE SUPERIOR DERECHO PARA EL PORTFOLIO */}
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <Link 
            href="/arquitectura" 
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-bold tracking-wide text-teal-400 hover:bg-slate-800 hover:border-teal-500/30 transition-all shadow-md shadow-black/40"
          >
            <span>🏗️</span> Ver Arquitectura
          </Link>
        </div>

        <header className="text-center mb-12 pt-8 sm:pt-4">
          <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-400 mb-3">
            AI CV Optimizer & Coach
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
            Pega el enlace de la vacante, sube tu **CV en PDF** y deja que la IA adapte tu perfil para filtros ATS y reclutadores humanos en segundos.
          </p>
        </header>

        <div className="space-y-6 bg-slate-900/50 p-6 sm:p-8 rounded-2xl border border-slate-800 backdrop-blur-sm shadow-xl">
          <div>
            <label htmlFor="url" className="block text-xs font-semibold uppercase tracking-wider text-teal-400 mb-2">
              Enlace de la Oferta de Trabajo
            </label>
            <input
              id="url"
              type="url"
              required
              placeholder="https://www.linkedin.com/jobs/view/..."
              value={urlVacante}
              onChange={(e) => setUrlVacante(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-teal-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-teal-400 mb-2">
              Tu CV Actual (Archivo PDF)
            </label>
            <div className="relative border-2 border-dashed border-slate-800 hover:border-teal-500/50 rounded-xl p-6 text-center transition-colors bg-slate-950/40">
              <input
                id="file-upload"
                type="file"
                accept=".pdf"
                onChange={manejarSubidaPDF}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="space-y-1">
                <span className="text-2xl block">📄</span>
                <p className="text-sm text-slate-300 font-medium">
                  {nombreArchivo ? (
                    <span className="text-teal-400 font-semibold">Cargado: {nombreArchivo}</span>
                  ) : (
                    "Haz clic para seleccionar o arrastra tu archivo PDF aquí"
                  )}
                </p>
                <p className="text-xs text-slate-500">Solo archivos .pdf admitidos</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => manejarEnvio(e)}
            disabled={cargando || !textoCV || !urlVacante}
            className="w-full bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-lg shadow-teal-500/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {cargando ? (
              <>
                <svg className="animate-spin h-5 w-5 text-slate-950" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Procesando y Analizando...</span>
              </>
            ) : (
              <span>Optimizar Mi CV</span>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-6 bg-rose-950/40 border border-rose-900 text-rose-300 p-4 rounded-xl text-sm">
            ⚠️ <strong>Error:</strong> {error}
          </div>
        )}
      </div>

      {/* SECCIÓN DE RESULTADOS (Dashboard + Hoja de Impresión) */}
      {resultado && (
        <div className="max-w-7xl mx-auto px-4 pb-24 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* COLUMNA 1: DASHBOARD CONTEXTUAL (Se oculta por completo al imprimir) */}
          <div className="lg:col-span-1 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-6 h-fit sticky top-6 print:hidden">
            <div>
              <h2 className="text-xl font-bold text-teal-400 flex items-center gap-2 mb-2">
                <span>🎯</span> Estrategia Aplicada
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Esta es la lógica que usó el reclutador IA para adaptar tu perfil a los requerimientos del puesto.
              </p>
            </div>

            <hr className="border-slate-800" />

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Diagnóstico de la Vacante</h3>
              <p className="text-sm text-slate-300 leading-relaxed bg-slate-950/50 p-3 rounded-xl border border-slate-800/60 font-medium">
                {resultado.analisisEstrategico.resumenEntendimiento}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Habilidades Potenciadas</h3>
              <div className="flex flex-wrap gap-1.5">
                {resultado.analisisEstrategico.skillsDestacadas.map((skill, index) => (
                  <span key={index} className="px-2.5 py-1 bg-emerald-950/60 text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-900/60">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-rose-400 mb-2">Filtro de Ruido (Omitido/Atenuado)</h3>
              <div className="flex flex-wrap gap-1.5">
                {resultado.analisisEstrategico.skillsMinimizadas.map((skill, index) => (
                  <span key={index} className="px-2.5 py-1 bg-rose-950/40 text-rose-300/80 rounded-lg text-xs font-medium border border-rose-900/40 line-through">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
              <h4 className="text-xs font-bold text-teal-500 uppercase tracking-wide mb-1">Nota de Enfoque:</h4>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "{resultado.analisisEstrategico.justificacionCambios}"
              </p>
            </div>

            <button
              onClick={descargarPDF}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              <span>🖨️</span> Descargar / Imprimir PDF
            </button>
          </div>

          {/* COLUMNA 2 y 3: VISTA PREVIA DEL CV IMPRIMIBLE */}
          <div className="lg:col-span-2 w-full max-w-[21cm] mx-auto print:absolute print:left-0 print:top-0 print:w-full">
            <div 
              id="contenedor-hoja-cv" 
              className="bg-white text-slate-900 p-12 sm:p-16 shadow-2xl rounded-sm border border-slate-200 font-sans leading-relaxed print:shadow-none print:border-none print:p-0"
              style={{ minHeight: '29.7cm' }}
            >
              {/* Encabezado del CV */}
              <header className="border-b-2 border-slate-800 pb-6 mb-6 text-center sm:text-left">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 uppercase mb-1">
                  {resultado.cv.nombreCompleto}
                </h1>
                <h2 className="text-lg font-bold text-slate-600 tracking-wide mb-4">
                  {resultado.cv.tituloProfesional}
                </h2>
                <div className="flex flex-wrap justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-slate-600 font-medium">
                  <div>📍 {resultado.cv.contacto.ubicacion}</div>
                  <div>✉️ {resultado.cv.contacto.email}</div>
                  {resultado.cv.contacto.telefono && <div>📞 {resultado.cv.contacto.telefono}</div>}
                  {resultado.cv.contacto.enlaces?.map((enlace, idx) => (
                    <div key={idx}>🔗 {enlace}</div>
                  ))}
                </div>
              </header>

              {/* Perfil Profesional */}
              <section className="mb-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                  Perfil Profesional
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 text-justify leading-relaxed">
                  {resultado.cv.perfilProfesional}
                </p>
              </section>

              {/* Habilidades Clave */}
              <section className="mb-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                  Habilidades y Competencias
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1.5 text-xs sm:text-sm text-slate-700 font-medium">
                  {resultado.cv.habilidadesClave.map((skill, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="text-slate-400 text-[10px]">▪</span> {skill}
                    </div>
                  ))}
                </div>
              </section>

              {/* Experiencia Laboral */}
              <section className="mb-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-3">
                  Experiencia Laboral
                </h3>
                <div className="space-y-5">
                  {resultado.cv.experienciaLaboral.map((exp, idx) => (
                    <div key={idx} className="break-inside-avoid">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                        <h4 className="text-sm font-bold text-slate-900">
                          {exp.puesto} — <span className="font-semibold text-slate-700">{exp.empresa}</span>
                        </h4>
                        <span className="text-xs text-slate-500 font-semibold">{exp.periodo}</span>
                      </div>
                      <ul className="list-disc list-outside pl-4 space-y-1 text-xs sm:text-sm text-slate-700 text-justify">
                        {exp.logrosYResponsabilidades.map((logro, lIdx) => (
                          <li key={lIdx} className="leading-relaxed pl-0.5">
                            {logro}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* Educación */}
              {resultado.cv.educacion && resultado.cv.educacion.length > 0 && (
                <section>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 border-b border-slate-300 pb-1 mb-2">
                    Educación y Formación
                  </h3>
                  <div className="space-y-3">
                    {resultado.cv.educacion.map((edu, idx) => (
                      <div key={idx} className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline text-xs sm:text-sm text-slate-700">
                        <div>
                          <span className="font-bold text-slate-900">{edu.titulo}</span> — <span>{edu.institucion}</span>
                        </div>
                        {edu.periodo && <span className="text-xs text-slate-500 font-semibold">{edu.periodo}</span>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

            </div>
          </div>

        </div>
      )}

      {/* ESTILOS GLOBALES DE IMPRESIÓN ADICIONALES */}
      <style jsx global>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          /* Oculta absolutamente todo excepto la hoja del CV */
          body * {
            visibility: hidden;
          }
          #contenedor-hoja-cv, #contenedor-hoja-cv * {
            visibility: visible;
          }
          #contenedor-hoja-cv {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </main>
  );
}