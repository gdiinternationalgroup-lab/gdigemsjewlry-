-- Phase 1 Seed Data for GDI Gems & Jewelry Ecosystem

insert into public.courses (title, slug, category, format, duration, nvq_level, description, price, currency, is_active)
values
  (
    'Foundations of Ceylon Colored Gemstones',
    'foundations-ceylon-gemstones',
    'online',
    'Live Zoom + Interactive Portal',
    '6 Weeks',
    'NVQ Level 3 Pathway',
    'Comprehensive online introduction to sapphire, spinel, ruby, and chrysoberyl identification, refractive index testing, and market grading.',
    45000,
    'LKR',
    true
  ),
  (
    'Intensive Gem Identification & Rough Valuation',
    'intensive-20-day-gem-id',
    '20-day',
    'Hands-On Lab Intensive',
    '20 Days',
    'Certificate',
    'Accelerated 20-day laboratory immersion covering polariscope, dichroscope, Chelsea filter, loupe grading, and rough stone yield estimation.',
    125000,
    'LKR',
    true
  ),
  (
    'Diploma in Applied Gemology & International Trade',
    'diploma-applied-gemology',
    'full-time',
    'On-Campus Full-Time',
    '12 Months',
    'NVQ Level 5 / Masters Pathway',
    'Flagship academic diploma covering advanced spectroscopy, origin determination, heat-treatment detection, precision lapidary, and export compliance.',
    380000,
    'LKR',
    true
  ),
  (
    'Executive Weekend Gem & Jewelry Appraisal',
    'weekend-gem-jewelry-appraisal',
    'weekend',
    'Saturday & Sunday Lab',
    '10 Weekends',
    'NVQ Level 4',
    'Designed for working professionals and entrepreneurs entering the Sri Lankan and global fine jewelry trade.',
    95000,
    'LKR',
    true
  ),
  (
    'Residential Gem Mining, Lapidary & Field Academy',
    'residential-boarding-academy',
    'residential',
    'Campus Boarding + Field Visits',
    '8 Weeks',
    'NVQ Level 4',
    'Full-board residential cohort with guided field expeditions to Ratnapura & Elahera gem-bearing gravels plus daily faceting studio sessions.',
    260000,
    'LKR',
    true
  ),
  (
    'VIP 1-on-1 Master Gemologist Mentorship',
    'vip-master-mentorship',
    'vip-1-on-1',
    'Private Custom Schedule',
    'Flexible (40 Hours)',
    'Executive Fellowship',
    'Bespoke one-on-one mentorship with senior GDI gemologists tailored to high-value sapphire acquisition, auction grading, and B2B export.',
    550000,
    'LKR',
    true
  )
on conflict (slug) do nothing;

insert into public.library_items (title, type, summary, body, content_url, is_free)
values
  (
    '2,500 Years of Ceylon Sapphires: From Serendib to Global Auctions',
    'article',
    'Historical overview of Sri Lanka''s alluvial gem deposits, royal sapphires, and modern ethical mining standards.',
    'Sri Lanka has supplied the world''s finest cornflower blue, royal blue, and padparadscha sapphires for more than two millennia. Alluvial illam gravels in Ratnapura, Elahera, and Okkampitiya naturally sort high-clarity corundum crystals.',
    '/library/ceylon-sapphires-history',
    true
  ),
  (
    'Loupe & Dichroscope Field Reference Guide',
    'guide',
    'Step-by-step pocket reference for identifying pleochroism and crystal inclusions in corundum and spinel.',
    'Field identification workflow: (1) Inspect under 10x triplet loupe for crystal habit and trigonal silk; (2) Use calcite dichroscope down multiple axes; (3) Confirm RI on gemological refractometer (corundum: 1.762–1.770).',
    '/library/loupe-dichroscope-guide',
    true
  ),
  (
    'Detecting Low-Temperature Beryllium & Heat Treatments in Corundum',
    'research',
    'Subscribed lab monograph with photomicrographs of altered silk, discoid fractures, and FTIR signatures.',
    'Subscriber Lab Monograph: Low-temperature heat treatment and beryllium lattice diffusion require combined microscopy and spectroscopy, including diagnostic OH-stretching peaks at 3309 cm⁻¹ / 3232 cm⁻¹.',
    '/library/corundum-heat-treatment-monograph',
    false
  ),
  (
    'Global Colored Gemstone Export & Customs Dossier (2026–2027)',
    'video',
    'Masterclass on NGJA export valuation, GIA/GRS lab routing, and international buyer compliance in Hong Kong, Geneva, and Bangkok.',
    'Comprehensive video briefing covering export sealing, customs valuation, and Carnet procedures for international gem pavilions.',
    '/library/global-export-dossier',
    false
  );

insert into public.jobs (title, company, country, city, salary_range, employment_type, description, is_active)
values
  (
    'Senior Colored Gemstone Grader & Origin Analyst',
    'Helvetia Gemological Lab',
    'Switzerland',
    'Geneva',
    'USD 78,000 – 112,000 / yr',
    'Full-Time',
    'Perform FTIR, UV-Vis-NIR, and inclusion photomicrography on unheated and heat-treated Ceylon, Burmese, and Madagascar corundum.',
    true
  ),
  (
    'Rough Sapphire Buyer & Export Valuer',
    'Siam Serendib Gems Co.',
    'Thailand',
    'Bangkok (Chanthaburi & Silom)',
    'USD 42,000 – 72,000 / yr',
    'Full-Time',
    'Source rough and preformed sapphires, estimate lapidary yield, and coordinate GDI / NGJA export parcels.',
    true
  ),
  (
    'High-Jewelry Quality Assurance Gemologist',
    'Maison Lumière',
    'Hong Kong',
    'Central',
    'USD 58,000 – 88,000 / yr',
    'Full-Time',
    'Inspect calibrated sapphire, ruby, and padparadscha suites for auction and flagship high-jewelry collections.',
    true
  ),
  (
    'Fine Jewelry CAD & Gem Setting Technologist',
    'Al-Noor Bullion & Jewels',
    'United Arab Emirates',
    'Dubai Gold & Diamond Park',
    'USD 44,000 – 68,000 / yr',
    'Full-Time',
    'Lead precision 3D CAD stone mounting and quality control for colored gemstone couture pieces.',
    true
  ),
  (
    'Laboratory Instructor — Applied Gemology (NVQ 4–5)',
    'GDI Gems & Jewelry Academy',
    'Sri Lanka',
    'Colombo / Ratnapura',
    'LKR 240,000 – 380,000 / mo',
    'Full-Time',
    'Deliver hands-on polariscope, refractometer, dichroscope, and field gemology sessions for diploma cohorts.',
    true
  );
