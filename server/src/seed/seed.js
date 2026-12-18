import fs from 'fs';
import path from 'path';
import {
  AboutContent,
  AdminUser,
  BeforeAfter,
  MediaAsset,
  PipelineStep,
  Project,
  SiteSettings
} from '../models/index.js';
import { connectDatabase } from '../utils/db.js';
import { assertRequiredEnv, env } from '../utils/env.js';
import { hashPassword } from '../utils/password.js';
import { slugify } from '../utils/slugify.js';

async function loadSharp() {
  try {
    const mod = await import('sharp');
    return mod.default || mod;
  } catch {
    return null;
  }
}

function buildNeutralGradientSvg({ width, height, label, sublabel, warmAccent = false }) {
  const accentStop = warmAccent ? '#2B2216' : '#18181D';
  const lineStroke = warmAccent ? 'rgba(201,149,74,0.35)' : 'rgba(255,255,255,0.08)';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0C0C10"/>
      <stop offset="55%" stop-color="${accentStop}"/>
      <stop offset="100%" stop-color="#08080A"/>
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect x="24" y="24" width="${width - 48}" height="${height - 48}" fill="none" stroke="${lineStroke}" stroke-width="1"/>
  <text x="${width / 2}" y="${height / 2 - 12}" text-anchor="middle" fill="#ECE8E1" fill-opacity="0.72" font-family="Georgia, serif" font-size="${Math.round(width * 0.028)}" letter-spacing="2">${escapeXml(label)}</text>
  <text x="${width / 2}" y="${height / 2 + 24}" text-anchor="middle" fill="#8C8780" font-family="monospace" font-size="${Math.round(width * 0.013)}" letter-spacing="3">${escapeXml(sublabel)}</text>
</svg>`;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function ensurePlaceholderAsset(sharpLib, { key, width, height, label, sublabel, alt, warmAccent = false }) {
  const placeholdersDir = path.join(env.mediaDir, 'placeholders');
  fs.mkdirSync(placeholdersDir, { recursive: true });

  const svg = buildNeutralGradientSvg({ width, height, label, sublabel, warmAccent });
  const ext = sharpLib ? 'webp' : 'svg';
  const filename = `${key}.${ext}`;
  const relPath = `placeholders/${filename}`;
  const absPath = path.join(env.mediaDir, relPath);
  const publicUrl = `${env.mediaPublicBase}/${relPath}`;

  let sizeBytes = 0;
  let mime = 'image/svg+xml';

  if (sharpLib) {
    await sharpLib(Buffer.from(svg)).webp({ quality: 86 }).toFile(absPath);
    sizeBytes = fs.statSync(absPath).size;
    mime = 'image/webp';
  } else {
    fs.writeFileSync(absPath, svg, 'utf8');
    sizeBytes = fs.statSync(absPath).size;
  }

  let asset = await MediaAsset.findOne({ path: relPath });
  if (!asset) {
    asset = await MediaAsset.create({
      type: 'image',
      filename,
      originalName: filename,
      path: relPath,
      publicUrl,
      sizeBytes,
      mime,
      width,
      height,
      alt,
      isPlaceholder: true
    });
  }
  return asset;
}

const REAL_PROJECTS = [
  // Featured Movies (6 exact titles)
  { title: 'YOLO', category: 'Feature', language: '', role: 'DI Colorist', featured: true },
  { title: 'Pulavar', category: 'Feature', language: '', role: 'DI Colorist', featured: true },
  { title: 'Njaan Ippo Yentha Cheyya', category: 'Feature', language: 'Malayalam', role: 'DI Colorist', featured: true },
  { title: 'Unarvugal Thodarkathai', category: 'Feature', language: 'Tamil', role: 'DI Colorist', featured: true },
  { title: 'Dev Paaru', category: 'Feature', language: '', role: 'DI Colorist', featured: true },
  { title: 'Then Chennai', category: 'Feature', language: 'Tamil', role: 'DI Colorist', featured: true },
  // Additional Features
  { title: 'Varnajalam', category: 'Feature', language: 'Tamil', role: 'DI Colorist', featured: false },
  // Ads / Commercials (7 exact titles)
  { title: 'Havells', category: 'Commercial', language: '', role: 'Colorist', featured: true },
  { title: 'Lenskart', category: 'Commercial', language: '', role: 'Colorist', featured: true },
  { title: 'Kongu Thanga Maaligai', category: 'Commercial', language: 'Tamil', role: 'Colorist', featured: true },
  { title: 'Delta Holidays', category: 'Commercial', language: '', role: 'Colorist', featured: true },
  { title: 'Mitra', category: 'Commercial', language: '', role: 'Colorist', featured: true },
  { title: 'IOB', category: 'Commercial', language: '', role: 'Colorist', featured: true },
  { title: 'Kyn', category: 'Commercial', language: '', role: 'Colorist', featured: true },
  // Restorations
  { title: 'Moondram Pirai', category: 'Restoration', language: 'Tamil', role: 'Restoration Colorist', featured: false },
  { title: 'Vettaiyaadu Vilaiyaadu', category: 'Restoration', language: 'Tamil', role: 'Restoration Colorist', featured: false },
  { title: 'Narasimha Naidu', category: 'Restoration', language: 'Telugu', role: 'Restoration Colorist', featured: false },
  // Web Series & Music Videos
  { title: 'MOM&ME', category: 'Web Series', language: '', role: 'DI Colorist', featured: false },
  { title: 'YaaChe', category: 'Web Series', language: '', role: 'DI Colorist', featured: false },
  { title: 'Biryani Anthem', category: 'Music Video', language: '', role: 'Colorist', featured: false },
  { title: 'Ballsy Trichy', category: 'Music Video', language: '', role: 'Colorist', featured: false }
];

const PIPELINE_STEPS = [
  {
    title: 'Online conform',
    description: 'XML/AAF/EDL assembly against offline reference, camera raw relinking, and framing verification.',
    order: 0
  },
  {
    title: 'Show LUT and look development',
    description: 'Developing calibrated look transforms and show LUTs tailored to the cinematographer’s palette.',
    order: 1
  },
  {
    title: 'Colour management ACES / DCI-P3 / Rec.709',
    description: 'Scene-referred colour pipeline discipline across camera formats for theatrical and OTT targets.',
    order: 2
  },
  {
    title: 'Grade and shot matching',
    description: 'Primary balancing, secondary isolation, skin-tone continuity, and multi-scene consistency.',
    order: 3
  },
  {
    title: 'HDR/SDR deliverables',
    description: 'Trim passes and calibrated masters for streaming platforms and broadcast specifications.',
    order: 4
  },
  {
    title: 'Qube/DCP mastering',
    description: 'XYZ conversion, theatrical luminance checks, and final Qube DCP packaging.',
    order: 5
  }
];

async function runSeed() {
  assertRequiredEnv(['mongodbUri']);

  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in server/.env before seeding.');
  }

  const resetMode = process.argv.includes('--reset');
  await connectDatabase();
  const sharpLib = await loadSharp();
  console.log(`[Seed] Connected to MongoDB (image processor: ${sharpLib ? 'sharp' : 'svg fallback'})`);

  if (resetMode) {
    console.log('[Seed] --reset passed: clearing collections...');
    await Promise.all([
      Project.deleteMany({}),
      BeforeAfter.deleteMany({}),
      PipelineStep.deleteMany({}),
      SiteSettings.deleteMany({}),
      AboutContent.deleteMany({}),
      MediaAsset.deleteMany({ isPlaceholder: true })
    ]);
  }

  // 1. Admin user (create if missing)
  const adminEmail = env.adminEmail.toLowerCase().trim();
  const existingAdmin = await AdminUser.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await hashPassword(env.adminPassword, 12);
    await AdminUser.create({
      email: adminEmail,
      passwordHash,
      mustChangePassword: true
    });
    console.log(`[Seed] Created initial admin user: ${adminEmail} (password change required on first login)`);
  } else {
    console.log(`[Seed] Admin user already exists: ${adminEmail}`);
  }

  // 2. Placeholder media assets
  const heroPoster = await ensurePlaceholderAsset(sharpLib, {
    key: 'hero-poster-placeholder',
    width: 1920,
    height: 1080,
    label: 'CHITTACANG VIJAYADAS — DI GRADING SUITE',
    sublabel: 'PLACEHOLDER HERO STILL — REPLACE IN DASHBOARD',
    alt: 'Calibrated grading suite hero placeholder still',
    warmAccent: true
  });

  const portraitPlaceholder = await ensurePlaceholderAsset(sharpLib, {
    key: 'portrait-placeholder',
    width: 900,
    height: 1125,
    label: 'CHITTACANG VIJAYADAS',
    sublabel: 'PORTRAIT PLACEHOLDER — REPLACE IN DASHBOARD',
    alt: 'Portrait placeholder for Chittacang Vijayadas',
    warmAccent: false
  });

  const lookBeforePlaceholder = await ensurePlaceholderAsset(sharpLib, {
    key: 'looklab-before-placeholder',
    width: 1600,
    height: 670,
    label: 'SOURCE / LOG INPUT',
    sublabel: 'REPLACE IN DASHBOARD',
    alt: 'Look Lab ungraded source placeholder',
    warmAccent: false
  });

  const lookAfterPlaceholder = await ensurePlaceholderAsset(sharpLib, {
    key: 'looklab-after-placeholder',
    width: 1600,
    height: 670,
    label: 'FINAL GRADE',
    sublabel: 'REPLACE IN DASHBOARD',
    alt: 'Look Lab final grade placeholder',
    warmAccent: true
  });

  // 3. Projects
  let createdProjects = 0;
  for (let i = 0; i < REAL_PROJECTS.length; i += 1) {
    const item = REAL_PROJECTS[i];
    const slug = slugify(item.title);
    const isCommercial = item.category === 'Commercial';

    const poster = await ensurePlaceholderAsset(sharpLib, {
      key: `project-${slug}-poster`,
      width: isCommercial ? 1600 : 1200,
      height: isCommercial ? 900 : 1500,
      label: item.title.toUpperCase(),
      sublabel: `${item.category.toUpperCase()} — REPLACE IN DASHBOARD`,
      alt: `${item.title} placeholder poster`,
      warmAccent: item.featured
    });

    const heroStill = await ensurePlaceholderAsset(sharpLib, {
      key: `project-${slug}-still`,
      width: 1920,
      height: isCommercial ? 1080 : 804,
      label: item.title.toUpperCase(),
      sublabel: `${isCommercial ? '16:9' : '2.39:1'} STILL PLACEHOLDER — REPLACE IN DASHBOARD`,
      alt: `${item.title} placeholder still`,
      warmAccent: true
    });

    const existing = await Project.findOne({ slug });
    if (existing) {
      await Project.updateOne(
        { _id: existing._id },
        { $set: { featured: item.featured, order: i } }
      );
      continue;
    }

    await Project.create({
      title: item.title,
      slug,
      category: item.category,
      language: item.language,
      role: item.role,
      synopsis: 'Replace in dashboard.',
      gradingNotes: 'Replace in dashboard.',
      poster: poster._id,
      heroStill: heroStill._id,
      ...(item.category === 'Restoration'
        ? {
            restoration: {
              beforeLabel: 'Archival Scan',
              afterLabel: 'Restored Master',
              summary:
                'Archival and classic film restoration grading — rescuing faded colour channels into a calibrated theatrical presentation.',
              notes: [
                'Colour rebalancing across aged release prints',
                'Natural skin-tone recovery & highlight roll-off',
                'Theatrical re-release DCP finishing'
              ]
            }
          }
        : {}),
      featured: item.featured,
      order: i,
      status: 'published'
    });
    createdProjects += 1;
  }
  console.log(`[Seed] Projects ready (${createdProjects} created, ${REAL_PROJECTS.length} total real credits)`);

  // 4. Look Lab placeholder (only if empty)
  const existingLookCount = await BeforeAfter.countDocuments();
  if (existingLookCount === 0) {
    await BeforeAfter.create({
      title: 'Calibrated Look Comparison (Replace in dashboard)',
      beforeImage: lookBeforePlaceholder._id,
      afterImage: lookAfterPlaceholder._id,
      beforeLabel: 'Source',
      afterLabel: 'Final Grade',
      caption: 'Placeholder comparison — upload source and graded stills in the dashboard.',
      order: 0,
      status: 'published'
    });
    console.log('[Seed] Created 1 Look Lab placeholder comparison');
  }

  // 5. Pipeline Steps (only if empty)
  const existingPipelineCount = await PipelineStep.countDocuments();
  if (existingPipelineCount === 0) {
    await PipelineStep.insertMany(PIPELINE_STEPS);
    console.log('[Seed] Created 6 DI pipeline steps');
  }

  // 6. SiteSettings singleton
  await SiteSettings.findOneAndUpdate(
    { singletonKey: 'site_settings' },
    {
      $setOnInsert: {
        singletonKey: 'site_settings',
        tagline: 'Senior DI Colorist — Theatrical Features, Classic Restorations & Series',
        heroPoster: heroPoster._id,
        introEnabled: true,
        stats: [
          { label: 'Years Experience', value: '9+' },
          { label: 'Feature Films', value: '7' },
          { label: 'Restorations', value: '3' },
          { label: 'Languages', value: '3' }
        ],
        contact: {
          email: 'chittacang81@gmail.com',
          phone: '+91 81241 09885',
          whatsapp: '+918124109885',
          location: 'Chennai, India'
        },
        socials: [
          {
            platform: 'IMDb',
            label: 'IMDb',
            url: 'https://www.imdb.com/name/nm17608659/'
          }
        ],
        availability: {
          status: 'available',
          text: 'Available for new projects'
        },
        defaultSeo: {
          title: 'Chittacang Vijayadas — Senior DI Colorist | Chennai',
          description:
            'Senior DI Colorist based in Chennai grading theatrical feature films, classic film restorations, web series and music videos across Tamil, Telugu and Malayalam cinema.',
          ogImage: heroPoster._id
        },
        maintenanceMode: false
      }
    },
    { upsert: true, new: true }
  );

  // 7. AboutContent singleton
  await AboutContent.findOneAndUpdate(
    { singletonKey: 'about_content' },
    {
      $setOnInsert: {
        singletonKey: 'about_content',
        bio: "Senior DI Colorist grading theatrical feature films, classic film restorations, web series and music videos across the Tamil, Telugu and Malayalam film industries; translates cinematographers' visual intent into cohesive theatrical and OTT looks with precise colour management, calm suite leadership and full post-production pipeline fluency, from online conforming to final Qube/DCP mastering.",
        portrait: portraitPlaceholder._id,
        competencies: [
          'Theatrical feature grading',
          'Show LUT and look creation',
          'HDR/SDR deliverables',
          'Visual consistency and multi-scene shot matching',
          'Archival and classic film restoration grading (colour rebalancing, natural skin-tone recovery, theatrical re-release finishing)',
          'Online conforming',
          'Colour space management (ACES / DCI-P3 / Rec.709)',
          'Qube mastering (DCP)',
          'Multi-camera workflow troubleshooting'
        ],
        tools: [
          'DaVinci Resolve',
          'FilmLight Baselight (Baselight LOOK, BLG Tools)',
          'Assimilate Scratch',
          'Pomfort Livegrade Studio',
          'Qube Mastering (DCP)',
          'Adobe Premiere Pro'
        ],
        education: [
          {
            degree: 'Diploma in Film Technology (D.F.Tech), Digital Intermediate',
            institution: 'M.G.R. Government Film & Television Institute',
            location: 'Chennai',
            period: '2014–2017'
          }
        ],
        languages: [
          { name: 'Tamil', level: 'Native' },
          { name: 'English', level: 'Professional' }
        ]
      }
    },
    { upsert: true, new: true }
  );

  console.log('[Seed] SiteSettings and AboutContent singletons ready');
  console.log('[Seed] Done.');
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
