/** @type {import('next').NextConfig} */
const nextConfig = {
  // The Playbook PDF lives in private/, not public/, so nobody can guess their
  // way to a paid file. Next only ships what it can see being imported, and a
  // runtime fs.readFile is invisible to it — without this the download works
  // on localhost and 500s in production.
  outputFileTracingIncludes: {
    '/api/playbook/download': ['./private/playbook.pdf'],
  },

  // Self-hosted fonts (public/fonts/fonts.css, 2026-12-07). Files in public/
  // are otherwise re-checked on every visit; the font files never change in
  // place (a new version gets a new file name), so let browsers keep them for
  // a year. Only the .woff2 files: fonts.css itself keeps the normal re-check
  // so an edit reaches the home page, which links to it directly.
  async headers() {
    return [
      {
        source: '/fonts/:file(.+\\.woff2)',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },

  // The resources section launched as /guides on 2026-09-15 and was renamed the
  // same day. Permanent redirects keep any link or crawl of the old address.
  async redirects() {
    return [
      // www serves the site rather than redirecting, because the redirect set
      // in Vercel's domain settings did not stick. Doing it here keeps it in
      // version control and applies to every path, not just the home page.
      // Listed first so a www request leaves www in one hop and the rules
      // below then run against the canonical host.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.recruitgrid.app' }],
        destination: 'https://recruitgrid.app/:path*',
        permanent: true,
      },
      { source: '/guides', destination: '/resources', permanent: true },
      { source: '/guides/:slug', destination: '/resources/:slug', permanent: true },
      // School pages merged on 2026-12-04 (lib/questionnaires.js, lib/school-aliases.js).
      { source: '/questionnaires/school/virginia-polytechnic-institute-and-state-university', destination: '/questionnaires/school/virginia-tech', permanent: true },
      { source: '/questionnaires/school/shippensburg-university', destination: '/questionnaires/school/shippensburg-university-of-pennsylvania', permanent: true },
    ];
  },
};

export default nextConfig;
