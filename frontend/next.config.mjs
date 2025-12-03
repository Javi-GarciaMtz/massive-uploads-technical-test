/** @type {import('next').NextConfig} */
const nextConfig = {
  // Esto le dice a Next que genere archivos estáticos (HTML + JS) en /out
  output: 'export',

  // Si usas next/image, esto evita el servidor de imágenes
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
