// Static export for GitHub Pages.
// BASE_PATH is set by the deploy workflow. For a project site at
// https://<user>.github.io/<repo> it is "/<repo>". Leave it empty for a custom
// domain or a <user>.github.io repository.
const basePath = process.env.BASE_PATH || '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
