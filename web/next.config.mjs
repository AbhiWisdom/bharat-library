/** Static site: every pack in ../packs becomes pages at build time. */
export default {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  distDir: process.env.NEXT_DIST || '.next', // separate dir for builds while `next dev` runs
  experimental: process.env.NEXT_CPUS ? { cpus: Number(process.env.NEXT_CPUS) } : {},
};
