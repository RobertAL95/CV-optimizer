# CV-optimizer
Un optimizador de cv
# 🎯 AI CV Optimizer & Coach

Una Landing Page inteligente construida con **Next.js** y desplegada en **Vercel** que automatiza la optimización de currículums para vacantes específicas. El sistema extrae los requisitos de una oferta de empleo mediante scraping automatizado, adapta el CV del usuario para maximizar el impacto frente a reclutadores y filtros **ATS**, y ofrece un análisis consultivo detallado sobre la estrategia aplicada.

---

## 🚀 Características Clave

* **Scraping de Vacantes Automatizado:** El usuario solo ingresa la URL de la oferta de trabajo (LinkedIn, portales de empleo, etc.). Se integra con **Jina AI Reader API** para evadir bloqueos anti-bots de forma gratuita y limpia.
* **Optimización Híbrida (ATS + Impacto Humano):** Reescribe el perfil profesional e integra palabras clave críticas de manera orgánica. Estructura la experiencia laboral bajo metodologías orientadas al logro e impacto técnico sin inventar datos falsos.
* **Dashboard de Estrategia Contextual:** No es una caja negra. Explica detalladamente al usuario qué se entendió del puesto, qué habilidades se potenciaron, qué tecnologías secundarias se omitieron para reducir ruido y la justificación de los cambios.
* **Formato Estricto JSON:** Conexión robusta con el LLM que garantiza que los datos lleguen estructurados y listos para ser renderizados de manera impecable en la interfaz.
* **Exportación Limpia a PDF:** Diseñado con estilos CSS específicos para impresión (`@media print`), permitiendo al usuario descargar su CV optimizado de forma nativa desde el navegador con texto indexable.
* **Serverless Optimizada:** Construido para operar 100% en el plan gratuito de Vercel gracias al procesamiento asíncrono y llamadas eficientes.

---

## 🛠️ Stack Tecnológico

* **Framework:** [Next.js 15 (App Router)](https://nextjs.org/)
* **Estilos:** [Tailwind CSS](https://tailwindcss.com/)
* **Inteligencia Artificial:** [Google Gemini API (`gemini-1.5-flash`)](https://ai.google.dev/)
* **SDK Oficial de IA:** `@google/genai` (Estructuración nativa de esquemas JSON)
* **Scraper Extractor:** [Jina AI Reader API](https://jina.ai/reader/)
* **Despliegue / Hosting:** [Vercel](https://vercel.com/)

---

## 🏗️ Arquitectura de la Aplicación

```text
[ Cliente (Navegador) ]
        │
        ├── 1. Envía { urlVacante, textoCV }
        └── 5. Recibe JSON Estructurado ➔ Muestra Dashboard Estratégico y Hoja de CV ➔ Imprime PDF
        │
        ▼
[ Next.js API Route (Vercel Serverless Function) ]
        │
        ├── 2. Extrae texto limpio de la oferta mediante [ Jina AI Reader API ]
        │
        ├── 3. Valida y acopla los contextos en un Prompt estructurado con System Instructions
        │
        ▼
[ Google Gemini API (gemini-1.5-flash) ]
        │
        └── 4. Procesa, optimiza y retorna un único objeto estructurado bajo un esquema estricto (~2 seg)
