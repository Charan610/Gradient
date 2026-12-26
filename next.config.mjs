/** @type {import('next').NextConfig} */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const nextConfig = {
  // Resolve old bookmarks before the account gate renders. Next preserves
  // query strings, including the unit, lab settings and selected problem.
  async redirects() {
    const source = '/app/subjects/practice';
    const tracks = {
      builds: 'projects/ideas', career: 'career/interview', books: 'resources/methods',
      extra: 'problems/extra', drills: 'problems/drills', patterns: 'problems/patterns',
      dsa: 'plans', backend: 'plans', design: 'plans', roadmaps: 'plans',
    };
    const sections = { labs: 'labs', saved: 'notebook', problems: 'problems', review: 'flashcards' };
    return [
      ...Object.entries(tracks).map(([value, target]) => ({
        source, has: [{ type: 'query', key: 'track', value }],
        destination: '/app/' + target, permanent: false,
      })),
      ...Object.entries(sections).map(([suffix, target]) => ({
        source: source + '/' + suffix, destination: '/app/' + target, permanent: false,
      })),
      { source, destination: '/app/problems/drills', permanent: false },
    ];
  },
  async headers() {
    return [{
      source: '/practice/trace-frame.html',
      headers: [{ key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'self' blob: https://cdn.jsdelivr.net 'wasm-unsafe-eval'; connect-src https://cdn.jsdelivr.net; worker-src blob: data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'" }],
    }];
  },
  sassOptions: {
    includePaths: [path.join(__dirname, 'src', 'styles')],
  },
};

export default nextConfig;
