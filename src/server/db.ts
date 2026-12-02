import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

const dataDir = path.resolve(process.cwd(), 'data');
export const uploadsDir = path.resolve(dataDir, 'uploads');
export const publicMediaDir = path.resolve(dataDir, 'public_media');

fs.mkdirSync(dataDir, { recursive: true });
fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(publicMediaDir, { recursive: true });

export const db = new DatabaseSync(path.join(dataDir, 'greensteps.db'));

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS registrations (
    id TEXT PRIMARY KEY,
    category TEXT NOT NULL CHECK (category IN ('5K', '2K')),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    dob TEXT NOT NULL,
    gender TEXT NOT NULL,
    address TEXT NOT NULL,
    jersey_size TEXT NOT NULL,
    emergency_contact TEXT NOT NULL,
    payment_proof_file TEXT NOT NULL,
    payment_proof_name TEXT NOT NULL,
    registration_fee INTEGER NOT NULL,
    donation_contribution INTEGER NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'verified', 'rejected')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS donations (
    id TEXT PRIMARY KEY,
    donor_name TEXT NOT NULL,
    email TEXT NOT NULL,
    amount INTEGER NOT NULL,
    is_anonymous INTEGER NOT NULL DEFAULT 0,
    message TEXT NOT NULL DEFAULT '',
    payment_proof_file TEXT NOT NULL,
    payment_proof_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS speakers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role_en TEXT NOT NULL,
    role_id TEXT NOT NULL,
    organization TEXT NOT NULL,
    bio_en TEXT NOT NULL,
    bio_id TEXT NOT NULL,
    photo_url TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS agenda_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time_range TEXT NOT NULL,
    title_en TEXT NOT NULL,
    title_id TEXT NOT NULL,
    description_en TEXT NOT NULL,
    description_id TEXT NOT NULL,
    stage TEXT NOT NULL,
    speaker_id INTEGER REFERENCES speakers(id) ON DELETE SET NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title_en TEXT NOT NULL,
    title_id TEXT NOT NULL,
    summary_en TEXT NOT NULL,
    summary_id TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('karhutla', 'conservation', 'official')),
    publisher TEXT NOT NULL,
    published_date TEXT NOT NULL,
    image_url TEXT NOT NULL,
    image_credit TEXT NOT NULL,
    source_url TEXT NOT NULL,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS gallery_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title_en TEXT NOT NULL,
    title_id TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('preparation', 'community', 'environment', 'tree_of_hope', 'donation_wall', 'eco_market', 'race_day')),
    media_type TEXT NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
    media_url TEXT NOT NULL,
    credit TEXT NOT NULL,
    caption_en TEXT NOT NULL,
    caption_id TEXT NOT NULL,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS transparency_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    period_label TEXT NOT NULL,
    funds_received INTEGER NOT NULL DEFAULT 0,
    expenses_amount INTEGER NOT NULL DEFAULT 0,
    distributed_amount INTEGER NOT NULL DEFAULT 0,
    partner_name TEXT NOT NULL,
    notes_en TEXT NOT NULL,
    notes_id TEXT NOT NULL,
    doc_reference TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function seedInitialContent() {
  const speakerCount = (db.prepare('SELECT COUNT(*) as c FROM speakers').get() as { c: number }).c;
  if (speakerCount === 0) {
    const insertSpeaker = db.prepare(`
      INSERT INTO speakers (name, role_en, role_id, organization, bio_en, bio_id, photo_url, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertSpeaker.run(
      'Dr. Ratna Sari Dewi',
      'Tropical Peatland Hydrologist',
      'Ahli Hidrologi Lahan Gambut Tropis',
      'Forestry & Peat Restoration Forum',
      'Leads community-based canal blocking and moisture restoration monitoring across degraded peatland landscapes in Central Kalimantan and Riau.',
      'Memimpin pemantauan restorasi kelembapan lahan gambut dan sekat kanal berbasis masyarakat di Kalimantan Tengah dan Riau.',
      '/media/mangrove-reforestation.jpg',
      1
    );
    insertSpeaker.run(
      'Bagus Prakoso',
      'Race Director & Urban Endurance Coach',
      'Direktur Lomba & Pelatih Lari Urban',
      'Green Steps Community',
      'Oversees the Senayan–Sudirman course logistics, runner hydration safety, and zero-single-use-plastic race operations at GBK.',
      'Mengawasi teknis rute Senayan–Sudirman, keselamatan hidrasi pelari, serta operasional lomba minim plastik sekali pakai di GBK.',
      '/media/runners-city-street.jpg',
      2
    );
    insertSpeaker.run(
      'Nadia Kusumawardhani',
      'Wildlife Corridor Conservationist',
      'Konservasionis Koridor Satwa Liar',
      'Archipelago Canopy Initiative',
      'Coordinates habitat connectivity surveys and post-fire wildlife rescue readiness with regional rangers across Sumatra and Kalimantan.',
      'Mengoordinasikan survei konektivitas habitat dan kesiapsiagaan penyelamatan satwa pascakebakaran bersama polisi hutan di Sumatra dan Kalimantan.',
      '/media/orangutan-tanjung-puting.jpg',
      3
    );
    insertSpeaker.run(
      'Hendra Wijaya',
      'Community Fire Preparedness Coordinator',
      'Koordinator Kesiapsiagaan Karhutla Desa',
      'Masyarakat Peduli Api Network',
      'Works directly with forest-edge villages on early smoke-detection patrols, sustainable land clearing without burning, and agroforestry livelihoods.',
      'Bekerja langsung bersama desa sekitar hutan dalam patroli deteksi dini asap, pembukaan lahan tanpa bakar, dan mata pencaharian agroforestri.',
      '/media/seedling-planting.jpg',
      4
    );
  }

  const agendaCount = (db.prepare('SELECT COUNT(*) as c FROM agenda_items').get() as { c: number }).c;
  if (agendaCount === 0) {
    const insertAgenda = db.prepare(`
      INSERT INTO agenda_items (time_range, title_en, title_id, description_en, description_id, stage, speaker_id, sort_order, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertAgenda.run(
      '05.30 – 06.15 WIB',
      'Gate Open, Check-In & Bag Drop',
      'Pembukaan Gerbang, Registrasi Ulang & Penitipan Tas',
      'Participants arrive at Parkir Timur Senayan wearing Green & Earth Tone attire, complete bib verification, and visit the Tree of Hope pledge wall.',
      'Peserta tiba di Parkir Timur Senayan dengan dress code Hijau & Earth Tone, verifikasi nomor dada, dan menulis pesan di dinding Tree of Hope.',
      'Parkir Timur Main Gate',
      null,
      1
    );
    insertAgenda.run(
      '06.15 – 06.40 WIB',
      'Opening Remarks & Dynamic Warm-Up',
      'Sambutan Pembuka & Pemanasan Bersama',
      'Welcome address from Green Steps Community followed by a guided full-body mobility warm-up led by pace leaders.',
      'Sambutan dari Green Steps Community dilanjutkan dengan pemanasan mobilitas bersama para pacer resmi.',
      'Main Stage — Parkir Timur GBK',
      2,
      2
    );
    insertAgenda.run(
      '06.45 WIB',
      'Flag-Off: Green Run 5K & Green Walk 2K',
      'Pelepasan Resmi: Green Run 5K & Green Walk 2K',
      'Simultaneous start from Parkir Timur GBK. 5K runners proceed toward Jl. Pintu Satu Senayan and Jl. Jend. Sudirman; 2K walkers follow the inner GBK pedestrian loop.',
      'Pelepasan serentak dari Parkir Timur GBK. Pelari 5K menuju Jl. Pintu Satu Senayan dan Jl. Jend. Sudirman; peserta 2K mengikuti jalur pedestrian dalam area GBK.',
      'Start Line — Parkir Timur GBK',
      2,
      3
    );
    insertAgenda.run(
      '07.45 WIB',
      'Official Cut-Off Time & Finisher Medal Ceremony',
      'Batas Waktu Resmi & Penyerahan Medali Finisher',
      'All categories conclude at Parkir Timur GBK. Finisher medals, hydration recovery, and live Eco Market open for participants.',
      'Seluruh kategori berakhir di Parkir Timur GBK. Pembagian medali finisher, pemulihan hidrasi, dan pembukaan Eco Market.',
      'Finish Arch & Recovery Zone',
      null,
      4
    );
    insertAgenda.run(
      '08.15 – 09.15 WIB',
      'Forest Awareness Talk: Protecting Indonesia’s Peatlands & Wildlife',
      'Forest Awareness Talk: Menjaga Gambut & Satwa Liar Indonesia',
      'Interactive panel examining Karhutla prevention, community fire preparedness, and how every registration and donation translates into habitat recovery.',
      'Diskusi interaktif mengenai pencegahan Karhutla, kesiapsiagaan masyarakat sekitar hutan, dan dampak nyata kontribusi peserta bagi pemulihan habitat.',
      'Main Stage — Parkir Timur GBK',
      1,
      5
    );
    insertAgenda.run(
      '09.15 – 10.30 WIB',
      'Donation Wall Milestone, Eco Market & Closing Celebration',
      'Pengumuman Dinding Donasi, Eco Market & Penutupan',
      'Live transparent tally of verified community funds, Tree of Hope showcase, local eco-conscious stalls, and closing acoustic session.',
      'Laporan transparan dana komunitas terverifikasi, pameran Tree of Hope, bazar Eco Market ramah lingkungan, dan sesi penutupan.',
      'Parkir Timur Festival Area',
      3,
      6
    );
  }

  const articleCount = (db.prepare('SELECT COUNT(*) as c FROM articles').get() as { c: number }).c;
  if (articleCount === 0) {
    const insertArticle = db.prepare(`
      INSERT INTO articles (slug, title_en, title_id, summary_en, summary_id, category, publisher, published_date, image_url, image_credit, source_url, is_featured, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
    `);
    insertArticle.run(
      'nasa-modis-peatland-smoke-monitoring',
      'How Satellite Sensors Track Thermal Anomalies Across Sumatra and Kalimantan Peatlands',
      'Bagaimana Sensor Satelit Memantau Anomali Termal di Lahan Gambut Sumatra dan Kalimantan',
      'NASA MODIS and VIIRS instruments detect thermal hotspots across tropical peatlands, offering crucial early warnings—though ground verification by BNPB and local brigades remains essential to confirm active forest and land fires.',
      'Instrumen MODIS dan VIIRS NASA mendeteksi titik panas termal di lahan gambut tropis sebagai peringatan dini—namun verifikasi lapangan oleh BNPB dan tim Manggala Agni tetap mutlak untuk memastikan kejadian Karhutla aktif.',
      'karhutla',
      'NASA Earth Observatory',
      '2025-10-14',
      '/media/nasa-borneo-sumatra-fires.jpg',
      'Jesse Allen / NASA Earth Observatory (Public Domain)',
      'https://earthobservatory.nasa.gov/global-maps/MOD14A1_M_FIRE',
      1
    );
    insertArticle.run(
      'bnpb-karhutla-preparedness-dry-season',
      'BNPB & Regional Disaster Agencies Strengthen Early Patrols Ahead of Dry-Season Transition',
      'BNPB dan BPBD Perkuat Patroli Terpadu Menjelang Peralihan Musim Kemarau',
      'National Disaster Management Agency (BNPB) emphasizes coordinated ground wetting of peatlands, canal blocking, and village fire brigades (Masyarakat Peduli Api) to prevent small ignition points from expanding into prolonged haze.',
      'BNPB menekankan pentingnya pembasahan lahan gambut, pembangunan sekat kanal, dan penguatan Masyarakat Peduli Api agar titik api kecil tidak meluas menjadi bencana kabut asap berkepanjangan.',
      'official',
      'BNPB Indonesia',
      '2025-08-22',
      '/media/karhutla-haze-town.jpg',
      'Zenibas / Wikimedia Commons (CC0 1.0)',
      'https://www.bnpb.go.id/',
      0
    );
    insertArticle.run(
      'bmkg-hotspot-vs-confirmed-fire',
      'BMKG Explains the Difference Between Satellite Hotspots and Ground-Confirmed Karhutla',
      'BMKG Jelaskan Perbedaan Titik Panas Satelit dan Titik Api Karhutla Terkonfirmasi',
      'The Meteorology, Climatology, and Geophysical Agency (BMKG) reminds the public that thermal satellite hotspots indicate elevated surface temperatures with varying confidence levels, requiring ground checks to confirm actual land fires.',
      'BMKG mengingatkan publik bahwa hotspot satelit menunjukkan anomali suhu permukaan dengan tingkat kepercayaan tertentu, sehingga verifikasi lapangan diperlukan untuk memastikan terjadinya kebakaran hutan dan lahan.',
      'official',
      'BMKG',
      '2025-07-19',
      '/media/nasa-indian-ocean-smoke.jpg',
      'Jeff Schmaltz, MODIS Land Rapid Response Team / NASA GSFC',
      'https://www.bmkg.go.id/',
      0
    );
    insertArticle.run(
      'klhk-habitat-recovery-wildlife-corridors',
      'Ministry of Forestry Highlights Community Reforestation and Wildlife Corridor Protection',
      'Kementerian Kehutanan Soroti Reboisasi Berbasis Masyarakat dan Perlindungan Koridor Satwa',
      'Replanting native dipterocarp and mangrove species alongside local communities restores degraded buffers around critical habitats for Bornean orangutans and Sumatran wildlife.',
      'Penanaman kembali spesies endemik dan mangrove bersama warga lokal memulihkan zona penyangga terdegradasi di sekitar habitat kritis orangutan Kalimantan dan satwa Sumatra.',
      'conservation',
      'Kementerian Kehutanan & ANTARA',
      '2025-09-05',
      '/media/rainforest-leuser.jpg',
      'Ganjarmustika1904 / Wikimedia Commons (CC BY-SA 4.0)',
      'https://www.antaranews.com/',
      0
    );
  }

  const galleryCount = (db.prepare('SELECT COUNT(*) as c FROM gallery_items').get() as { c: number }).c;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(`
      INSERT INTO gallery_items (title_en, title_id, category, media_type, media_url, credit, caption_en, caption_id, is_published)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertGallery.run(
      'Gelora Bung Karno Main Complex, Senayan',
      'Kompleks Utama Gelora Bung Karno, Senayan',
      'preparation',
      'image',
      '/media/gbk-stadium.jpg',
      'Gunawan Kartapranata / Wikimedia Commons (CC BY-SA 4.0)',
      'Venue anchor in Central Jakarta surrounding the Parkir Timur Senayan start and finish precinct.',
      'Lokasi utama di Jakarta Pusat yang mengelilingi area start dan finis Parkir Timur Senayan.',
      1
    );
    insertGallery.run(
      'Jalan Jenderal Sudirman Corridor',
      'Koridor Jalan Jenderal Sudirman',
      'preparation',
      'image',
      '/media/sudirman-jakarta.jpg',
      'Afrogindahood / Wikimedia Commons (CC BY-SA 3.0)',
      'Proposed 5K turnaround avenue along Central Jakarta’s iconic green boulevard.',
      'Rute putar balik kategori 5K yang diusulkan di sepanjang koridor utama Jalan Jenderal Sudirman.',
      1
    );
    insertGallery.run(
      'Community Road Runners in Motion',
      'Pelari Komunitas di Jalur Jalan Raya',
      'community',
      'image',
      '/media/runners-city-street.jpg',
      'Shixart1985 / Wikimedia Commons (CC BY 2.0)',
      'Collective energy on city streets—turning morning kilometers into tangible conservation support.',
      'Energi kolektif di jalanan kota—mengubah kilometer lari pagi menjadi dukungan nyata bagi pelestarian hutan.',
      1
    );
    insertGallery.run(
      'Finish Line Celebration & Solidarity',
      'Selebrasi Garis Finis & Solidaritas',
      'community',
      'image',
      '/media/runners-celebrate.jpg',
      'Shixart1985 / Wikimedia Commons (CC BY 2.0)',
      'Shared camaraderie after crossing the finish arch together for environmental stewardship.',
      'Kebersamaan para peserta setelah melintasi garis finis demi kepedulian lingkungan.',
      1
    );
    insertGallery.run(
      'Gunung Leuser Rainforest Canopy, Sumatra',
      'Kanopi Hutan Hujan Gunung Leuser, Sumatra',
      'environment',
      'image',
      '/media/rainforest-leuser.jpg',
      'Ganjarmustika1904 / Wikimedia Commons (CC BY-SA 4.0)',
      'Dense primary rainforest canopy representing the Indonesian ecosystems GREEN STEPS 2027 helps safeguard.',
      'Kanopi hutan hujan primer yang mewakili ekosistem Indonesia yang ikut dijaga oleh gerakan GREEN STEPS 2027.',
      1
    );
    insertGallery.run(
      'Bornean Orangutan in Tanjung Puting',
      'Orangutan Kalimantan di Taman Nasional Tanjung Puting',
      'environment',
      'image',
      '/media/orangutan-tanjung-puting.jpg',
      'Charlsmile / Wikimedia Commons (CC BY-SA 4.0)',
      'Wild wildlife habitat directly threatened when dry-season peatland fires fragment lowland forest corridors.',
      'Habitat satwa liar yang terancam langsung ketika kebakaran gambut musim kemarau memutus koridor hutan.',
      1
    );
    insertGallery.run(
      'Mangrove & Coastal Forest Reforestation',
      'Reboisasi Hutan Mangrove dan Pesisir',
      'tree_of_hope',
      'image',
      '/media/mangrove-reforestation.jpg',
      'Irwandi wancaleu / Wikimedia Commons (CC BY-SA 4.0)',
      'Local seedling propagation and replanting efforts that inspire our Tree of Hope and 40% recovery allocation.',
      'Pembibitan lokal dan penanaman ulang yang menginspirasi program Tree of Hope dan alokasi pemulihan 40%.',
      1
    );
    insertGallery.run(
      'Forest Seedling Restoration Work',
      'Penanaman Bibit Pemulihan Hutan',
      'eco_market',
      'image',
      '/media/seedling-planting.jpg',
      'USFS Region 5 / Wikimedia Commons (Public Domain)',
      'Every seedling planted supports soil stabilization, watershed health, and long-term biodiversity recovery.',
      'Setiap bibit yang ditanam membantu stabilitas tanah, kesehatan daerah aliran sungai, dan pemulihan keanekaragaman hayati.',
      1
    );
    insertGallery.run(
      'Kerinci Seblat Mountain Mist',
      'Kabut Pegunungan Kerinci Seblat',
      'donation_wall',
      'image',
      '/media/rainforest-kerinci.jpg',
      'Ardi Ryan Dirza / Wikimedia Commons (CC BY-SA 4.0)',
      'Highland watersheds sustained by intact tropical forest cover across Sumatra.',
      'Daerah aliran sungai dataran tinggi yang dijaga oleh tutupan hutan tropis Sumatra yang utuh.',
      1
    );
  }
}

seedInitialContent();
