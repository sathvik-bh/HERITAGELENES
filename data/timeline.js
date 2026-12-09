/**
 * HeritageLens — Verified Historical Timeline Data
 * Approximate date ranges & explicit overlapping-dynasty notes.
 */
window.HL_TIMELINE = [
  {
    id: 'tl-indus',
    period: 'c. 3300 – 1300 BCE',
    sortYear: -2500,
    title: 'Indus Valley Civilization',
    eraLabel: 'Bronze Age Urbanism',
    dynastyId: 'ancient',
    region: 'Northwestern South Asia (Mohenjo-daro, Harappa, Lothal, Dholavira)',
    image: 'assets/images/artifacts/indus-pashupati-seal.jpg',
    summary: 'One of the world’s earliest urban civilizations, famed for grid-planned brick cities, covered drainage networks, standardized weights, and carved steatite seals.',
    overlapNote: 'Contemporary with Neolithic and Chalcolithic settlements across peninsular India and Karnataka.',
    achievements: [
      'Precision urban sanitation, Great Bath of Mohenjo-daro, and tidal dockyard at Lothal',
      'Undeciphered Indus script preserved on thousands of steatite seals and tablets',
      'Lost-wax bronze metallurgy (Dancing Girl) and carnelian bead workshops'
    ],
    architecture: 'Baked-brick citadels, fortified lower towns, granaries, and stepped water reservoirs at Dholavira.',
    artifactIds: ['art-33'],
    facts: [
      'Dholavira in Gujarat was inscribed as a UNESCO World Heritage Site in 2021.',
      'Weights followed binary and decimal ratios consistent across distant settlements.'
    ]
  },
  {
    id: 'tl-vedic',
    period: 'c. 1500 – 500 BCE',
    sortYear: -1200,
    title: 'Vedic & Megalithic Transition Period',
    eraLabel: 'Iron Age & Early Literary Traditions',
    dynastyId: 'ancient',
    region: 'Indo-Gangetic Plains alongside Iron Age Megalithic Cultures of Karnataka & Deccan',
    image: 'assets/images/artifacts/brahmagiri-edict.jpg',
    summary: 'Marked by the composition of the Vedic corpus in northern India and the rise of Iron Age megalithic burial sites (such as Brahmagiri and Maski) and early janapadas across the subcontinent.',
    overlapNote: 'Southern Deccan megalithic iron-using societies developed concurrently with northern Vedic and Mahajanapada polities.',
    achievements: [
      'Oral preservation of the Rigveda, Upanishads, and early Sanskrit grammatical traditions',
      'Widespread iron smelting and black-and-red ware pottery across Karnataka megalithic sites',
      'Emergence of 16 Mahajanapadas and urban centers by the 6th century BCE'
    ],
    architecture: 'Dolmens, stone circles, cist burials in Karnataka; timber-and-mud fortified janapada towns in the north.',
    artifactIds: ['art-03'],
    facts: [
      'Excavations at Brahmagiri (1947, Mortimer Wheeler) established the archaeological sequence from Neolithic to Megalithic to Mauryan levels in Karnataka.'
    ]
  },
  {
    id: 'tl-maurya',
    period: 'c. 322 – 185 BCE',
    sortYear: -260,
    title: 'Maurya Empire',
    eraLabel: 'First Pan-Indian Imperial Era',
    dynastyId: 'maurya',
    region: 'Subcontinent-wide (with major southern provinces in Karnataka)',
    image: 'assets/images/artifacts/sarnath-lion-capital.jpg',
    summary: 'Chandragupta Maurya unified northern India and expanded into the Deccan, while Emperor Ashoka left enduring stone edicts across Karnataka—including the Maski inscription that first revealed Ashoka’s personal name.',
    overlapNote: 'Succeeds the Nanda dynasty; following Mauryan decline around 185 BCE, the Satavahanas rose across the Deccan.',
    achievements: [
      'Maski Minor Rock Edict (Raichur) confirmed "Devanampiya" was Emperor Ashoka',
      'Monumental Chunar sandstone pillars and polished stone sculpture',
      'Spread of Buddhist missions and ethical rock edicts in Prakrit using Brahmi script'
    ],
    architecture: 'Stupas, polished sandstone monolithic columns, and Barabar rock-cut chambers.',
    artifactIds: ['art-01', 'art-02', 'art-03', 'art-04', 'art-05'],
    facts: [
      'Karnataka holds one of the highest concentrations of Ashokan Minor Rock Edicts in India (Raichur, Koppal, Chitradurga, Ballari, and Kalaburagi districts).'
    ]
  },
  {
    id: 'tl-gupta',
    period: 'c. 319 – 550 CE',
    sortYear: 400,
    title: 'Gupta Empire (Parallel to Early Kadambas in Karnataka)',
    eraLabel: 'Classical Golden Age',
    dynastyId: 'gupta',
    region: 'Northern & Central India (overlapping with Kadamba & Western Ganga rule in Karnataka)',
    image: 'assets/images/artifacts/gupta-gold-coin.jpg',
    summary: 'While the Guptas nurtured classical Sanskrit scholarship, gold coinage, and early stone temples in the north, Karnataka witnessed the birth of its first indigenous royal dynasties—the Kadambas of Banavasi (c. 345 CE) and the Western Gangas—giving us the Halmidi Kannada inscription (c. 450 CE).',
    overlapNote: 'Explicitly overlaps with the Kadamba Dynasty (c. 345–540 CE) and early Western Ganga Dynasty (c. 350–1000 CE).',
    achievements: [
      'Halmidi Inscription (c. 450 CE): earliest known stone inscription in the Kannada script and language',
      'Gupta gold Dinars and Dashavatara Temple at Deogarh',
      'Breakthroughs in decimal positional numerals and astronomy by Aryabhata'
    ],
    architecture: 'Early structural stone temples (Deogarh, Sanchi Temple 17) and Kadamba stepped pyramidal shikharas.',
    artifactIds: ['art-06', 'art-07', 'art-08'],
    facts: [
      'A classic replica/preservation of the Halmidi inscription stands as a foundational milestone of Kannada epigraphy.'
    ]
  },
  {
    id: 'tl-chalukya',
    period: 'c. 543 – 753 CE (Badami) & 973 – 1189 CE (Kalyani)',
    sortYear: 634,
    title: 'Chalukya Dynasty',
    eraLabel: 'Cradle of Indian Temple Architecture',
    dynastyId: 'chalukya',
    region: 'Badami, Aihole, Pattadakal & Basavakalyan (Karnataka)',
    image: 'assets/images/artifacts/badami-cave3-vishnu.jpg',
    summary: 'The Badami Chalukyas pioneered rock-cut sandstone cave shrines and experimental structural temples across the Malaprabha river valley, culminating in the UNESCO monuments at Pattadakal.',
    overlapNote: 'Overlapped and contended with the Pallavas of Kanchipuram and later gave way to the Rashtrakutas before reviving as the Western (Kalyani) Chalukyas.',
    achievements: [
      'Badami Cave III inscription (578 CE) dated precisely in the Saka era by Mangalesha',
      'Aihole Meguti inscription (634 CE) praising Pulakeshin II’s victory over Harsha',
      'Synthesis of northern Nagara and southern Dravida temple forms at Pattadakal'
    ],
    architecture: 'Rock-cut caves at Badami, apsidal Durga Temple at Aihole, and Virupaksha Temple at Pattadakal.',
    artifactIds: ['art-09', 'art-10', 'art-11', 'art-12', 'art-13'],
    facts: [
      'Pattadakal features both Rekha-Nagara and Dravida vimanas standing side by side within the same royal complex.'
    ]
  },
  {
    id: 'tl-rashtrakuta',
    period: 'c. 753 – 982 CE',
    sortYear: 850,
    title: 'Rashtrakuta Dynasty',
    eraLabel: 'Deccan Imperial Hegemony & Early Kannada Letters',
    dynastyId: 'rashtrakuta',
    region: 'Manyakheta (Karnataka) & Ellora (Maharashtra)',
    image: 'assets/images/artifacts/gommateshwara-shravanabelagola.jpg',
    summary: 'Ruling from Manyakheta in Karnataka, the Rashtrakutas carved the monolithic Kailasa Temple at Ellora and patronized Kavirajamarga. Their Western Ganga allies erected the colossal Gommateshwara monolith at Shravanabelagola in c. 981 CE.',
    overlapNote: 'Overlapped with the Western Ganga Dynasty (who remained key allies and erected Gommateshwara c. 981 CE) and the rising Imperial Cholas.',
    achievements: [
      'Carving of the monolithic Kailasa Temple (Cave 16) at Ellora under Krishna I',
      'Kavirajamarga (c. 850 CE) under Amoghavarsha I, landmark treatise on Kannada poetry',
      'Erection of the 17.5 m Gommateshwara monolith at Shravanabelagola under Ganga minister Chavundaraya'
    ],
    architecture: 'Monolithic basalt excavation at Ellora and monumental granite Jain sculpture at Shravanabelagola.',
    artifactIds: ['art-14', 'art-15', 'art-16', 'art-17'],
    facts: [
      'Arab traveler Al-Masudi described the Rashtrakuta empire as one of the four great empires of the contemporary world.'
    ]
  },
  {
    id: 'tl-chola',
    period: 'c. 848 – 1279 CE',
    sortYear: 1010,
    title: 'Imperial Chola Dynasty',
    eraLabel: 'Granite Architecture & Sacred Bronzes',
    dynastyId: 'chola',
    region: 'Thanjavur & Kaveri Delta, extending into southeastern Karnataka',
    image: 'assets/images/artifacts/brihadisvara-thanjavur.jpg',
    summary: 'Under Rajaraja I and Rajendra I, the Cholas raised soaring granite temples at Thanjavur and Gangaikondacholapuram and perfected lost-wax bronze casting of deities like Nataraja.',
    overlapNote: 'Directly overlapped and competed with the Kalyani Chalukyas (973–1189 CE) and the early Hoysalas (1026–1343 CE).',
    achievements: [
      'Completion of the Brihadisvara Temple at Thanjavur (c. 1010 CE)',
      'Mastery of solid lost-wax Chola bronze sculptures',
      'Naval expeditions across the Bay of Bengal and extensive temple inscription archives'
    ],
    architecture: 'Monumental Dravida granite vimanas with interlocking stone corbelled vaults.',
    artifactIds: ['art-18', 'art-19'],
    facts: [
      'The Brihadisvara Temple’s monolithic-looking granite shikhara capstone weighs approximately 80 tonnes.'
    ]
  },
  {
    id: 'tl-hoysala',
    period: 'c. 1026 – 1343 CE',
    sortYear: 1150,
    title: 'Hoysala Empire',
    eraLabel: 'Chloritic Schist Virtuosity',
    dynastyId: 'hoysala',
    region: 'Belur, Halebidu & Somanathapura (Karnataka)',
    image: 'assets/images/artifacts/somanathapura-keshava.jpg',
    summary: 'Beginning as hill chieftains in Malnad, the Hoysalas turned soft soapstone into astonishingly detailed temples on star-shaped plinths, celebrated globally as the Sacred Ensembles of the Hoysalas.',
    overlapNote: 'Initially feudatories of the Kalyani Chalukyas; later overlapped with the Seuna Yadavas of Devagiri and declining Cholas.',
    achievements: [
      'Chennakeshava Temple at Belur (commissioned 1117 CE by Vishnuvardhana after Talakad victory)',
      'Intricate Shila Balika (Madanika) bracket sculptures and lathe-turned columns',
      'Signed artist inscriptions (e.g., Ruvari Mallitamma at Somanathapura, Dasoja at Belur)'
    ],
    architecture: 'Stellate jagati platforms, multi-shrine (trikuta) temples, and richly carved friezes in chloritic schist.',
    artifactIds: ['art-20', 'art-21', 'art-22', 'art-23', 'art-24'],
    facts: [
      'Unlike most ancient Indian temples where artisans remained anonymous, over 80 Hoysala sculptors signed their works on stone.'
    ]
  },
  {
    id: 'tl-vijayanagara',
    period: '1336 – 1646 CE',
    sortYear: 1515,
    title: 'Vijayanagara Empire',
    eraLabel: 'Imperial Hampi & Cultural Renaissance',
    dynastyId: 'vijayanagara',
    region: 'Hampi / Vijayanagara (Karnataka) & Peninsular South India',
    image: 'assets/images/artifacts/hampi-narasimha.jpg',
    summary: 'Founded along the banks of the Tungabhadra in 1336 CE, Vijayanagara stood for over three centuries as South India’s premier empire, reaching its zenith under Emperor Krishnadevaraya (r. 1509–1529).',
    overlapNote: 'Coexisted and contested territories with the Bahmani Sultanate and later the Deccan Sultanates; its feudatories (Wodeyars and Nayakas) continued its legacy.',
    achievements: [
      'Urban metropolis at Hampi featuring the Vittala Stone Chariot and musical granite pillars',
      'Flourishing of Haridasa devotional music (Purandara Dasa) and Vijayanagara gold Varaha coins',
      'Syncretic court architecture blending granite mandapas with Indo-Islamic domes and arches'
    ],
    architecture: 'Boulder-integrated temple complexes, colossal monoliths (Ugra Narasimha), stepped pushkaranis, and royal enclosures.',
    artifactIds: ['art-25', 'art-26', 'art-27', 'art-28', 'art-29'],
    facts: [
      '16th-century Portuguese traveler Domingo Paes compared Hampi’s grandeur and population to Rome.'
    ]
  },
  {
    id: 'tl-wodeyar',
    period: '1399 – 1947 CE',
    sortYear: 1850,
    title: 'Wodeyar Dynasty of Mysuru',
    eraLabel: 'Royal Arts, Crafts & Modernizing State',
    dynastyId: 'wodeyar',
    region: 'Mysuru & Southern Karnataka',
    image: 'assets/images/artifacts/mysore-painting.jpg',
    summary: 'Originating in 1399 CE as Vijayanagara vassals and enduring through periods of sovereign expansion and 19th–20th-century princely modernization, the Wodeyars shaped Mysuru’s enduring painting, music, palace architecture, and civic heritage.',
    overlapNote: 'Overlapped with Vijayanagara (1399–1646), the Hyder Ali & Tipu Sultan interregnum (1761–1799), and the British Colonial Era (1799–1947).',
    achievements: [
      'Traditional Mysore gold-leaf gesso painting and Channapatna lacquerware patronage',
      'Construction of the Ambavilasa Mysore Palace (1897–1912)',
      'Progressive state institutions under Nalvadi Krishnaraja Wodeyar IV (1902–1940)'
    ],
    architecture: 'Indo-Saracenic palaces, classical mandapa pavilions, and heritage civic landmarks in Mysuru and Bengaluru.',
    artifactIds: ['art-30', 'art-31', 'art-32'],
    facts: [
      'Maharaja Krishnaraja Wodeyar III authored works on art, games, and Kannada literature, nurturing the Mysore painting tradition.'
    ]
  },
  {
    id: 'tl-colonial',
    period: 'c. 1757 – 1947 CE',
    sortYear: 1900,
    title: 'Colonial Period & Archaeological Rediscovery',
    eraLabel: 'Princely States & Heritage Documentation',
    dynastyId: 'wodeyar',
    region: 'Pan-India (including Mysore Princely State and Bombay/Madras Presidencies in Karnataka)',
    image: 'assets/images/artifacts/mysore-palace.jpg',
    summary: 'Alongside British administrative control and the Indian Independence movement, the 19th and early 20th centuries saw systematic archaeological surveys, decipherment of Brahmi script (James Prinsep, 1837), and founding of regional museums such as the Government Museum in Bengaluru (1865) and Epigraphia Carnatica (B.L. Rice).',
    overlapNote: 'Coexisted with princely rule under the Wodeyars of Mysuru (1799–1947).',
    achievements: [
      'Publication of Epigraphia Carnatica documenting thousands of Kannada and Sanskrit inscriptions',
      'Establishment of the Archaeological Survey of India (1861) and Mysore Archaeological Department',
      'Preservation and photographic documentation of Hampi, Belur, Halebidu, and Badami'
    ],
    architecture: 'Neoclassical civic museums, Indo-Saracenic palaces, and railway-era stone stations.',
    artifactIds: ['art-31', 'art-34'],
    facts: [
      'B. Lewis Rice documented nearly 9,000 inscriptions across the Mysore region in Epigraphia Carnatica (1894–1905).'
    ]
  },
  {
    id: 'tl-independent',
    period: '1947 CE – Present',
    sortYear: 1973,
    title: 'Independent India & Heritage Conservation',
    eraLabel: 'Living Heritage & Digital Preservation',
    dynastyId: 'modern',
    region: 'Republic of India & Unified State of Karnataka (1956 / renamed 1973)',
    image: 'assets/images/artifacts/hampi-stone-chariot.jpg',
    summary: 'Following Independence in 1947 and linguistic state reorganization in 1956 (renamed Karnataka in 1973), India adopted the Lion Capital of Ashoka as its State Emblem and expanded conservation of Pattadakal, Hampi, and the Sacred Ensembles of the Hoysalas as UNESCO World Heritage Sites.',
    overlapNote: 'Builds continuously upon archaeological stewardship initiated in earlier centuries.',
    achievements: [
      'Adoption of the Sarnath Lion Capital as the National Emblem of India (1950)',
      'UNESCO World Heritage inscriptions for Pattadakal (1987), Hampi (1986), and Hoysala Ensembles (2023)',
      'Digital museum archiving, 3D documentation, and open heritage education'
    ],
    architecture: 'Conservation of historic monuments alongside modern museum pavilions and digital heritage platforms.',
    artifactIds: ['art-01', 'art-12', 'art-23', 'art-25'],
    facts: [
      'In September 2023, the Sacred Ensembles of the Hoysalas (Belur, Halebidu, Somanathapura) became India’s 42nd UNESCO World Heritage Site.'
    ]
  }
];
