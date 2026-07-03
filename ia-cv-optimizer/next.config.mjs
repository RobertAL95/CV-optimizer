/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // Obliga a Turbopack a procesar e inyectar correctamente el SDK moderno de Google en el build de producción
  transpilePackages: ['@google/genai'],
};

export default nextConfig;