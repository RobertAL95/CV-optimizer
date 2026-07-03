import { GoogleGenAI, Type } from '@google/genai';

// Inicializamos el cliente moderno con la API key de tus variables de entorno
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(request) {
  try {
    const { urlVacante, textoCV } = await request.json();

    // Validación básica de entrada
    if (!urlVacante || !textoCV) {
      return Response.json(
        { éxito: false, error: 'Faltan datos requeridos (urlVacante o textoCV).' },
        { status: 400 }
      );
    }

    // 1. Extraer la información de la vacante usando Jina AI para saltarse bloqueos anti-bots
    let textoVacante = "";
    try {
      const jinaResponse = await fetch(`https://r.jina.ai/${encodeURIComponent(urlVacante)}`);
      if (!jinaResponse.ok) throw new Error('Error en la respuesta del lector de Jina AI.');
      textoVacante = await jinaResponse.text();
    } catch (jinaError) {
      console.error('Error con Jina AI:', jinaError);
      return Response.json(
        { éxito: false, error: 'No se pudo extraer la información del enlace de la vacante. Verifica que sea público.' },
        { status: 422 }
      );
    }

    // 2. Definimos el esquema estricto de respuesta (Structured Outputs)
    const esquemaCV = {
      type: Type.OBJECT,
      properties: {
        analisisEstrategico: {
          type: Type.OBJECT,
          properties: {
            resumenEntendimiento: { type: Type.STRING },
            skillsDestacadas: { type: Type.ARRAY, items: { type: Type.STRING } },
            skillsMinimizadas: { type: Type.ARRAY, items: { type: Type.STRING } },
            justificacionCambios: { type: Type.STRING }
          },
          required: ["resumenEntendimiento", "skillsDestacadas", "skillsMinimizadas", "justificacionCambios"]
        },
        cv: {
          type: Type.OBJECT,
          properties: {
            nombreCompleto: { type: Type.STRING },
            tituloProfesional: { type: Type.STRING },
            contacto: {
              type: Type.OBJECT,
              properties: {
                email: { type: Type.STRING },
                telefono: { type: Type.STRING },
                ubicacion: { type: Type.STRING },
                enlaces: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["email", "ubicacion"]
            },
            perfilProfesional: { type: Type.STRING },
            habilidadesClave: { type: Type.ARRAY, items: { type: Type.STRING } },
            experienciaLaboral: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  puesto: { type: Type.STRING },
                  empresa: { type: Type.STRING },
                  periodo: { type: Type.STRING },
                  logrosYResponsabilidades: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["puesto", "empresa", "periodo", "logrosYResponsabilidades"]
              }
            },
            educacion: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  titulo: { type: Type.STRING },
                  institucion: { type: Type.STRING },
                  periodo: { type: Type.STRING }
                },
                required: ["titulo", "institucion"]
              }
            }
          },
          required: ["nombreCompleto", "tituloProfesional", "perfilProfesional", "habilidadesClave", "experienciaLaboral"]
        }
      },
      required: ["analisisEstrategico", "cv"]
    };

    const payloadUnificado = {
      contents: `
        OFERTA DE TRABAJO (INFORMACIÓN EXTRAÍDA):\n${textoVacante}\n\n
        CV ACTUAL DEL CANDIDATO:\n${textoCV}
      `,
      config: {
        systemInstruction: `
          Actúas como un reclutador técnico experto, estratega de talento y optimizador avanzado de CVs para sistemas ATS (Applicant Tracking Systems). 
          Tu objetivo es procesar la oferta de trabajo y el CV provisto para moldear una propuesta única que maximice las probabilidades de contratación, sin mentir.

          INSTRUCCIONES PARA LA SECCIÓN 'analisisEstrategico':
          - resumenEntendimiento: Sintetiza qué busca la vacante y cómo el candidato cumple con el perfil esencial. Mantén un tono consultivo y motivador.
          - skillsDestacadas: Enumera las habilidades específicas del candidato que decidiste poner arriba de todo porque la vacante las demanda explícitamente.
          - skillsMinimizadas: Identifica habilidades, herramientas obsoletas o secundarias presentes en el CV original que decidiste atenuar u omitir porque no aportan valor directo a este puesto en particular y generan ruido visual para los filtros ATS.
          - justificacionCambios: Explica de manera concisa la estrategia de redacción que empleaste (por ejemplo, por qué orientaste las experiencias hacia metodologías ágiles o arquitecturas escalables).

          INSTRUCCIONES PARA LA SECCIÓN 'cv':
          - Redacta el perfil profesional e integra de manera orgánica las palabras clave (keywords) más críticas presentes en la oferta de trabajo.
          - Reestructura los puntos de logros de cada experiencia laboral usando enfoques orientados al impacto (qué se hizo, bajo qué tecnologías/arquitecturas y qué resultado medible o valor técnico aportó).
          - Prohibido inventar datos falsos: No agregues años de experiencia, empresas o certificaciones que el usuario no mencione explícitamente en su CV original. Si la oferta pide un stack que el candidato no domina en absoluto, destaca sus fuertes concurrentes en lugar de inventar.
        `,
        responseMimeType: "application/json",
        responseSchema: esquemaCV
      }
    };

    // 3. Orquestador con Reintento Inteligente y Tolerancia a Fallos de Google
    let response;
    try {
      console.log('Intentando optimización con gemini-2.5-flash...');
      response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        ...payloadUnificado
      });
    } catch (primeroError) {
      const esAltaDemanda = primeroError.status === 503 || 
                            primeroError.message?.includes('high demand') || 
                            primeroError.message?.includes('UNAVAILABLE');

      if (esAltaDemanda) {
        console.warn('gemini-2.5-flash saturado. Esperando ráfaga e intentando de nuevo de forma segura...');
        
        // Pausa de 1.5 segundos para salir de la ráfaga de congestión del servidor de Google
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        try {
          // Reintento al modelo principal asegurando que se haya liberado la cola
          response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            ...payloadUnificado
          });
        } catch (segundoError) {
          console.error('Segundo intento fallido con gemini-2.5-flash, saliendo al flujo de error.');
          throw segundoError;
        }
      } else {
        throw primeroError; // Si es un error de API Key, cuotas o sintaxis, lo saca de inmediato
      }
    }

    // Como usamos responseSchema, response.text tiene garantizado ser un JSON válido que mapea con el objeto
    const datosFinales = JSON.parse(response.text);
    
    return Response.json({ éxito: true, datos: datosFinales });

  } catch (error) {
    console.error('Error general en la API:', error);
    return Response.json(
      { éxito: false, error: 'Los servidores de Google están experimentando alta demanda en este momento. Por favor, reintenta en un par de segundos.' },
      { status: 500 }
    );
  }
}