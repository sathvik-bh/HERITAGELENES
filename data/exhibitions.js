/**
 * HeritageLens — Digital Exhibitions Catalog
 * Note: Exhibition schedules, run dates, and gallery room allocations are simulated prototype data.
 */
window.HL_EXHIBITIONS = [
  {
    id: 'ex-vijayanagara',
    title: 'The Glory of Vijayanagara',
    theme: 'Imperial Architecture, Urban Engineering & Gold Numismatics',
    dates: 'Simulated Schedule: Jan 15 – Jun 30, 2026 (Prototype)',
    duration: '45 – 60 mins',
    hall: 'Hall III — Vijayanagara Empire Pavilion',
    virtualRoomId: 'vijayanagara',
    banner: 'assets/images/artifacts/hampi-stone-chariot.jpg',
    description: 'Step into the 16th-century metropolis of Hampi along the Tungabhadra River. This curated digital exhibition traces how granite boulders became soaring temples, musical mandapas, royal enclosures, and gold Varaha coinage under Krishnadevaraya.',
    highlights: ['Vittala Stone Chariot landmark study', 'Ugra Narasimha monolithic engineering', 'Gold Balakrishna Varaha coinage', 'Hazara Rama narrative friezes'],
    artifactIds: ['art-25', 'art-26', 'art-27', 'art-28', 'art-29']
  },
  {
    id: 'ex-stone-karnataka',
    title: 'Stone Stories of Karnataka',
    theme: 'Rock-Cut Caves, Chalukyan Experiments & Monolithic Genius',
    dates: 'Simulated Schedule: Feb 01 – Aug 15, 2026 (Prototype)',
    duration: '40 – 50 mins',
    hall: 'Hall II — Karnataka Heritage Gallery',
    virtualRoomId: 'karnataka',
    banner: 'assets/images/artifacts/badami-cave3-vishnu.jpg',
    description: 'Journey through the Malaprabha valley—Aihole, Badami, and Pattadakal—where Badami Chalukya artisans sculpted sandstone cliffs and tested temple forms that shaped Indian architecture for centuries, alongside the Western Ganga monolith of Shravanabelagola.',
    highlights: ['Badami Cave III Trivikrama relief', 'Aihole Durga apsidal temple', 'Pattadakal Virupaksha pillars', 'Shravanabelagola Gommateshwara monolith'],
    artifactIds: ['art-09', 'art-10', 'art-11', 'art-12', 'art-16']
  },
  {
    id: 'ex-hoysala',
    title: 'The Hoysala Masterpieces',
    theme: 'Chloritic Schist Carving & Stellate Temple Geometry',
    dates: 'Simulated Schedule: Mar 10 – Sep 30, 2026 (Prototype)',
    duration: '35 – 45 mins',
    hall: 'Hall IV — Hoysala Art & Architecture',
    virtualRoomId: 'hoysala',
    banner: 'assets/images/artifacts/belur-shila-balika.jpg',
    description: 'Celebrating the UNESCO-inscribed Sacred Ensembles of Belur, Halebidu, and Somanathapura. Examine how Hoysala sculptors carved soft soapstone into jewel-like Madanika bracket figures, lathe-turned columns, and epic puranic friezes.',
    highlights: ['Belur Shila Balika (Madanika) brackets', 'Lathe-turned Narasimha pillar', 'Halebidu Hoysaleswara friezes', 'Somanathapura star-plan trikuta'],
    artifactIds: ['art-20', 'art-21', 'art-22', 'art-23']
  },
  {
    id: 'ex-coins',
    title: 'Coins Through the Ages',
    theme: 'Numismatic Lineage of Ancient & Medieval India',
    dates: 'Simulated Schedule: Permanent Prototype Gallery',
    duration: '25 – 35 mins',
    hall: 'Hall V — Historical Coins & Inscriptions',
    virtualRoomId: 'coins-inscriptions',
    banner: 'assets/images/artifacts/gupta-gold-coin.jpg',
    description: 'From Gupta gold dinars depicting royal lute-players to Hoysala and Vijayanagara gold varahas, coins functioned as portable emblems of sovereignty, economy, and iconography across Indian Ocean trade networks.',
    highlights: ['Gupta Gold Dinar iconography', 'Hoysala Gold Varaha specimen', 'Krishnadevaraya Balakrishna Varaha'],
    artifactIds: ['art-07', 'art-24', 'art-28']
  },
  {
    id: 'ex-inscriptions',
    title: 'Voices from Ancient Inscriptions',
    theme: 'Epigraphy: Brahmi, Early Kannada & Hero Stones',
    dates: 'Simulated Schedule: Apr 01 – Oct 20, 2026 (Prototype)',
    duration: '35 mins',
    hall: 'Hall V — Historical Coins & Inscriptions',
    virtualRoomId: 'coins-inscriptions',
    banner: 'assets/images/artifacts/halmidi-inscription.jpg',
    description: 'Explore how stone edicts, hero stones (veeragallu), and palm-leaf manuscripts preserve first-hand voices of emperors, poets, and village heroes—from Ashoka’s Maski edict to the 450 CE Halmidi Kannada stone.',
    highlights: ['Maski & Brahmagiri Ashokan Edicts', 'Halmidi Early Kannada Stele', 'Aihole Meguti Sanskrit Prashasti', 'Karnataka Veeragallu Hero Stones'],
    artifactIds: ['art-02', 'art-03', 'art-08', 'art-13', 'art-17', 'art-34']
  },
  {
    id: 'ex-ancient-india',
    title: 'Art of Ancient India',
    theme: 'Indus Seals, Mauryan Polish, Gupta Calm & Chola Bronzes',
    dates: 'Simulated Schedule: Permanent Prototype Gallery',
    duration: '45 mins',
    hall: 'Hall I — Ancient Indian History',
    virtualRoomId: 'ancient',
    banner: 'assets/images/artifacts/chola-nataraja-bronze.jpg',
    description: 'A sweeping survey across three millennia of Indian artistic evolution—contrasting Indus steatite seals, Mauryan sandstone capitals, Sanchi’s narrative gateways, Rashtrakuta basalt monuments, and Chola lost-wax bronzes.',
    highlights: ['Indus Pashupati Seal study', 'Sarnath Lion Capital', 'Didarganj Yakshi', 'Chola Bronze Nataraja'],
    artifactIds: ['art-33', 'art-01', 'art-04', 'art-05', 'art-15', 'art-18']
  },
  {
    id: 'ex-mysuru-royal',
    title: 'Royal Heritage of Mysuru',
    theme: 'Wodeyar Court Painting, Crafts & Palace Legacy',
    dates: 'Simulated Schedule: May 01 – Nov 30, 2026 (Prototype)',
    duration: '30 – 40 mins',
    hall: 'Hall II — Karnataka Heritage Gallery',
    virtualRoomId: 'karnataka',
    banner: 'assets/images/artifacts/mysore-palace.jpg',
    description: 'Discover the luminous visual culture of the Wodeyar court—where traditional gesso-and-gold-leaf Mysore paintings, Channapatna natural lacquerware, and the Indo-Saracenic Ambavilasa Palace reflect centuries of artistic continuity.',
    highlights: ['Traditional Mysore Gold-Leaf Painting', 'Ambavilasa Palace Heritage', 'Channapatna Natural Lacquerware'],
    artifactIds: ['art-30', 'art-31', 'art-32']
  }
];
