'use client';

import Link from 'next/link';

export default function Arquitectura() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-teal-500 selection:text-slate-950 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        
        {/* ENCABEZADO */}
        <header className="border-b border-slate-800 pb-6">
          <Link href="/" className="text-xs font-bold text-teal-400 uppercase tracking-widest hover:text-teal-300 transition-colors flex items-center gap-1 mb-4">
            ← Volver al Optimizador
          </Link>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-400 to-emerald-400 mb-3">
            Documentación Técnica y Arquitectura
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Un desglose detallado de las decisiones de ingeniería, patrones y stack tecnológico utilizados para construir este optimizador de CVs automatizado tolerante a fallos.
          </p>
        </header>

        {/* SECCIÓN 1: EL DESAFÍO Y LA SOLUCIÓN */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            <span className="text-teal-400">01.</span> El Desafío de Ingeniería
          </h2>
          <p className="text-sm sm:text-base text-slate-300 text-justify leading-relaxed">
            El desarrollo de herramientas que consumen portales de empleo e interactúan con Modelos de Lenguaje (LLMs) presenta tres barreras críticas: el bloqueo anti-bots de plataformas como LinkedIn o Indeed, el límite de tiempo de ejecución (Timeout de 10s) en entornos Serverless como Vercel Free, y la volatilidad/saturación de las APIs públicas de Inteligencia Artificial (Errores 503).
          </p>
        </section>

        {/* SECCIÓN 2: ARQUITECTURA DE SOFTWARE */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            <span className="text-teal-400">02.</span> Flujo de Datos e Infraestructura Decoupled
          </h2>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 font-mono text-xs sm:text-sm text-slate-300 overflow-x-auto leading-relaxed shadow-lg">
            {`[ Cliente / Navegador ]
     │
     ├── 1. Carga PDF en Cliente ➔ Extrae texto puro mediante Web Workers locales
     ├── 2. Envía Payload { urlVacante, textoCV } vía HTTP POST
     └── 6. Renderiza Dashboard Estratégico + Estilos Inyectados para Impresión Nativa (window.print)
     │
     ▼
[ Next.js API Route (Vercel Serverless Function) ]
     │
     ├── 3. Proxy de Extracción: Delega a Jina AI Reader (Evita bloqueos 403 / IP Blacklisting)
     ├── 4. Valida Esquema Estricto JSON (Estructuración nativa vía SDK @google/genai)
     └── 5. Middleware de Resiliencia: Circuit Breaker / Retraso Temporal para ráfagas 503
     │
     ▼
[ Google Gemini API (gemini-2.5-flash) ]
     └── Procesa Contexto Cruzado Cruzando Oferta vs CV ➔ Retorna Structured Output Seguro`}
          </div>
        </section>

        {/* SECCIÓN 3: COMPONENTES CORE Y DECISIONES TÉCNICAS */}
        <section className="space-y-6">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            <span className="text-teal-400">03.</span> Decisiones de Diseño y Stack Tecnológico
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-2">Next.js App Router & Serverless</h3>
              <p className="text-xs text-slate-300 leading-relaxed text-justify">
                Utilizado para unificar el Frontend y el Backend en una sola pieza de despliegue. Los Route Handlers manejan el cómputo de la API en funciones serverless aisladas, ocultando las llaves privadas del lado del servidor y optimizando los Cold Starts.
              </p>
            </div>

            <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-2">Client-Side PDF Parsing (Zero-Server Footprint)</h3>
              <p className="text-xs text-slate-300 leading-relaxed text-justify">
                En lugar de subir binarios pesados al backend gastando ancho de banda, la aplicación utiliza <code className="text-teal-300 font-mono">pdfjs-dist</code> mediante **importación dinámica**. El PDF se procesa página por página mediante hilos concurrentes en el navegador del cliente.
              </p>
            </div>

            <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-2">Structured Outputs via SDK @google/genai</h3>
              <p className="text-xs text-slate-300 leading-relaxed text-justify">
                Se implementa el nuevo SDK de Google definiendo un esquema de datos rígido (<code className="text-teal-300 font-mono">Type.OBJECT</code>). Esto obliga matemáticamente a Gemini a retornar un JSON perfectamente tipado, eliminando la necesidad de parseos inestables con expresiones regulares.
              </p>
            </div>

            <div className="bg-slate-900/50 p-5 rounded-xl border border-slate-800">
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-400 mb-2">Estrategia de Tolerancia a Fallos (503)</h3>
              <p className="text-xs text-slate-300 leading-relaxed text-justify">
                El backend incluye un envoltorio <code className="text-teal-300 font-mono">try/catch</code> inteligente. Al detectar un error por saturación de cuota gratuita global, ejecuta un retroceso, congela el hilo por 1500ms para saltarse la ráfaga de congestión y reintenta de forma automática garantizando alta disponibilidad.
              </p>
            </div>

          </div>
        </section>

        {/* SECCIÓN 4: UX Y RENDIMIENTO */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-200 flex items-center gap-2">
            <span className="text-teal-400">04.</span> Optimización de Interfaz e Impresión Nativa
          </h2>
          <p className="text-sm text-slate-300 text-justify leading-relaxed">
            La interfaz separa conceptualmente el feedback explicativo de la hoja del CV final. Para evitar dependencias masivas del lado del servidor (como Puppeteer o servidores de renderizado HTML-to-PDF que rompen los límites de peso de Vercel), la exportación se gestiona a través de la API nativa de impresión del navegador. Mediante directivas CSS avanzadas de medios (<code className="text-teal-300 font-mono">@media print</code>), se inyectan estilos tipográficos puros, rompiendo contenedores web y ocultando el dashboard interactivo de manera automática en el archivo descargado.
          </p>
        </section>

        {/* PIE DE PÁGINA */}
        <footer className="text-center pt-8 border-t border-slate-800 text-xs text-slate-500">
          Diseñado e Implementado como Proyecto de Ingeniería de Software Backend/Full-Stack.
        </footer>

      </div>
    </main>
  );
}