import fs from 'fs';
import path from 'path';
import { Project, SiteSettings } from '../models/index.js';
import { env } from '../utils/env.js';

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getBaseUrl(req) {
  if (env.siteUrl) return env.siteUrl.replace(/\/+$/, '');
  const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
  const host = req.get('host') || 'localhost:5000';
  return `${proto}://${host}`;
}

export async function getSitemapXml(req, res) {
  const baseUrl = getBaseUrl(req);
  const projects = await Project.find({ status: 'published', deletedAt: null })
    .select('slug updatedAt')
    .sort({ order: 1, updatedAt: -1 })
    .lean();

  const staticRoutes = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/work', priority: '0.9', changefreq: 'weekly' },
    { path: '/about', priority: '0.8', changefreq: 'monthly' },
    { path: '/contact', priority: '0.8', changefreq: 'monthly' }
  ];

  const urls = [
    ...staticRoutes.map(
      (r) => `  <url>
    <loc>${escapeXml(`${baseUrl}${r.path}`)}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    ),
    ...projects.map(
      (p) => `  <url>
    <loc>${escapeXml(`${baseUrl}/work/${p.slug}`)}</loc>${
      p.updatedAt
        ? `\n    <lastmod>${new Date(p.updatedAt).toISOString().split('T')[0]}</lastmod>`
        : ''
    }
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`
    )
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  return res.status(200).send(xml);
}

export function getRobotsTxt(req, res) {
  const baseUrl = getBaseUrl(req);
  const content = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    `Sitemap: ${baseUrl}/sitemap.xml`
  ].join('\n');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).send(content);
}

export async function renderCrawlerMeta(req, res) {
  const baseUrl = getBaseUrl(req);
  const rawPath = String(req.query.path || '/').split('?')[0];
  const cleanPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;

  const settings = await SiteSettings.findOne({ singletonKey: 'site_settings' })
    .populate('defaultSeo.ogImage', 'publicUrl')
    .populate('heroPoster', 'publicUrl')
    .lean();

  let title =
    settings?.defaultSeo?.title ||
    'Chittacang Vijayadas — Senior DI Colorist | Chennai';
  let description =
    settings?.defaultSeo?.description ||
    'Senior DI Colorist based in Chennai grading theatrical feature films, classic film restorations, web series and music videos across Tamil, Telugu and Malayalam cinema.';
  let ogImagePath =
    settings?.defaultSeo?.ogImage?.publicUrl ||
    settings?.heroPoster?.publicUrl ||
    '';

  if (cleanPath === '/work') {
    title = 'Work & Filmography | Chittacang Vijayadas — DI Colorist Chennai';
    description =
      'Tamil, Telugu, and Malayalam feature films, classic film restorations, web series, and music videos graded by Senior DI Colorist Chittacang Vijayadas.';
  } else if (cleanPath === '/about') {
    title = 'About & Toolkit | Chittacang Vijayadas — Tamil Film Colorist';
    description =
      'Profile, DaVinci Resolve and Baselight DI grading pipeline, competencies, and education of Chennai-based Senior DI Colorist Chittacang Vijayadas.';
  } else if (cleanPath === '/contact') {
    title = 'Enquire | Book DI Grading Suite — Chittacang Vijayadas, Chennai';
    description =
      'Book theatrical DI grading, classic film restoration, Qube DCP mastering, or remote grading sessions with Chittacang Vijayadas in Chennai.';
  } else if (cleanPath.startsWith('/work/')) {
    const slug = cleanPath.replace('/work/', '').replace(/\/+$/, '').toLowerCase();
    const project = await Project.findOne({
      slug,
      status: 'published',
      deletedAt: null
    })
      .populate('seo.ogImage', 'publicUrl')
      .populate('heroStill', 'publicUrl')
      .populate('poster', 'publicUrl')
      .lean();

    if (project) {
      title =
        project.seo?.title ||
        `${project.title} — ${project.role || 'DI Colorist'} | Chittacang Vijayadas`;
      description =
        project.seo?.description ||
        (project.synopsis && project.synopsis !== 'Replace in dashboard.'
          ? project.synopsis
          : `${project.title} (${project.category}${project.language ? `, ${project.language}` : ''}) graded by Senior DI Colorist Chittacang Vijayadas.`);
      ogImagePath =
        project.seo?.ogImage?.publicUrl ||
        project.heroStill?.publicUrl ||
        project.poster?.publicUrl ||
        ogImagePath;
    }
  }

  const canonical = `${baseUrl}${cleanPath}`;
  const ogImage = ogImagePath
    ? ogImagePath.startsWith('http')
      ? ogImagePath
      : `${baseUrl}${ogImagePath}`
    : '';

  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Chittacang Vijayadas',
    jobTitle: 'Senior DI Colorist',
    url: baseUrl,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Chennai',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN'
    },
    sameAs: ['https://www.imdb.com/name/nm17608659/']
  };

  const metaBlock = `
    <title>${escapeHtmlAttr(title)}</title>
    <meta name="description" content="${escapeHtmlAttr(description)}" />
    <link rel="canonical" href="${escapeHtmlAttr(canonical)}" />
    <meta property="og:title" content="${escapeHtmlAttr(title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${escapeHtmlAttr(canonical)}" />${
      ogImage ? `\n    <meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />` : ''
    }
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(description)}" />${
      ogImage ? `\n    <meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />` : ''
    }
    <script type="application/ld+json">${JSON.stringify(personSchema)}</script>
  `;

  // If client dist index.html is reachable, inject meta directly into it
  const indexCandidate = env.clientDistDir
    ? path.join(env.clientDistDir, 'index.html')
    : '';
  if (indexCandidate && fs.existsSync(indexCandidate)) {
    let html = fs.readFileSync(indexCandidate, 'utf8');
    html = html.replace(/<title>[\s\S]*?<\/title>/i, metaBlock);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.status(200).send(html);
  }

  const fallbackHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${metaBlock}
  </head>
  <body style="background:#08080A;color:#ECE8E1;font-family:sans-serif;padding:2rem;">
    <h1>${escapeHtmlAttr(title)}</h1>
    <p>${escapeHtmlAttr(description)}</p>
    <p><a href="${escapeHtmlAttr(canonical)}" style="color:#C9954A;">${escapeHtmlAttr(canonical)}</a></p>
  </body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60');
  return res.status(200).send(fallbackHtml);
}
