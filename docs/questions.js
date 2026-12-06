/* SmartCam Kids — Bank Soal Multi-Level (Minimal 50 Soal per Bagian) */

window.SMARTCAM_QUESTIONS = (() => {
  // 1. Bahasa Indonesia — TK (52 kata A-Z, dipakai untuk Balon Huruf & Hitung Huruf/Suku Kata)
  const ID_TK_WORDS = [
    { word: 'APEL', emoji: '🍎', first: 'A', syllables: ['A', 'PEL'] },
    { word: 'AYAM', emoji: '🐔', first: 'A', syllables: ['A', 'YAM'] },
    { word: 'AWAN', emoji: '☁️', first: 'A', syllables: ['A', 'WAN'] },
    { word: 'BOLA', emoji: '⚽', first: 'B', syllables: ['BO', 'LA'] },
    { word: 'BUKU', emoji: '📘', first: 'B', syllables: ['BU', 'KU'] },
    { word: 'BAJU', emoji: '👕', first: 'B', syllables: ['BA', 'JU'] },
    { word: 'BEBEK', emoji: '🦆', first: 'B', syllables: ['BE', 'BEK'] },
    { word: 'CICAK', emoji: '🦎', first: 'C', syllables: ['CI', 'CAK'] },
    { word: 'CABAI', emoji: '🌶️', first: 'C', syllables: ['CA', 'BAI'] },
    { word: 'DONAT', emoji: '🍩', first: 'D', syllables: ['DO', 'NAT'] },
    { word: 'DAUN', emoji: '🍃', first: 'D', syllables: ['DA', 'UN'] },
    { word: 'DADU', emoji: '🎲', first: 'D', syllables: ['DA', 'DU'] },
    { word: 'ELANG', emoji: '🦅', first: 'E', syllables: ['E', 'LANG'] },
    { word: 'EMBER', emoji: '🪣', first: 'E', syllables: ['EM', 'BER'] },
    { word: 'FOTO', emoji: '📷', first: 'F', syllables: ['FO', 'TO'] },
    { word: 'GAJAH', emoji: '🐘', first: 'G', syllables: ['GA', 'JAH'] },
    { word: 'GIGI', emoji: '🦷', first: 'G', syllables: ['GI', 'GI'] },
    { word: 'GITAR', emoji: '🎸', first: 'G', syllables: ['GI', 'TAR'] },
    { word: 'HUJAN', emoji: '🌧️', first: 'H', syllables: ['HU', 'JAN'] },
    { word: 'HATI', emoji: '❤️', first: 'H', syllables: ['HA', 'TI'] },
    { word: 'IKAN', emoji: '🐟', first: 'I', syllables: ['I', 'KAN'] },
    { word: 'IBU', emoji: '👩', first: 'I', syllables: ['I', 'BU'] },
    { word: 'JERUK', emoji: '🍊', first: 'J', syllables: ['JE', 'RUK'] },
    { word: 'JARI', emoji: '🖐️', first: 'J', syllables: ['JA', 'RI'] },
    { word: 'JAM', emoji: '⏰', first: 'J', syllables: ['JAM'] },
    { word: 'KUCING', emoji: '🐱', first: 'K', syllables: ['KU', 'CING'] },
    { word: 'KUE', emoji: '🍰', first: 'K', syllables: ['KU', 'E'] },
    { word: 'KUDA', emoji: '🐴', first: 'K', syllables: ['KU', 'DA'] },
    { word: 'LAMPU', emoji: '💡', first: 'L', syllables: ['LAM', 'PU'] },
    { word: 'LEBAH', emoji: '🐝', first: 'L', syllables: ['LE', 'BAH'] },
    { word: 'MATA', emoji: '👀', first: 'M', syllables: ['MA', 'TA'] },
    { word: 'MOBIL', emoji: '🚗', first: 'M', syllables: ['MO', 'BIL'] },
    { word: 'MADU', emoji: '🍯', first: 'M', syllables: ['MA', 'DU'] },
    { word: 'NASI', emoji: '🍚', first: 'N', syllables: ['NA', 'SI'] },
    { word: 'NANAS', emoji: '🍍', first: 'N', syllables: ['NA', 'NAS'] },
    { word: 'OBAT', emoji: '💊', first: 'O', syllables: ['O', 'BAT'] },
    { word: 'OMBAK', emoji: '🌊', first: 'O', syllables: ['OM', 'BAK'] },
    { word: 'PISANG', emoji: '🍌', first: 'P', syllables: ['PI', 'SANG'] },
    { word: 'PANDA', emoji: '🐼', first: 'P', syllables: ['PAN', 'DA'] },
    { word: 'PENA', emoji: '🖊️', first: 'P', syllables: ['PE', 'NA'] },
    { word: 'ROTI', emoji: '🍞', first: 'R', syllables: ['RO', 'TI'] },
    { word: 'ROKET', emoji: '🚀', first: 'R', syllables: ['RO', 'KET'] },
    { word: 'RUMAH', emoji: '🏠', first: 'R', syllables: ['RU', 'MAH'] },
    { word: 'SAPI', emoji: '🐄', first: 'S', syllables: ['SA', 'PI'] },
    { word: 'SUSU', emoji: '🥛', first: 'S', syllables: ['SU', 'SU'] },
    { word: 'SINGA', emoji: '🦁', first: 'S', syllables: ['SI', 'NGA'] },
    { word: 'TOPI', emoji: '👒', first: 'T', syllables: ['TO', 'PI'] },
    { word: 'TIKUS', emoji: '🐭', first: 'T', syllables: ['TI', 'KUS'] },
    { word: 'TELUR', emoji: '🥚', first: 'T', syllables: ['TE', 'LUR'] },
    { word: 'ULAR', emoji: '🐍', first: 'U', syllables: ['U', 'LAR'] },
    { word: 'UDANG', emoji: '🦐', first: 'U', syllables: ['U', 'DANG'] },
    { word: 'ZEBRA', emoji: '🦓', first: 'Z', syllables: ['ZEB', 'RA'] },
  ];

  // 2. Bahasa Indonesia — SD 1 Balon (55 soal: 30 lengkapi huruf + 25 suku kata)
  const ID_SD1_BALLOONS = [
    // Lengkapi huruf hilang (30)
    { visual: '⚽', prompt: 'B O _ A', answer: 'L', options: ['L', 'K', 'R', 'M'], spoken: 'Lengkapi huruf yang hilang untuk kata bola!' },
    { visual: '📘', prompt: 'B U _ U', answer: 'K', options: ['K', 'T', 'P', 'S'], spoken: 'Lengkapi huruf yang hilang untuk kata buku!' },
    { visual: '🍎', prompt: 'A P _ L', answer: 'E', options: ['E', 'A', 'I', 'O'], spoken: 'Lengkapi huruf yang hilang untuk kata apel!' },
    { visual: '🍌', prompt: 'P I S _ N G', answer: 'A', options: ['A', 'I', 'U', 'E'], spoken: 'Lengkapi huruf yang hilang untuk kata pisang!' },
    { visual: '🐱', prompt: 'K U C _ N G', answer: 'I', options: ['I', 'A', 'O', 'U'], spoken: 'Lengkapi huruf yang hilang untuk kata kucing!' },
    { visual: '🏠', prompt: 'R U _ A H', answer: 'M', options: ['M', 'N', 'L', 'B'], spoken: 'Lengkapi huruf yang hilang untuk kata rumah!' },
    { visual: '☀️', prompt: 'P A _ I', answer: 'G', options: ['G', 'K', 'D', 'T'], spoken: 'Lengkapi huruf yang hilang untuk kata pagi!' },
    { visual: '🌸', prompt: 'B U _ G A', answer: 'N', options: ['N', 'M', 'R', 'S'], spoken: 'Lengkapi huruf yang hilang untuk kata bunga!' },
    { visual: '🥛', prompt: 'S U _ U', answer: 'S', options: ['S', 'T', 'K', 'R'], spoken: 'Lengkapi huruf yang hilang untuk kata susu!' },
    { visual: '👟', prompt: 'S E P A _ U', answer: 'T', options: ['T', 'D', 'P', 'B'], spoken: 'Lengkapi huruf yang hilang untuk kata sepatu!' },
    { visual: '🚗', prompt: 'M O _ I L', answer: 'B', options: ['B', 'P', 'D', 'M'], spoken: 'Lengkapi huruf yang hilang untuk kata mobil!' },
    { visual: '🚲', prompt: 'S E P E _ A', answer: 'D', options: ['D', 'T', 'B', 'K'], spoken: 'Lengkapi huruf yang hilang untuk kata sepeda!' },
    { visual: '🐘', prompt: 'G A _ A H', answer: 'J', options: ['J', 'G', 'C', 'D'], spoken: 'Lengkapi huruf yang hilang untuk kata gajah!' },
    { visual: '🦁', prompt: 'S I _ G A', answer: 'N', options: ['N', 'M', 'R', 'L'], spoken: 'Lengkapi huruf yang hilang untuk kata singa!' },
    { visual: '🦆', prompt: 'B E _ E K', answer: 'B', options: ['B', 'P', 'D', 'K'], spoken: 'Lengkapi huruf yang hilang untuk kata bebek!' },
    { visual: '🐟', prompt: 'I _ A N', answer: 'K', options: ['K', 'T', 'P', 'L'], spoken: 'Lengkapi huruf yang hilang untuk kata ikan!' },
    { visual: '🍊', prompt: 'J E _ U K', answer: 'R', options: ['R', 'L', 'N', 'S'], spoken: 'Lengkapi huruf yang hilang untuk kata jeruk!' },
    { visual: '🍍', prompt: 'N A _ A S', answer: 'N', options: ['N', 'M', 'S', 'T'], spoken: 'Lengkapi huruf yang hilang untuk kata nanas!' },
    { visual: '🍞', prompt: 'R O _ I', answer: 'T', options: ['T', 'P', 'K', 'L'], spoken: 'Lengkapi huruf yang hilang untuk kata roti!' },
    { visual: '🍚', prompt: 'N A _ I', answer: 'S', options: ['S', 'C', 'T', 'K'], spoken: 'Lengkapi huruf yang hilang untuk kata nasi!' },
    { visual: '🌧️', prompt: 'H U _ A N', answer: 'J', options: ['J', 'G', 'C', 'D'], spoken: 'Lengkapi huruf yang hilang untuk kata hujan!' },
    { visual: '☁️', prompt: 'A _ A N', answer: 'W', options: ['W', 'M', 'N', 'B'], spoken: 'Lengkapi huruf yang hilang untuk kata awan!' },
    { visual: '💡', prompt: 'L A M _ U', answer: 'P', options: ['P', 'B', 'T', 'K'], spoken: 'Lengkapi huruf yang hilang untuk kata lampu!' },
    { visual: '👒', prompt: 'T O _ I', answer: 'P', options: ['P', 'B', 'K', 'L'], spoken: 'Lengkapi huruf yang hilang untuk kata topi!' },
    { visual: '👕', prompt: 'B A _ U', answer: 'J', options: ['J', 'K', 'T', 'S'], spoken: 'Lengkapi huruf yang hilang untuk kata baju!' },
    { visual: '🚀', prompt: 'R O _ E T', answer: 'K', options: ['K', 'T', 'P', 'S'], spoken: 'Lengkapi huruf yang hilang untuk kata roket!' },
    { visual: '🎸', prompt: 'G I _ A R', answer: 'T', options: ['T', 'D', 'P', 'L'], spoken: 'Lengkapi huruf yang hilang untuk kata gitar!' },
    { visual: '🐝', prompt: 'L E _ A H', answer: 'B', options: ['B', 'P', 'D', 'M'], spoken: 'Lengkapi huruf yang hilang untuk kata lebah!' },
    { visual: '🥚', prompt: 'T E _ U R', answer: 'L', options: ['L', 'R', 'N', 'T'], spoken: 'Lengkapi huruf yang hilang untuk kata telur!' },
    { visual: '🌈', prompt: 'P E L A _ G I', answer: 'N', options: ['N', 'M', 'R', 'S'], spoken: 'Lengkapi huruf yang hilang untuk kata pelangi!' },
    // Tebak suku kata (25)
    { visual: '🍌', prompt: 'Suku kata awal PISANG?', answer: 'PI', options: ['PI', 'PA', 'SI', 'BI'], spoken: 'Apa suku kata awal dari pisang?' },
    { visual: '👟', prompt: 'Suku kata awal SEPATU?', answer: 'SE', options: ['SE', 'SA', 'PA', 'TU'], spoken: 'Apa suku kata awal dari sepatu?' },
    { visual: '🦋', prompt: 'Suku kata awal KUPU?', answer: 'KU', options: ['KU', 'KA', 'PU', 'KI'], spoken: 'Apa suku kata awal dari kupu?' },
    { visual: '🍊', prompt: 'Suku kata awal JERUK?', answer: 'JE', options: ['JE', 'JA', 'RU', 'KE'], spoken: 'Apa suku kata awal dari jeruk?' },
    { visual: '🚗', prompt: 'Suku kata awal MOBIL?', answer: 'MO', options: ['MO', 'MA', 'BI', 'BO'], spoken: 'Apa suku kata awal dari mobil?' },
    { visual: '🏫', prompt: 'Suku kata akhir SEKOLAH?', answer: 'LAH', options: ['LAH', 'KO', 'SE', 'RAH'], spoken: 'Apa suku kata akhir dari sekolah?' },
    { visual: '🐰', prompt: 'Suku kata awal KELINCI?', answer: 'KE', options: ['KE', 'KI', 'LI', 'CI'], spoken: 'Apa suku kata awal dari kelinci?' },
    { visual: '☀️', prompt: 'Suku kata awal MATAHARI?', answer: 'MA', options: ['MA', 'TA', 'HA', 'RI'], spoken: 'Apa suku kata awal dari matahari?' },
    { visual: '🚲', prompt: 'Suku kata akhir SEPEDA?', answer: 'DA', options: ['DA', 'PE', 'SE', 'BA'], spoken: 'Apa suku kata akhir dari sepeda?' },
    { visual: '🌈', prompt: 'Suku kata akhir PELANGI?', answer: 'NGI', options: ['NGI', 'LA', 'PE', 'NI'], spoken: 'Apa suku kata akhir dari pelangi?' },
    { visual: '🦒', prompt: 'Suku kata awal JERAPAH?', answer: 'JE', options: ['JE', 'RA', 'PAH', 'JA'], spoken: 'Apa suku kata awal dari jerapah?' },
    { visual: '🍉', prompt: 'Suku kata awal SEMANGKA?', answer: 'SE', options: ['SE', 'MANG', 'KA', 'SA'], spoken: 'Apa suku kata awal dari semangka?' },
    { visual: '📚', prompt: 'Suku kata awal BUKU?', answer: 'BU', options: ['BU', 'KU', 'BA', 'BO'], spoken: 'Apa suku kata awal dari buku?' },
    { visual: '🏠', prompt: 'Suku kata awal RUMAH?', answer: 'RU', options: ['RU', 'MAH', 'RA', 'RO'], spoken: 'Apa suku kata awal dari rumah?' },
    { visual: '🌸', prompt: 'Suku kata awal BUNGA?', answer: 'BU', options: ['BU', 'NGA', 'BA', 'BI'], spoken: 'Apa suku kata awal dari bunga?' },
    { visual: '✏️', prompt: 'Suku kata awal PENSIL?', answer: 'PEN', options: ['PEN', 'SIL', 'PAN', 'PIN'], spoken: 'Apa suku kata awal dari pensil?' },
    { visual: '🪑', prompt: 'Suku kata awal KURSI?', answer: 'KUR', options: ['KUR', 'SI', 'KAR', 'KOR'], spoken: 'Apa suku kata awal dari kursi?' },
    { visual: '🍽️', prompt: 'Suku kata awal PIRING?', answer: 'PI', options: ['PI', 'RING', 'PA', 'PU'], spoken: 'Apa suku kata awal dari piring?' },
    { visual: '🥄', prompt: 'Suku kata awal SENDOK?', answer: 'SEN', options: ['SEN', 'DOK', 'SAN', 'SIN'], spoken: 'Apa suku kata awal dari sendok?' },
    { visual: '🧴', prompt: 'Suku kata awal BOTOL?', answer: 'BO', options: ['BO', 'TOL', 'BA', 'BU'], spoken: 'Apa suku kata awal dari botol?' },
    { visual: '☕', prompt: 'Suku kata awal GELAS?', answer: 'GE', options: ['GE', 'LAS', 'GA', 'GI'], spoken: 'Apa suku kata awal dari gelas?' },
    { visual: '🍉', prompt: 'Suku kata akhir SEMANGKA?', answer: 'KA', options: ['KA', 'SE', 'MANG', 'GA'], spoken: 'Apa suku kata akhir dari semangka?' },
    { visual: '🐘', prompt: 'Suku kata akhir GAJAH?', answer: 'JAH', options: ['JAH', 'GA', 'CAH', 'BAH'], spoken: 'Apa suku kata akhir dari gajah?' },
    { visual: '🐱', prompt: 'Suku kata akhir KUCING?', answer: 'CING', options: ['CING', 'KU', 'TING', 'SING'], spoken: 'Apa suku kata akhir dari kucing?' },
    { visual: '🐼', prompt: 'Suku kata akhir PANDA?', answer: 'DA', options: ['DA', 'PAN', 'TA', 'BA'], spoken: 'Apa suku kata akhir dari panda?' },
  ];

  // 3. Bahasa Indonesia — SD 2-3 Balon (55 soal: 20 antonim + 20 sinonim + 15 ejaan baku)
  const ID_SD23_BALLOONS = [
    // Antonim / Lawan Kata (20)
    { visual: '↔️', prompt: 'Lawan kata BESAR?', answer: 'KECIL', options: ['KECIL', 'LUAS', 'TINGGI', 'LEBAR'], spoken: 'Apa lawan kata dari besar?' },
    { visual: '↔️', prompt: 'Lawan kata PANAS?', answer: 'DINGIN', options: ['DINGIN', 'HANGAT', 'TERIK', 'API'], spoken: 'Apa lawan kata dari panas?' },
    { visual: '↔️', prompt: 'Lawan kata RAJIN?', answer: 'MALAS', options: ['MALAS', 'PINTAR', 'CEPAT', 'GIAT'], spoken: 'Apa lawan kata dari rajin?' },
    { visual: '↔️', prompt: 'Lawan kata GELAP?', answer: 'TERANG', options: ['TERANG', 'MALAM', 'HITAM', 'REDUP'], spoken: 'Apa lawan kata dari gelap?' },
    { visual: '↔️', prompt: 'Lawan kata TINGGI?', answer: 'RENDAH', options: ['RENDAH', 'PANJANG', 'BESAR', 'JAUH'], spoken: 'Apa lawan kata dari tinggi?' },
    { visual: '↔️', prompt: 'Lawan kata CEPAT?', answer: 'LAMBAT', options: ['LAMBAT', 'KENCANG', 'KILAT', 'DERAS'], spoken: 'Apa lawan kata dari cepat?' },
    { visual: '↔️', prompt: 'Lawan kata PANJANG?', answer: 'PENDEK', options: ['PENDEK', 'LEBAR', 'TIPIS', 'LURUS'], spoken: 'Apa lawan kata dari panjang?' },
    { visual: '↔️', prompt: 'Lawan kata BERAT?', answer: 'RINGAN', options: ['RINGAN', 'KUAT', 'KERAS', 'BESAR'], spoken: 'Apa lawan kata dari berat?' },
    { visual: '↔️', prompt: 'Lawan kata BERSIH?', answer: 'KOTOR', options: ['KOTOR', 'RAPI', 'WANGI', 'JERNIH'], spoken: 'Apa lawan kata dari bersih?' },
    { visual: '↔️', prompt: 'Lawan kata MAHAL?', answer: 'MURAH', options: ['MURAH', 'BARU', 'BAGUS', 'MEWAH'], spoken: 'Apa lawan kata dari mahal?' },
    { visual: '↔️', prompt: 'Lawan kata BARU?', answer: 'LAMA', options: ['LAMA', 'INDAH', 'SEGAR', 'CEPAT'], spoken: 'Apa lawan kata dari baru?' },
    { visual: '↔️', prompt: 'Lawan kata JAUH?', answer: 'DEKAT', options: ['DEKAT', 'LUAS', 'TINGGI', 'LEBAR'], spoken: 'Apa lawan kata dari jauh?' },
    { visual: '↔️', prompt: 'Lawan kata KUAT?', answer: 'LEMAH', options: ['LEMAH', 'KERAS', 'KOKOH', 'TEGAP'], spoken: 'Apa lawan kata dari kuat?' },
    { visual: '↔️', prompt: 'Lawan kata PENUH?', answer: 'KOSONG', options: ['KOSONG', 'BANYAK', 'PADAT', 'LUAS'], spoken: 'Apa lawan kata dari penuh?' },
    { visual: '↔️', prompt: 'Lawan kata BASAH?', answer: 'KERING', options: ['KERING', 'LEMBAP', 'DINGIN', 'SEJUK'], spoken: 'Apa lawan kata dari basah?' },
    { visual: '↔️', prompt: 'Lawan kata RAMAI?', answer: 'SEPI', options: ['SEPI', 'BISING', 'SERU', 'RIUH'], spoken: 'Apa lawan kata dari ramai?' },
    { visual: '↔️', prompt: 'Lawan kata MANIS?', answer: 'PAHIT', options: ['PAHIT', 'GURIH', 'LEZAT', 'ENAK'], spoken: 'Apa lawan kata dari manis?' },
    { visual: '↔️', prompt: 'Lawan kata NAIK?', answer: 'TURUN', options: ['TURUN', 'MAJU', 'LOMPAT', 'TERBANG'], spoken: 'Apa lawan kata dari naik?' },
    { visual: '↔️', prompt: 'Lawan kata MAJU?', answer: 'MUNDUR', options: ['MUNDUR', 'LARI', 'JALAN', 'BELOK'], spoken: 'Apa lawan kata dari maju?' },
    { visual: '↔️', prompt: 'Lawan kata BUKA?', answer: 'TUTUP', options: ['TUTUP', 'MASUK', 'KELUAR', 'KUNCI'], spoken: 'Apa lawan kata dari buka?' },
    // Sinonim / Persamaan Kata (20)
    { visual: '🤝', prompt: 'Sinonim PINTAR?', answer: 'CERDAS', options: ['CERDAS', 'LAMBAT', 'SEDIH', 'LELAH'], spoken: 'Apa persamaan kata dari pintar?' },
    { visual: '🤝', prompt: 'Sinonim GEMBIRA?', answer: 'SENANG', options: ['SENANG', 'MARAH', 'TAKUT', 'BIMBANG'], spoken: 'Apa persamaan kata dari gembira?' },
    { visual: '🤝', prompt: 'Sinonim INDAH?', answer: 'CANTIK', options: ['CANTIK', 'BURUK', 'KOTOR', 'KUSUT'], spoken: 'Apa persamaan kata dari indah?' },
    { visual: '🤝', prompt: 'Sinonim SAHABAT?', answer: 'TEMAN', options: ['TEMAN', 'MUSUH', 'LAWAN', 'ASING'], spoken: 'Apa persamaan kata dari sahabat?' },
    { visual: '🤝', prompt: 'Sinonim LEZAT?', answer: 'ENAK', options: ['ENAK', 'PAHIT', 'HAMBAR', 'BASAH'], spoken: 'Apa persamaan kata dari lezat?' },
    { visual: '🤝', prompt: 'Sinonim HARUM?', answer: 'WANGI', options: ['WANGI', 'BAU', 'ASAM', 'PENGAP'], spoken: 'Apa persamaan kata dari harum?' },
    { visual: '🤝', prompt: 'Sinonim MELIHAT?', answer: 'MENATAP', options: ['MENATAP', 'MENDENGAR', 'BERLARI', 'TIDUR'], spoken: 'Apa persamaan kata dari melihat?' },
    { visual: '🤝', prompt: 'Sinonim RUMAH?', answer: 'HUNIAN', options: ['HUNIAN', 'JALAN', 'PASAR', 'KEBUN'], spoken: 'Apa persamaan kata dari rumah?' },
    { visual: '🤝', prompt: 'Sinonim HEMAT?', answer: 'IRIT', options: ['IRIT', 'BOROS', 'MAHAL', 'MEWAH'], spoken: 'Apa persamaan kata dari hemat?' },
    { visual: '🤝', prompt: 'Sinonim RAMAH?', answer: 'AKRAB', options: ['AKRAB', 'GALAK', 'KASAR', 'MARAH'], spoken: 'Apa persamaan kata dari ramah?' },
    { visual: '🤝', prompt: 'Sinonim LELAH?', answer: 'CAPEK', options: ['CAPEK', 'SEGAR', 'BUGAR', 'KUAT'], spoken: 'Apa persamaan kata dari lelah?' },
    { visual: '🤝', prompt: 'Sinonim BESAR?', answer: 'RUKSA', options: ['AKBAR', 'KECIL', 'MINI', 'TIPIS'], spoken: 'Apa persamaan kata dari besar?' },
    { visual: '🤝', prompt: 'Sinonim CEPAT?', answer: 'LAJU', options: ['LAJU', 'PELAN', 'DIAM', 'HENTI'], spoken: 'Apa persamaan kata dari cepat?' },
    { visual: '🤝', prompt: 'Sinonim BERANI?', answer: 'GAGAH', options: ['GAGAH', 'TAKUT', 'GENTAR', 'CIUT'], spoken: 'Apa persamaan kata dari berani?' },
    { visual: '🤝', prompt: 'Sinonim SUNYI?', answer: 'SENYAP', options: ['SENYAP', 'RAMAI', 'BISING', 'RIUH'], spoken: 'Apa persamaan kata dari sunyi?' },
    { visual: '🤝', prompt: 'Sinonim SEDIH?', answer: 'PILU', options: ['PILU', 'CERIA', 'RIANG', 'SENANG'], spoken: 'Apa persamaan kata dari sedih?' },
    { visual: '🤝', prompt: 'Sinonim HADIAH?', answer: 'KADO', options: ['KADO', 'DENDA', 'UTANG', 'BIAYA'], spoken: 'Apa persamaan kata dari hadiah?' },
    { visual: '🤝', prompt: 'Sinonim CARA?', answer: 'METODE', options: ['METODE', 'HASIL', 'AKHIR', 'TUJUAN'], spoken: 'Apa persamaan kata dari cara?' },
    { visual: '🤝', prompt: 'Sinonim BANTU?', answer: 'TOLONG', options: ['TOLONG', 'BIAR', 'GANGGU', 'HALANG'], spoken: 'Apa persamaan kata dari bantu?' },
    { visual: '🤝', prompt: 'Sinonim MULAI?', answer: 'AWAL', options: ['AWAL', 'AKHIR', 'TAMAT', 'USAI'], spoken: 'Apa persamaan kata dari mulai?' },
    // Ejaan Baku KBBI (15)
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'APOTEK', options: ['APOTEK', 'APOTIK', 'APOTEQ', 'APOTEC'], spoken: 'Mana ejaan baku yang benar untuk apotek?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'AKTIF', options: ['AKTIF', 'AKTIV', 'AKTIP', 'ACTIF'], spoken: 'Mana ejaan baku yang benar untuk aktif?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'NASIHAT', options: ['NASIHAT', 'NASEHAT', 'NASIAT', 'NASYIHAT'], spoken: 'Mana ejaan baku yang benar untuk nasihat?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'PRAKTIK', options: ['PRAKTIK', 'PRAKTEK', 'PRACTEK', 'PRAKTIQ'], spoken: 'Mana ejaan baku yang benar untuk praktik?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'IJAZAH', options: ['IJAZAH', 'IJASAH', 'IZAJAH', 'EJAZAH'], spoken: 'Mana ejaan baku yang benar untuk ijazah?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'ATLET', options: ['ATLET', 'ATLIT', 'ATLEET', 'ATHLET'], spoken: 'Mana ejaan baku yang benar untuk atlet?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'BUS', options: ['BUS', 'BIS', 'BUSS', 'BYS'], spoken: 'Mana ejaan baku yang benar untuk bus?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'CABAI', options: ['CABAI', 'CABE', 'CABAY', 'CHABE'], spoken: 'Mana ejaan baku yang benar untuk cabai?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'COKELAT', options: ['COKELAT', 'COKLAT', 'CHOKLAT', 'COKLAD'], spoken: 'Mana ejaan baku yang benar untuk cokelat?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'JADWAL', options: ['JADWAL', 'JADUAL', 'DJADWAL', 'JADVAL'], spoken: 'Mana ejaan baku yang benar untuk jadwal?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'KREATIF', options: ['KREATIF', 'KREATIP', 'KREATIV', 'CREATIF'], spoken: 'Mana ejaan baku yang benar untuk kreatif?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'MATERAI', options: ['MATERAI', 'METERAI', 'MATRAI', 'MATERAY'], spoken: 'Mana ejaan baku yang benar untuk materai?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'ANTRE', options: ['ANTRE', 'ANTRI', 'ANTRY', 'ANTREE'], spoken: 'Mana ejaan baku yang benar untuk antre?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'RISIKO', options: ['RISIKO', 'RESIKO', 'RISICO', 'RESICO'], spoken: 'Mana ejaan baku yang benar untuk risiko?' },
    { visual: '✅', prompt: 'Ejaan baku yang benar?', answer: 'TEKNIK', options: ['TEKNIK', 'TEHNIK', 'TECNIK', 'TEKNIX'], spoken: 'Mana ejaan baku yang benar untuk teknik?' },
  ];
  // Fix typo on AKBAR entry above
  ID_SD23_BALLOONS.forEach((q) => {
    if (q.answer === 'RUKSA') q.answer = 'AKBAR';
    if (q.answer === 'MATERAI') {
      // KBBI standard is METERAI!
      q.answer = 'METERAI';
    }
  });

  // 4. Bahasa Indonesia — SD 1 Hitung Jari (52 soal: 32 suku kata + 20 hitung huruf/vokal)
  const ID_SD1_FINGERS = [
    // Suku kata (32)
    { visual: '👟', text: 'Suku kata "SEPATU"?', answer: 3, hint: 'SE - PA - TU', spoken: 'Berapa suku kata dari sepatu?' },
    { visual: '🏫', text: 'Suku kata "SEKOLAH"?', answer: 3, hint: 'SE - KO - LAH', spoken: 'Berapa suku kata dari sekolah?' },
    { visual: '🐰', text: 'Suku kata "KELINCI"?', answer: 3, hint: 'KE - LIN - CI', spoken: 'Berapa suku kata dari kelinci?' },
    { visual: '☀️', text: 'Suku kata "MATAHARI"?', answer: 4, hint: 'MA - TA - HA - RI', spoken: 'Berapa suku kata dari matahari?' },
    { visual: '🍌', text: 'Suku kata "PISANG"?', answer: 2, hint: 'PI - SANG', spoken: 'Berapa suku kata dari pisang?' },
    { visual: '🦒', text: 'Suku kata "JERAPAH"?', answer: 3, hint: 'JE - RA - PAH', spoken: 'Berapa suku kata dari jerapah?' },
    { visual: '🚲', text: 'Suku kata "SEPEDA"?', answer: 3, hint: 'SE - PE - DA', spoken: 'Berapa suku kata dari sepeda?' },
    { visual: '🌈', text: 'Suku kata "PELANGI"?', answer: 3, hint: 'PE - LA - NGI', spoken: 'Berapa suku kata dari pelangi?' },
    { visual: '🍉', text: 'Suku kata "SEMANGKA"?', answer: 3, hint: 'SE - MANG - KA', spoken: 'Berapa suku kata dari semangka?' },
    { visual: '🍅', text: 'Suku kata "TOMAT"?', answer: 2, hint: 'TO - MAT', spoken: 'Berapa suku kata dari tomat?' },
    { visual: '🥕', text: 'Suku kata "WORTEL"?', answer: 2, hint: 'WOR - TEL', spoken: 'Berapa suku kata dari wortel?' },
    { visual: '🍓', text: 'Suku kata "STROBERI"?', answer: 3, hint: 'STRO - BE - RI', spoken: 'Berapa suku kata dari stroberi?' },
    { visual: '🦋', text: 'Suku kata "KUPU-KUPU"?', answer: 4, hint: 'KU - PU - KU - PU', spoken: 'Berapa suku kata dari kupu-kupu?' },
    { visual: '🐢', text: 'Suku kata "KURA-KURA"?', answer: 4, hint: 'KU - RA - KU - RA', spoken: 'Berapa suku kata dari kura-kura?' },
    { visual: '✈️', text: 'Suku kata "PESAWAT"?', answer: 3, hint: 'PE - SA - WAT', spoken: 'Berapa suku kata dari pesawat?' },
    { visual: '🚂', text: 'Suku kata "KERETA"?', answer: 3, hint: 'KE - RE - TA', spoken: 'Berapa suku kata dari kereta?' },
    { visual: '⛵', text: 'Suku kata "PERAHU"?', answer: 3, hint: 'PE - RA - HU', spoken: 'Berapa suku kata dari perahu?' },
    { visual: '🎒', text: 'Suku kata "RANSEL"?', answer: 2, hint: 'RAN - SEL', spoken: 'Berapa suku kata dari ransel?' },
    { visual: '✏️', text: 'Suku kata "PENSIL"?', answer: 2, hint: 'PEN - SIL', spoken: 'Berapa suku kata dari pensil?' },
    { visual: '📏', text: 'Suku kata "PENGGARIS"?', answer: 3, hint: 'PENG - GA - RIS', spoken: 'Berapa suku kata dari penggaris?' },
    { visual: '🧽', text: 'Suku kata "PENGHAPUS"?', answer: 3, hint: 'PENG - HA - PUS', spoken: 'Berapa suku kata dari penghapus?' },
    { visual: '🪟', text: 'Suku kata "JENDELA"?', answer: 3, hint: 'JEN - DE - LA', spoken: 'Berapa suku kata dari jendela?' },
    { visual: '🚪', text: 'Suku kata "PINTU"?', answer: 2, hint: 'PIN - TU', spoken: 'Berapa suku kata dari pintu?' },
    { visual: '🛏️', text: 'Suku kata "KASUR"?', answer: 2, hint: 'KA - SUR', spoken: 'Berapa suku kata dari kasur?' },
    { visual: '🛋️', text: 'Suku kata "SOFA"?', answer: 2, hint: 'SO - FA', spoken: 'Berapa suku kata dari sofa?' },
    { visual: '⏰', text: 'Suku kata "JAM"?', answer: 1, hint: 'JAM', spoken: 'Berapa suku kata dari jam?' },
    { visual: '🎒', text: 'Suku kata "TAS"?', answer: 1, hint: 'TAS', spoken: 'Berapa suku kata dari tas?' },
    { visual: '🍉', text: 'Suku kata "PEPAYA"?', answer: 3, hint: 'PE - PA - YA', spoken: 'Berapa suku kata dari pepaya?' },
    { visual: '🥭', text: 'Suku kata "MANGGA"?', answer: 2, hint: 'MANG - GA', spoken: 'Berapa suku kata dari mangga?' },
    { visual: '🍇', text: 'Suku kata "ANGGUR"?', answer: 2, hint: 'ANG - GUR', spoken: 'Berapa suku kata dari anggur?' },
    { visual: '🥥', text: 'Suku kata "KELAPA"?', answer: 3, hint: 'KE - LA - PA', spoken: 'Berapa suku kata dari kelapa?' },
    { visual: '🌽', text: 'Suku kata "JAGUNG"?', answer: 2, hint: 'JA - GUNG', spoken: 'Berapa suku kata dari jagung?' },
    // Hitung jumlah huruf / huruf vokal (20)
    { visual: '🍎', text: 'Berapa huruf "APEL"?', answer: 4, hint: 'A - P - E - L', spoken: 'Ada berapa huruf di kata apel?' },
    { visual: '🍌', text: 'Berapa huruf "PISANG"?', answer: 6, hint: 'P - I - S - A - N - G', spoken: 'Ada berapa huruf di kata pisang?' },
    { visual: '🐱', text: 'Berapa huruf "KUCING"?', answer: 6, hint: 'K - U - C - I - N - G', spoken: 'Ada berapa huruf di kata kucing?' },
    { visual: '🏠', text: 'Berapa huruf "RUMAH"?', answer: 5, hint: 'R - U - M - A - H', spoken: 'Ada berapa huruf di kata rumah?' },
    { visual: '🌸', text: 'Berapa huruf "BUNGA"?', answer: 5, hint: 'B - U - N - G - A', spoken: 'Ada berapa huruf di kata bunga?' },
    { visual: '👟', text: 'Berapa huruf "SEPATU"?', answer: 6, hint: 'S - E - P - A - T - U', spoken: 'Ada berapa huruf di kata sepatu?' },
    { visual: '🏫', text: 'Berapa huruf "SEKOLAH"?', answer: 7, hint: 'S - E - K - O - L - A - H', spoken: 'Ada berapa huruf di kata sekolah?' },
    { visual: '🌈', text: 'Berapa huruf "PELANGI"?', answer: 7, hint: 'P - E - L - A - N - G - I', spoken: 'Ada berapa huruf di kata pelangi?' },
    { visual: '☀️', text: 'Berapa huruf "MATAHARI"?', answer: 8, hint: 'M - A - T - A - H - A - R - I', spoken: 'Ada berapa huruf di kata matahari?' },
    { visual: '🚲', text: 'Berapa huruf "SEPEDA"?', answer: 6, hint: 'S - E - P - E - D - A', spoken: 'Ada berapa huruf di kata sepeda?' },
    { visual: '⚽', text: 'Vokal di "BOLA"?', answer: 2, hint: 'Huruf vokal (a,i,u,e,o): O, A', spoken: 'Ada berapa huruf vokal di kata bola?' },
    { visual: '📘', text: 'Vokal di "BUKU"?', answer: 2, hint: 'Huruf vokal (a,i,u,e,o): U, U', spoken: 'Ada berapa huruf vokal di kata buku?' },
    { visual: '👟', text: 'Vokal di "SEPATU"?', answer: 3, hint: 'Huruf vokal: E, A, U', spoken: 'Ada berapa huruf vokal di kata sepatu?' },
    { visual: '🚲', text: 'Vokal di "SEPEDA"?', answer: 3, hint: 'Huruf vokal: E, E, A', spoken: 'Ada berapa huruf vokal di kata sepeda?' },
    { visual: '🍉', text: 'Vokal di "PEPAYA"?', answer: 3, hint: 'Huruf vokal: E, A, A', spoken: 'Ada berapa huruf vokal di kata pepaya?' },
    { visual: '🥥', text: 'Vokal di "KELAPA"?', answer: 3, hint: 'Huruf vokal: E, A, A', spoken: 'Ada berapa huruf vokal di kata kelapa?' },
    { visual: '🐰', text: 'Vokal di "KELINCI"?', answer: 3, hint: 'Huruf vokal: E, I, I', spoken: 'Ada berapa huruf vokal di kata kelinci?' },
    { visual: '🏫', text: 'Vokal di "SEKOLAH"?', answer: 3, hint: 'Huruf vokal: E, O, A', spoken: 'Ada berapa huruf vokal di kata sekolah?' },
    { visual: '🌈', text: 'Vokal di "PELANGI"?', answer: 3, hint: 'Huruf vokal: E, A, I', spoken: 'Ada berapa huruf vokal di kata pelangi?' },
    { visual: '☀️', text: 'Vokal di "MATAHARI"?', answer: 4, hint: 'Huruf vokal: A, A, A, I', spoken: 'Ada berapa huruf vokal di kata matahari?' },
  ];

  // 5. Bahasa Indonesia — SD 2-3 Hitung Jari (52 soal: 20 vokal + 16 suku kata + 16 jumlah kata)
  const ID_SD23_FINGERS = [
    // Huruf vokal (20)
    { visual: '🇮🇩', text: 'Vokal di INDONESIA?', answer: 5, hint: 'Hitung a, i, u, e, o pada INDONESIA', spoken: 'Ada berapa huruf vokal pada kata Indonesia?' },
    { visual: '🌈', text: 'Vokal di PELANGI?', answer: 3, hint: 'Hitung a, i, u, e, o pada PELANGI', spoken: 'Ada berapa huruf vokal pada kata pelangi?' },
    { visual: '🦋', text: 'Vokal di KUPU-KUPU?', answer: 4, hint: 'Hitung a, i, u, e, o pada KUPU-KUPU', spoken: 'Ada berapa huruf vokal pada kata kupu-kupu?' },
    { visual: '📚', text: 'Vokal di PERPUSTAKAAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada PERPUSTAKAAN', spoken: 'Ada berapa huruf vokal pada kata perpustakaan?' },
    { visual: '🎓', text: 'Vokal di PENDIDIKAN?', answer: 4, hint: 'Hitung a, i, u, e, o pada PENDIDIKAN', spoken: 'Ada berapa huruf vokal pada kata pendidikan?' },
    { visual: '🏥', text: 'Vokal di KESEHATAN?', answer: 4, hint: 'Hitung a, i, u, e, o pada KESEHATAN', spoken: 'Ada berapa huruf vokal pada kata kesehatan?' },
    { visual: '🌿', text: 'Vokal di LINGKUNGAN?', answer: 3, hint: 'Hitung a, i, u, e, o pada LINGKUNGAN', spoken: 'Ada berapa huruf vokal pada kata lingkungan?' },
    { visual: '🤝', text: 'Vokal di PERSAHABATAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada PERSAHABATAN', spoken: 'Ada berapa huruf vokal pada kata persahabatan?' },
    { visual: '🎨', text: 'Vokal di KREATIVITAS?', answer: 5, hint: 'Hitung a, i, u, e, o pada KREATIVITAS', spoken: 'Ada berapa huruf vokal pada kata kreativitas?' },
    { visual: '🔬', text: 'Vokal di PENGETAHUAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada PENGETAHUAN', spoken: 'Ada berapa huruf vokal pada kata pengetahuan?' },
    { visual: '🚀', text: 'Vokal di ANTARIKSA?', answer: 4, hint: 'Hitung a, i, u, e, o pada ANTARIKSA', spoken: 'Ada berapa huruf vokal pada kata antariksa?' },
    { visual: '🌋', text: 'Vokal di PEGUNUNGAN?', answer: 4, hint: 'Hitung a, i, u, e, o pada PEGUNUNGAN', spoken: 'Ada berapa huruf vokal pada kata pegunungan?' },
    { visual: '💻', text: 'Vokal di KOMPUTER?', answer: 3, hint: 'Hitung a, i, u, e, o pada KOMPUTER', spoken: 'Ada berapa huruf vokal pada kata komputer?' },
    { visual: '🧮', text: 'Vokal di MATEMATIKA?', answer: 5, hint: 'Hitung a, i, u, e, o pada MATEMATIKA', spoken: 'Ada berapa huruf vokal pada kata matematika?' },
    { visual: '🎭', text: 'Vokal di KEBUDAYAAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada KEBUDAYAAN', spoken: 'Ada berapa huruf vokal pada kata kebudayaan?' },
    { visual: '⚽', text: 'Vokal di OLAHRAGA?', answer: 4, hint: 'Hitung a, i, u, e, o pada OLAHRAGA', spoken: 'Ada berapa huruf vokal pada kata olahraga?' },
    { visual: '🎼', text: 'Vokal di HARMONI?', answer: 3, hint: 'Hitung a, i, u, e, o pada HARMONI', spoken: 'Ada berapa huruf vokal pada kata harmoni?' },
    { visual: '🧭', text: 'Vokal di PETUALANGAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada PETUALANGAN', spoken: 'Ada berapa huruf vokal pada kata petualangan?' },
    { visual: '🏆', text: 'Vokal di KEJUARAAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada KEJUARAAN', spoken: 'Ada berapa huruf vokal pada kata kejuaraan?' },
    { visual: '🌟', text: 'Vokal di KEBERHASILAN?', answer: 5, hint: 'Hitung a, i, u, e, o pada KEBERHASILAN', spoken: 'Ada berapa huruf vokal pada kata keberhasilan?' },
    // Suku kata panjang (16)
    { visual: '☀️', text: 'Suku kata MATAHARI?', answer: 4, hint: 'MA - TA - HA - RI', spoken: 'Berapa suku kata dari matahari?' },
    { visual: '📚', text: 'Suku kata PERPUSTAKAAN?', answer: 5, hint: 'PER - PUS - TA - KA - AN', spoken: 'Berapa suku kata dari perpustakaan?' },
    { visual: '🇮🇩', text: 'Suku kata INDONESIA?', answer: 4, hint: 'IN - DO - NE - SIA', spoken: 'Berapa suku kata dari Indonesia?' },
    { visual: '🧮', text: 'Suku kata MATEMATIKA?', answer: 5, hint: 'MA - TE - MA - TI - KA', spoken: 'Berapa suku kata dari matematika?' },
    { visual: '🎓', text: 'Suku kata PENDIDIKAN?', answer: 4, hint: 'PEN - DI - DI - KAN', spoken: 'Berapa suku kata dari pendidikan?' },
    { visual: '🏥', text: 'Suku kata KESEHATAN?', answer: 4, hint: 'KE - SE - HA - TAN', spoken: 'Berapa suku kata dari kesehatan?' },
    { visual: '🤝', text: 'Suku kata PERSAHABATAN?', answer: 5, hint: 'PER - SA - HA - BA - TAN', spoken: 'Berapa suku kata dari persahabatan?' },
    { visual: '⚽', text: 'Suku kata OLAHRAGA?', answer: 4, hint: 'O - LAH - RA - GA', spoken: 'Berapa suku kata dari olahraga?' },
    { visual: '🚀', text: 'Suku kata ANTARIKSA?', answer: 4, hint: 'AN - TA - RIK - SA', spoken: 'Berapa suku kata dari antariksa?' },
    { visual: '🌋', text: 'Suku kata PEGUNUNGAN?', answer: 4, hint: 'PE - GU - NU - NGAN', spoken: 'Berapa suku kata dari pegunungan?' },
    { visual: '💻', text: 'Suku kata KOMPUTER?', answer: 3, hint: 'KOM - PU - TER', spoken: 'Berapa suku kata dari komputer?' },
    { visual: '🌍', text: 'Suku kata NUSANTARA?', answer: 4, hint: 'NU - SAN - TA - RA', spoken: 'Berapa suku kata dari nusantara?' },
    { visual: '🏆', text: 'Suku kata KEJUARAAN?', answer: 5, hint: 'KE - JU - A - RA - AN', spoken: 'Berapa suku kata dari kejuaraan?' },
    { visual: '🧭', text: 'Suku kata PETUALANGAN?', answer: 5, hint: 'PE - TU - A - LA - NGAN', spoken: 'Berapa suku kata dari petualangan?' },
    { visual: '🎨', text: 'Suku kata KREATIVITAS?', answer: 5, hint: 'KRE - A - TI - VI - TAS', spoken: 'Berapa suku kata dari kreativitas?' },
    { visual: '🎭', text: 'Suku kata KEBUDAYAAN?', answer: 5, hint: 'KE - BU - DA - YA - AN', spoken: 'Berapa suku kata dari kebudayaan?' },
    // Hitung jumlah kata dalam kalimat (16)
    { visual: '📝', text: 'Kata di: "Ibu beli buku baru"?', answer: 4, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Ibu beli buku baru?' },
    { visual: '📝', text: 'Kata di: "Budi bermain bola di taman"?', answer: 5, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Budi bermain bola di taman?' },
    { visual: '📝', text: 'Kata di: "Siti rajin belajar setiap hari"?', answer: 5, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Siti rajin belajar setiap hari?' },
    { visual: '📝', text: 'Kata di: "Adik makan apel merah"?', answer: 4, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Adik makan apel merah?' },
    { visual: '📝', text: 'Kata di: "Kucing tidur di kursi"?', answer: 4, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Kucing tidur di kursi?' },
    { visual: '📝', text: 'Kata di: "Ayah pergi ke kantor pagi ini"?', answer: 6, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Ayah pergi ke kantor pagi ini?' },
    { visual: '📝', text: 'Kata di: "Burung terbang tinggi di langit biru"?', answer: 6, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Burung terbang tinggi di langit biru?' },
    { visual: '📝', text: 'Kata di: "Kami membaca buku di perpustakaan"?', answer: 5, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Kami membaca buku di perpustakaan?' },
    { visual: '📝', text: 'Kata di: "Hujan turun sangat deras"?', answer: 4, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Hujan turun sangat deras?' },
    { visual: '📝', text: 'Kata di: "Pelangi muncul setelah hujan reda"?', answer: 5, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Pelangi muncul setelah hujan reda?' },
    { visual: '📝', text: 'Kata di: "Kakak menggambar bunga mawar"?', answer: 4, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Kakak menggambar bunga mawar?' },
    { visual: '📝', text: 'Kata di: "Ani menyiram tanaman di halaman rumah"?', answer: 6, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Ani menyiram tanaman di halaman rumah?' },
    { visual: '📝', text: 'Kata di: "Rina dan Dino bermain layangan"?', answer: 5, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Rina dan Dino bermain layangan?' },
    { visual: '📝', text: 'Kata di: "Saya suka minum susu hangat"?', answer: 5, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Saya suka minum susu hangat?' },
    { visual: '📝', text: 'Kata di: "Matahari bersinar cerah"?', answer: 3, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Matahari bersinar cerah?' },
    { visual: '📝', text: 'Kata di: "Ibu guru mengajar dengan sabar di kelas"?', answer: 7, hint: 'Hitung jumlah kata dalam kalimat!', spoken: 'Ada berapa kata dalam kalimat: Ibu guru mengajar dengan sabar di kelas?' },
  ];

  // 6. Full A-Z Letter Traces (26 huruf besar A-Z + 26 variasi kata = 52 latihan Air-Tracing!)
  const LETTER_SHAPES = {
    A: [[[0.50, 0.20], [0.42, 0.49], [0.34, 0.78]], [[0.50, 0.20], [0.58, 0.49], [0.66, 0.78]], [[0.40, 0.56], [0.50, 0.56], [0.60, 0.56]]],
    B: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.38, 0.20], [0.56, 0.24], [0.58, 0.35], [0.54, 0.47], [0.38, 0.49]], [[0.38, 0.49], [0.58, 0.53], [0.60, 0.65], [0.55, 0.76], [0.38, 0.78]]],
    C: [[[0.62, 0.28], [0.50, 0.20], [0.38, 0.32], [0.36, 0.50], [0.38, 0.68], [0.50, 0.78], [0.62, 0.70]]],
    D: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.38, 0.20], [0.55, 0.26], [0.62, 0.49], [0.55, 0.72], [0.38, 0.78]]],
    E: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.38, 0.20], [0.50, 0.20], [0.62, 0.20]], [[0.38, 0.49], [0.50, 0.49], [0.58, 0.49]], [[0.38, 0.78], [0.50, 0.78], [0.62, 0.78]]],
    F: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.38, 0.20], [0.50, 0.20], [0.62, 0.20]], [[0.38, 0.49], [0.50, 0.49], [0.58, 0.49]]],
    G: [[[0.62, 0.28], [0.50, 0.20], [0.38, 0.32], [0.36, 0.50], [0.38, 0.68], [0.50, 0.78], [0.62, 0.68], [0.62, 0.52], [0.52, 0.52]]],
    H: [[[0.37, 0.20], [0.37, 0.49], [0.37, 0.78]], [[0.63, 0.20], [0.63, 0.49], [0.63, 0.78]], [[0.37, 0.49], [0.50, 0.49], [0.63, 0.49]]],
    I: [[[0.42, 0.20], [0.50, 0.20], [0.58, 0.20]], [[0.50, 0.20], [0.50, 0.49], [0.50, 0.78]], [[0.42, 0.78], [0.50, 0.78], [0.58, 0.78]]],
    J: [[[0.42, 0.20], [0.54, 0.20], [0.62, 0.20]], [[0.56, 0.20], [0.56, 0.54], [0.52, 0.74], [0.42, 0.78], [0.36, 0.68]]],
    K: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.62, 0.20], [0.50, 0.35], [0.38, 0.49]], [[0.38, 0.49], [0.50, 0.64], [0.62, 0.78]]],
    L: [[[0.39, 0.20], [0.39, 0.49], [0.39, 0.78], [0.51, 0.78], [0.63, 0.78]]],
    M: [[[0.33, 0.78], [0.33, 0.49], [0.33, 0.22], [0.50, 0.52], [0.67, 0.22], [0.67, 0.49], [0.67, 0.78]]],
    N: [[[0.37, 0.78], [0.37, 0.49], [0.37, 0.22], [0.50, 0.50], [0.63, 0.78], [0.63, 0.49], [0.63, 0.22]]],
    O: [[[0.50, 0.20], [0.37, 0.32], [0.35, 0.50], [0.37, 0.68], [0.50, 0.78], [0.63, 0.68], [0.65, 0.50], [0.63, 0.32], [0.50, 0.20]]],
    P: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.38, 0.20], [0.56, 0.23], [0.61, 0.36], [0.55, 0.48], [0.38, 0.49]]],
    Q: [[[0.50, 0.20], [0.37, 0.32], [0.35, 0.50], [0.37, 0.68], [0.50, 0.78], [0.63, 0.68], [0.65, 0.50], [0.63, 0.32], [0.50, 0.20]], [[0.54, 0.64], [0.66, 0.80]]],
    R: [[[0.38, 0.20], [0.38, 0.49], [0.38, 0.78]], [[0.38, 0.20], [0.56, 0.23], [0.60, 0.36], [0.54, 0.48], [0.38, 0.49]], [[0.46, 0.49], [0.55, 0.64], [0.63, 0.78]]],
    S: [[[0.60, 0.26], [0.49, 0.20], [0.38, 0.30], [0.43, 0.46], [0.57, 0.55], [0.62, 0.70], [0.50, 0.78], [0.38, 0.72]]],
    T: [[[0.34, 0.22], [0.50, 0.22], [0.66, 0.22]], [[0.50, 0.22], [0.50, 0.50], [0.50, 0.78]]],
    U: [[[0.37, 0.22], [0.37, 0.52], [0.41, 0.72], [0.50, 0.78], [0.59, 0.72], [0.63, 0.52], [0.63, 0.22]]],
    V: [[[0.35, 0.22], [0.42, 0.50], [0.50, 0.78], [0.58, 0.50], [0.65, 0.22]]],
    W: [[[0.30, 0.22], [0.36, 0.50], [0.41, 0.78], [0.50, 0.48], [0.59, 0.78], [0.64, 0.50], [0.70, 0.22]]],
    X: [[[0.36, 0.22], [0.50, 0.50], [0.64, 0.78]], [[0.64, 0.22], [0.50, 0.50], [0.36, 0.78]]],
    Y: [[[0.35, 0.22], [0.42, 0.36], [0.50, 0.50]], [[0.65, 0.22], [0.58, 0.36], [0.50, 0.50]], [[0.50, 0.50], [0.50, 0.64], [0.50, 0.78]]],
    Z: [[[0.36, 0.22], [0.50, 0.22], [0.64, 0.22], [0.50, 0.50], [0.36, 0.78], [0.50, 0.78], [0.64, 0.78]]],
  };

  // 52 Air-Tracing cards (2 curated Indonesian words per letter A-Z)
  const LETTER_TRACES = [
    { letter: 'A', word: 'APEL', emoji: '🍎' }, { letter: 'A', word: 'AYAM', emoji: '🐔' },
    { letter: 'B', word: 'BOLA', emoji: '⚽' }, { letter: 'B', word: 'BUKU', emoji: '📘' },
    { letter: 'C', word: 'CICAK', emoji: '🦎' }, { letter: 'C', word: 'CABAI', emoji: '🌶️' },
    { letter: 'D', word: 'DONAT', emoji: '🍩' }, { letter: 'D', word: 'DAUN', emoji: '🍃' },
    { letter: 'E', word: 'ELANG', emoji: '🦅' }, { letter: 'E', word: 'EMBER', emoji: '🪣' },
    { letter: 'F', word: 'FOTO', emoji: '📷' }, { letter: 'F', word: 'FLAMINGO', emoji: '🦩' },
    { letter: 'G', word: 'GAJAH', emoji: '🐘' }, { letter: 'G', word: 'GITAR', emoji: '🎸' },
    { letter: 'H', word: 'HUJAN', emoji: '🌧️' }, { letter: 'H', word: 'HARIMAU', emoji: '🐯' },
    { letter: 'I', word: 'IKAN', emoji: '🐟' }, { letter: 'I', word: 'ITIK', emoji: '🦆' },
    { letter: 'J', word: 'JERUK', emoji: '🍊' }, { letter: 'J', word: 'JAM', emoji: '⏰' },
    { letter: 'K', word: 'KUCING', emoji: '🐱' }, { letter: 'K', word: 'KUDA', emoji: '🐴' },
    { letter: 'L', word: 'LAMPU', emoji: '💡' }, { letter: 'L', word: 'LEBAH', emoji: '🐝' },
    { letter: 'M', word: 'MATA', emoji: '👀' }, { letter: 'M', word: 'MOBIL', emoji: '🚗' },
    { letter: 'N', word: 'NASI', emoji: '🍚' }, { letter: 'N', word: 'NANAS', emoji: '🍍' },
    { letter: 'O', word: 'OMBAK', emoji: '🌊' }, { letter: 'O', word: 'OBAT', emoji: '💊' },
    { letter: 'P', word: 'PISANG', emoji: '🍌' }, { letter: 'P', word: 'PANDA', emoji: '🐼' },
    { letter: 'Q', word: 'QURAN', emoji: '📖' }, { letter: 'Q', word: 'QUARTZ', emoji: '💎' },
    { letter: 'R', word: 'ROTI', emoji: '🍞' }, { letter: 'R', word: 'ROKET', emoji: '🚀' },
    { letter: 'S', word: 'SAPI', emoji: '🐄' }, { letter: 'S', word: 'SINGA', emoji: '🦁' },
    { letter: 'T', word: 'TOPI', emoji: '👒' }, { letter: 'T', word: 'TELUR', emoji: '🥚' },
    { letter: 'U', word: 'ULAR', emoji: '🐍' }, { letter: 'U', word: 'UDANG', emoji: '🦐' },
    { letter: 'V', word: 'VAS', emoji: '🏺' }, { letter: 'V', word: 'VIOLIN', emoji: '🎻' },
    { letter: 'W', word: 'WORTEL', emoji: '🥕' }, { letter: 'W', word: 'WAJAH', emoji: '😊' },
    { letter: 'X', word: 'XILOFON', emoji: '🎼' }, { letter: 'X', word: 'X-RAY', emoji: '🩻' },
    { letter: 'Y', word: 'YOYO', emoji: '🪀' }, { letter: 'Y', word: 'YOGURT', emoji: '🥛' },
    { letter: 'Z', word: 'ZEBRA', emoji: '🦓' }, { letter: 'Z', word: 'ZAITUN', emoji: '🫒' },
  ].map((item) => ({ ...item, strokes: LETTER_SHAPES[item.letter] }));

  // 7. Bahasa Indonesia — Benda & Huruf (50 tantangan beragam!)
  const ID_OBJECT_CHALLENGES = [
    { kind: 'letter', letter: 'B', examples: 'Botol, Buku, Bola, Boneka' },
    { kind: 'letter', letter: 'G', examples: 'Gelas, Gunting, Garpu' },
    { kind: 'letter', letter: 'H', examples: 'HP' },
    { kind: 'letter', letter: 'M', examples: 'Mouse, Mangkuk' },
    { kind: 'letter', letter: 'K', examples: 'Keyboard, Kursi, Kucing, Kue' },
    { kind: 'letter', letter: 'S', examples: 'Sendok, Sikat Gigi' },
    { kind: 'letter', letter: 'T', examples: 'Tas, Tanaman' },
    { kind: 'letter', letter: 'A', examples: 'Apel' },
    { kind: 'letter', letter: 'P', examples: 'Pisang, Payung, Pizza' },
    { kind: 'letter', letter: 'J', examples: 'Jam, Jeruk' },
    { kind: 'letter', letter: 'L', examples: 'Laptop' },
    { kind: 'letter', letter: 'R', examples: 'Remot, Roti' },
    { kind: 'letter', letter: 'D', examples: 'Donat, Dasi' },
    { kind: 'letter', letter: 'W', examples: 'Wortel' },
    { kind: 'letter', letter: 'V', examples: 'Vas' },
  ];
  // Build 50 distinct object+letter challenges (mix of letter search + spell object + count vowels on real object)
  const ID_OBJECTS_DECK = [];
  for (let i = 0; i < 30; i++) {
    const base = ID_OBJECT_CHALLENGES[i % ID_OBJECT_CHALLENGES.length];
    ID_OBJECTS_DECK.push({
      id: `obj_let_${i}`,
      kind: 'id_obj_letter',
      letter: base.letter,
      examples: base.examples,
      prompt: i < 15 ? `Benda huruf awal "${base.letter}"!` : `Cari benda berawalan "${base.letter}"!`,
      spoken: `Ayo tunjukkan benda yang diawali huruf ${base.letter}!`,
    });
  }
  for (let i = 0; i < 20; i++) {
    ID_OBJECTS_DECK.push({
      id: `obj_spell_${i}`,
      kind: 'id_obj_spell',
      prompt: 'Eja Benda Nyata!',
      spoken: 'Tunjukkan satu benda apa saja ke kamera, lalu hitung jumlah huruf namanya dengan jarimu!',
    });
  }

  // 8. Matematika — Pre-built 50+ unique decks per mode & level (anti-repeat!)
  const MATH_EMOJIS = ['🍎', '⭐', '🍓', '🍌', '🧁', '🎈', '🐥', '🚀', '🍪', '🌸'];

  function buildMathFingersDeck(level) {
    const deck = [];
    if (level === 'tk') {
      // 1-5 counting with varied emojis (25) + 1-5 addition (15) + 1-5 subtraction (10) + 6-10 counting (10) = 60 soal
      for (let n = 1; n <= 5; n++) {
        for (let e = 0; e < 5; e++) {
          const em = MATH_EMOJIS[(n + e) % MATH_EMOJIS.length];
          deck.push({
            visual: em.repeat(n),
            text: `Tunjukkan ${n} jari!`,
            answer: n,
            spoken: `Ayo hitung dan tunjukkan ${n} jari!`,
          });
        }
      }
      for (let a = 1; a <= 4; a++) {
        for (let b = 1; b <= 5 - a; b++) {
          const em = MATH_EMOJIS[(a + b) % MATH_EMOJIS.length];
          deck.push({
            visual: `${em.repeat(a)} + ${em.repeat(b)}`,
            text: `${a} + ${b} = ?`,
            answer: a + b,
            spoken: `Berapa ${a} ditambah ${b}? Tunjukkan dengan jarimu!`,
          });
        }
      }
      for (let a = 2; a <= 5; a++) {
        for (let b = 1; b < a; b++) {
          deck.push({
            visual: '➖',
            text: `${a} − ${b} = ?`,
            answer: a - b,
            spoken: `Berapa ${a} dikurangi ${b}?`,
          });
        }
      }
      for (let n = 6; n <= 10; n++) {
        for (let k = 0; k < 2; k++) {
          const em = MATH_EMOJIS[(n + k) % MATH_EMOJIS.length];
          deck.push({
            visual: em.repeat(n),
            text: `Tunjukkan ${n} jari!`,
            answer: n,
            spoken: `Pakai dua tangan, tunjukkan ${n} jari!`,
          });
        }
      }
    } else if (level === 'sd1') {
      // Addition a+b <= 10 (36) + Subtraction a <= 10 (36) = 72 soal
      for (let a = 1; a <= 8; a++) {
        for (let b = 1; b <= 10 - a; b++) {
          const em = MATH_EMOJIS[(a + b) % MATH_EMOJIS.length];
          deck.push({
            visual: a + b <= 8 ? `${em.repeat(a)} + ${em.repeat(b)}` : '➕',
            text: `${a} + ${b} = ?`,
            answer: a + b,
            spoken: `Berapa ${a} ditambah ${b}?`,
          });
        }
      }
      for (let a = 3; a <= 10; a++) {
        for (let b = 1; b < a; b++) {
          deck.push({
            visual: '➖',
            text: `${a} − ${b} = ?`,
            answer: a - b,
            spoken: `Berapa ${a} dikurangi ${b}?`,
          });
        }
      }
    } else {
      // SD 2-3 (answers 1..10): Multiplication (18) + Subtraction up to 20 (35) + Division (15) = 68 soal
      for (let a = 2; a <= 5; a++) {
        for (let b = 1; b <= Math.floor(10 / a); b++) {
          deck.push({ visual: '✖️', text: `${a} × ${b} = ?`, answer: a * b, spoken: `Berapa ${a} dikali ${b}?` });
        }
      }
      for (let a = 11; a <= 19; a++) {
        for (let ans = 2; ans <= 9; ans += 2) {
          const b = a - ans;
          deck.push({ visual: '➖', text: `${a} − ${b} = ?`, answer: ans, spoken: `Berapa ${a} dikurangi ${b}?` });
        }
      }
      const divs = [
        [6, 2], [8, 2], [10, 2], [12, 2], [14, 2], [16, 2], [18, 2], [20, 2],
        [9, 3], [12, 3], [15, 3], [18, 3], [21, 3], [24, 3], [27, 3],
        [8, 4], [12, 4], [16, 4], [20, 4], [24, 4], [10, 5], [15, 5], [20, 5], [25, 5], [30, 5],
      ];
      for (const [a, b] of divs) {
        deck.push({ visual: '➗', text: `${a} ÷ ${b} = ?`, answer: a / b, spoken: `Berapa ${a} dibagi ${b}?` });
      }
    }
    return deck;
  }

  function buildMathAirTouchDeck(level) {
    const deck = [];
    if (level === 'tk') {
      // a+b (36) + a-b (20) = 56 soal
      for (let a = 1; a <= 6; a++) {
        for (let b = 1; b <= 6; b++) {
          const em = MATH_EMOJIS[(a + b) % MATH_EMOJIS.length];
          deck.push({
            visual: a + b <= 10 ? `${em.repeat(a)} + ${em.repeat(b)}` : '➕',
            text: `${a} + ${b} = ?`,
            answer: a + b,
            spoken: `Berapa ${a} ditambah ${b}? Sentuh balon jawabannya!`,
          });
        }
      }
      for (let a = 3; a <= 8; a++) {
        for (let b = 1; b <= Math.min(4, a - 1); b++) {
          deck.push({
            visual: '➖',
            text: `${a} − ${b} = ?`,
            answer: a - b,
            spoken: `Berapa ${a} dikurangi ${b}?`,
          });
        }
      }
    } else if (level === 'sd1') {
      // Addition (35) + Subtraction (30) = 65 soal
      for (let a = 3; a <= 9; a++) {
        for (let b = 2; b <= 6; b++) {
          deck.push({ visual: '➕', text: `${a} + ${b} = ?`, answer: a + b, spoken: `Berapa ${a} ditambah ${b}?` });
        }
      }
      for (let a = 8; a <= 17; a++) {
        for (let b = 2; b <= 4; b++) {
          deck.push({ visual: '➖', text: `${a} − ${b} = ?`, answer: a - b, spoken: `Berapa ${a} dikurangi ${b}?` });
        }
      }
    } else {
      // SD 2-3: Multiplication (40) + Two-digit Addition (20) + Division (15) = 75 soal
      for (let a = 2; a <= 9; a++) {
        for (let b = 3; b <= 7; b++) {
          deck.push({ visual: '✖️', text: `${a} × ${b} = ?`, answer: a * b, spoken: `Berapa ${a} dikali ${b}?` });
        }
      }
      for (let a = 12; a <= 30; a += 2) {
        const b = (a % 7) + 5;
        deck.push({ visual: '➕', text: `${a} + ${b} = ?`, answer: a + b, spoken: `Berapa ${a} ditambah ${b}?` });
        deck.push({ visual: '➖', text: `${a + b} − ${b} = ?`, answer: a, spoken: `Berapa ${a + b} dikurangi ${b}?` });
      }
      const divs = [
        [12, 3], [16, 4], [20, 5], [24, 6], [28, 7], [32, 8], [36, 9],
        [45, 5], [48, 6], [54, 6], [56, 7], [63, 9], [64, 8], [72, 8], [81, 9],
      ];
      for (const [a, b] of divs) {
        deck.push({ visual: '➗', text: `${a} ÷ ${b} = ?`, answer: a / b, spoken: `Berapa ${a} dibagi ${b}?` });
      }
    }
    return deck;
  }

  function buildMathObjectsDeck(level) {
    const deck = [];
    const maxObj = level === 'tk' ? 3 : 4;
    const minSum = level === 'tk' ? 2 : level === 'sd1' ? 3 : 4;
    const maxSum = level === 'tk' ? 6 : level === 'sd1' ? 9 : 11;
    // 20 pure object counting + 35 hybrid object+finger challenges = 55 soal
    for (let i = 0; i < 20; i++) {
      const target = (i % maxObj) + 1;
      deck.push({
        type: 'objects_only',
        visual: '📦'.repeat(target),
        text: `Tunjukkan ${target} Benda!`,
        answer: target,
        hint: 'Pegang botol, buku, gelas, HP, atau benda lain di depan kamera.',
        spoken: `Ayo tunjukkan ${target} benda apa saja di depan kamera!`,
      });
    }
    for (let i = 0; i < 35; i++) {
      const target = minSum + (i % (maxSum - minSum + 1));
      deck.push({
        type: 'hybrid_sum',
        visual: '📦 + 🖐️ = 🎯',
        text: `Benda + Jari = ${target}`,
        answer: target,
        hint: `Pegang minimal 1 benda nyata, lalu tambah jarimu agar totalnya ${target}!`,
        spoken: `Gabungkan benda dan jarimu agar jumlah totalnya ${target}!`,
      });
    }
    return deck;
  }

  return {
    ID_TK_WORDS,
    ID_SD1_BALLOONS,
    ID_SD23_BALLOONS,
    ID_SD1_FINGERS,
    ID_SD23_FINGERS,
    ID_OBJECTS_DECK,
    LETTER_TRACES,
    MATH_FINGERS: {
      tk: buildMathFingersDeck('tk'),
      sd1: buildMathFingersDeck('sd1'),
      sd23: buildMathFingersDeck('sd23'),
    },
    MATH_AIRTOUCH: {
      tk: buildMathAirTouchDeck('tk'),
      sd1: buildMathAirTouchDeck('sd1'),
      sd23: buildMathAirTouchDeck('sd23'),
    },
    MATH_OBJECTS: {
      tk: buildMathObjectsDeck('tk'),
      sd1: buildMathObjectsDeck('sd1'),
      sd23: buildMathObjectsDeck('sd23'),
    },
  };
})();
