/* =========================================================
   Data konten Arsip Latis — Museum Mpu Purwa
   Disusun persis sesuai desain Figma: Koleksi, Detail Kartu,
   Scan AR (MindAR), dan Panduan Bermain (7 langkah).
   ========================================================= */

const FOTO_KREDIT = 'Koleksi Museum Mpu Purwa';

export const ARTEFAK = [
  {
    slug: 'brahma-caturmuka',
    nama: 'Brahma Caturmuka',
    kategori: 'Arca',
    subjudul: 'Dewa pencipta berwajah empat',
    foto: 'Foto Arca Brahma Caturmuka',
    material: 'Batu Andesit',
    asal: 'Belum Terkonfirmasi',
    tahun: 'Abad Ke-13 Masehi',
    judul: 'Simbol Empat Penjuru Mata Angin',
    deskripsi: 'Arca Dewa Brahma digambarkan dalam posisi berdiri tegak dengan empat wajah (caturmuka) yang menghadap ke empat penjuru mata angin, melambangkan kemahatahuan atas seluruh alam semesta serta empat kitab suci Veda (Rigveda, Yajurveda, Samaveda, dan Atharvaveda). Dalam konsep Trimurti agama Hindu, Brahma berperan sebagai dewa pencipta alam semesta. Gaya pahatannya yang halus dan proporsional mencerminkan puncak kemahiran seni pahat era Kerajaan Singhasari.'
  },
  {
    slug: 'avalokitesvara',
    nama: 'Avalokitesvara',
    namaDetail: 'Avalokiteswara',
    kategori: 'Arca',
    subjudul: 'Bodhisattva perwujudan welas asih',
    foto: 'Foto Arca Avalokiteswara',
    material: 'Batu Andesit',
    asal: 'Singosari, Malang',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Penolong Umat Manusia',
    deskripsi: 'Arca Avalokiteswara digambarkan berbusana kebesaran kerajaan lengkap dengan untaian kalung, kelat bahu, serta mahkota tinggi (jatamakuta) yang memuat hiasan relung kecil berisi figur Buddha Amitabha di bagian depannya. Dalam tradisi Buddha Mahayana, sosok ini dipuja sebagai Bodhisattva kasih sayang agung yang menunda pencapaian Nirwana demi menolong semua makhluk hidup terbebas dari penderitaan duniawi. Pahatannya memperlihatkan kehalusan estetika seni rupa klasik era Singhasari.'
  },
  {
    slug: 'ganesha-bunulrejo',
    nama: 'Ganesha Bunulrejo',
    kategori: 'Arca',
    subjudul: 'Dewa ilmu pengetahuan dan penolak rintangan',
    foto: 'Foto Arca Ganesha Bunulrejo',
    material: 'Batu Andesit',
    asal: 'Beji, Bunulrejo, Malang',
    tahun: '4 Januari 935 Masehi',
    judul: 'Pelindung Kawasan Suci Kuno',
    deskripsi: 'Arca Ganesha yang ditemukan di kawasan Bunulrejo ini digambarkan bertubuh tambun dengan kepala gajah dan empat lengan sebagai simbol kebijaksanaan serta penyingkir segala halangan. Sebagaimana ikonografi klasik masa Mataram Kuno di Jawa Timur, ia duduk bersila dengan telapak kaki saling bertemu (utkutikasana) sambil memegang atribut kedewaan seperti patahan gading, tasbih, kapak, dan mangkuk manisan. Penemuan arca ini menjadi bukti kuat bahwa wilayah Bunulrejo dulunya merupakan bagian dari kawasan pemukiman penting dan pusat aktivitas keagamaan Hindu pada abad ke-10 Masehi.'
  },
  {
    slug: 'sri-laksmi',
    nama: 'Sri Laksmi',
    kategori: 'Arca',
    subjudul: 'Dewi kemakmuran dan kesuburan',
    foto: 'Foto Arca Sri Laksmi',
    material: 'Batu Andesit',
    asal: 'Belum Terkonfirmasi',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Simbol Kesejahteraan dan Kesuburan',
    deskripsi: 'Arca Dewi Sri Laksmi digambarkan berparas anggun dengan busana dan perhiasan kerajaan yang mewah, serta memegang atribut bunga teratai yang mekar sebagai lambang kesucian dan kehidupan. Sebagai pasangan (sakti) dari Dewa Wisnu sang pemelihara alam semesta, Dewi Sri Laksmi dipuja secara luas oleh masyarakat agraris Jawa kuno sebagai dewi pembawa kemakmuran, kesejahteraan rumah tangga, dan kesuburan hasil panen pertanian.'
  },
  {
    slug: 'nandiswara',
    nama: 'Nandiswara',
    kategori: 'Arca',
    poin: 10,
    subjudul: 'Arca penjaga gerbang suci',
    foto: 'Foto Arca Nandiswara',
    material: 'Batu Andesit',
    asal: 'Singosari, Malang',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Penjaga Tempat Suci',
    deskripsi: 'Arca Nandiswara digambarkan berwujud manusia berparas tampan dan tenang dengan busana kebesaran serta memegang senjata trisula sebagai tanda pengabdiannya kepada Dewa Siwa. Dalam tradisi arsitektur candi Hindu di Jawa, Nandiswara dikenal sebagai penjaga gerbang kediaman Dewa Siwa yang ditempatkan di relung sisi kanan pintu masuk bilik utama candi. Kehadirannya selalu berpasangan dengan Mahakala untuk menjaga kesucian ruang peribadatan dari gangguan luar.'
  },
  {
    slug: 'siwa-mahaguru',
    nama: 'Siwa Mahaguru',
    kategori: 'Arca',
    subjudul: 'Wujud Dewa Siwa sebagai guru agung',
    foto: 'Foto Arca Siwa Mahaguru',
    material: 'Batu Andesit',
    asal: 'Area Gereja Kayutangan, Kota Malang.',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Sumber Pengetahuan Suci',
    deskripsi: 'Arca Siwa Mahaguru digambarkan berwajah tenang dengan janggut panjang, mengenakan tali kasta (upawita) yang melintang di dada, serta membawa atribut pertapaan seperti kendi air suci dan tasbih. Figur ini merepresentasikan salah satu aspek utama Dewa Siwa sebagai guru agung yang mengajarkan ilmu spiritual, tapa brata, dan kebijaksanaan tertinggi kepada para resi dan umat manusia. Keberadaannya menegaskan kuatnya tradisi pemujaan Siwa-Siddhanta di wilayah Malang kuno.'
  },
  {
    slug: 'buddha-aksobhya',
    nama: 'Buddha Aksobhya',
    kategori: 'Arca',
    subjudul: 'Dhyani Buddha penguasa arah timur',
    foto: 'Foto Arca Buddha Aksobhya',
    material: 'Batu Andesit',
    asal: 'Singasari, Kab. Malang',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Penguasa Arah Timur',
    deskripsi: 'Arca Buddha Aksobhya digambarkan duduk bersila sempurna dalam sikap meditasi (vajrasana) di atas lapik padmasana dengan ekspresi wajah tenang dan mata setengah terpejam. Tangan kirinya diletakkan di pangkuan, sementara tangan kanannya menjulur ke bawah menyentuh bumi (bhumisparsa mudra) sebagai simbol keteguhan hati memanggil bumi menjadi saksi atas pencerahannya. Dalam panteon Buddha Mahayana dan Tantrayana masa Singhasari, Aksobhya dipuja sebagai Dhyani Buddha penguasa arah mata angin timur.'
  },
  {
    slug: 'agastya',
    nama: 'Agastya',
    kategori: 'Arca',
    subjudul: 'Perwujudan resi penyebar ajaran Siwa',
    foto: 'Foto Arca Agastya',
    material: 'Batu Andesit',
    asal: 'Area Gereja Kayutangan, Kota Malang.',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Guru Suci dalam Tradisi Hindu',
    deskripsi: 'Arca Resi Agastya digambarkan sebagai seorang pertapa tua berjanggut panjang dengan perut buncit dan rambut disanggul tinggi (jatamakuta). Ia membawa atribut khas kedewaan dan pertapaan berupa kendi air suci (kamandalu), tasbih (aksamala), serta kebut lalat (camara). Dalam tata letak arsitektur candi Hindu di Jawa, arca ini lazim ditempatkan di relung dinding sisi selatan sebagai perwujudan Siwa Mahaguru sekaligus penghormatan atas jasa Sang Resi menyebarkan ajaran Hindu ke wilayah selatan.'
  },
  {
    slug: 'dwarapala',
    nama: 'Dwarapala',
    kategori: 'Arca',
    poin: 10,
    subjudul: 'Arca raksasa penjaga gerbang',
    foto: 'Foto Arca Dwarapala',
    material: 'Batu Andesit',
    asal: 'Belum Terkonfirmasi',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Simbol Kewaspadaan dan Perlindungan',
    deskripsi: 'Arca Dwarapala digambarkan sebagai sosok raksasa bertubuh tambun dalam posisi berlutut satu kaki sambil menggenggam gada besar dan mengenakan hiasan tengkorak atau ular (naga). Dalam tradisi tata ruang kuno di Jawa Timur, arca raksasa ini diletakkan berpasangan di depan gerbang masuk kawasan suci percandian maupun kompleks keraton. Ekspresinya yang menyeramkan berfungsi sebagai simbol kewaspadaan sekaligus peringatan agar setiap pengunjung menjaga ketertiban dan kesucian tempat tersebut.'
  },
  {
    slug: 'ganesha-tikus',
    nama: 'Ganesha Tikus',
    kategori: 'Arca',
    subjudul: 'Dewa kebijaksanaan dengan wahana tikus',
    foto: 'Foto Arca Ganesha Tikus',
    material: 'Batu Andesit',
    asal: 'Lawang, Kab. Malang',
    tahun: 'Abad ke-10 Masehi',
    judul: 'Keunikan Ikonografi Wahana',
    deskripsi: 'Arca Ganesha digambarkan berkepala gajah, bertubuh tambun, dan berlengan empat sebagai dewa ilmu pengetahuan, kebijaksanaan, serta penolak segala rintangan. Tangan-tangannya memegang atribut khas berupa kapak (parasu), tasbih (aksamala), patahan gading, dan mangkuk berisi manisan (modaka). Keunikan utama arca koleksi Museum Mpu Purwa ini terletak pada pahatan tikus (musika) yang muncul di bagian lapik sebagai kendaraan (wahana) sucinya—sebuah ciri ikonografi yang sangat jarang ditemukan pada arca Ganesha di Jawa.'
  },
  {
    slug: 'mahakala',
    nama: 'Mahakala',
    kategori: 'Arca',
    subjudul: 'Penjaga pintu masuk sisi kiri candi',
    foto: 'Foto Arca Mahakala',
    material: 'Batu Andesit',
    asal: 'Singosari, Malang',
    tahun: 'Abad ke-13 Masehi',
    judul: 'Perwujudan Murka Pelindung Dharma',
    deskripsi: 'Arca Mahakala digambarkan bertubuh tegap dengan raut wajah garang, mata melotot, bertaring tajam, serta membawa senjata gada besar sebagai simbol kekuatan penolak bala. Sosok ini merupakan manifestasi aspek murka (krodha) dari Dewa Siwa yang bertugas menghancurkan kekuatan jahat. Bersama Nandiswara, arca Mahakala ditempatkan di sisi kiri pintu masuk bangunan suci candi sebagai penjaga yang memastikan hanya niat suci yang memasuki area utama pemujaan.'
  },
  {
    slug: 'durga-mahisasuramardini',
    nama: 'Durga Mahisasuramardini',
    kategori: 'Arca',
    subjudul: 'Dewi pelindung penakluk raksasa kerbau',
    foto: 'Foto Arca Durga Mahisasuramardini',
    material: 'Batu Andesit',
    asal: 'Belum Terkonfirmasi',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Kemenangan Kebaikan atas Angkara',
    deskripsi: 'Arca Dewi Durga berlengan delapan digambarkan berdiri gagah di atas punggung lembu raksasa (Mahisasura) sambil menggenggam berbagai senjata kedewaan seperti cakra, sangkakala, panah, dan perisai, sementara satu tangannya menarik rambut raksasa asura yang keluar dari tubuh lembu tersebut. Ikonografi ini melambangkan kemenangan kebaikan (dharma) atas kekuatan angkara murka. Dalam tata ruang candi Hindu di Jawa, arca Durga lazim ditempatkan di relung dinding sisi utara.'
  },
  {
    slug: 'prasasti-dinoyo',
    nama: 'Prasasti Dinoyo',
    kategori: 'Prasasti',
    subjudul: 'Catatan sejarah Kerajaan Kanjuruhan',
    foto: 'Foto Prasasti Dinoyo',
    material: 'Batu Andesit',
    asal: 'Dinoyo, Malang',
    tahun: '820 Saka / 898 Masehi',
    judul: 'Pembuatan Arca Agastya',
    deskripsi: 'Prasasti tertua yang ditemukan di Jawa Timur ini dipahat menggunakan aksara Kawi awal dan berbahasa Sanskerta. Isinya mencatat sejarah Kerajaan Kanjuruhan di bawah pemerintahan Raja Gajayana yang memerintahkan pembuatan arca perwujudan Resi Agastya dari batu hitam yang indah untuk menggantikan arca kayu cendana yang telah rusak. Peristiwa peresmian arca tersebut disertai persembahan tanah, ternak, serta bangunan pemujaan bagi para brahmana. Bagian yang tersimpan di Museum Mpu Purwa merupakan fragmen tengah pelengkap dari batu prasasti utamanya.'
  },
  {
    slug: 'prasasti-muncang',
    nama: 'Prasasti Muncang',
    kategori: 'Prasasti',
    subjudul: 'Maklumat pembebasan pajak tanah perdikan',
    foto: 'Foto Prasasti Muncang',
    material: 'Batu Andesit',
    asal: 'Singosari, Malang',
    tahun: '866 Saka / 944 Masehi',
    judul: 'Penetapan Sima Masa Mpu Sindok',
    deskripsi: 'Prasasti beraksara dan berbahasa Jawa Kuno ini dikeluarkan atas perintah Sri Maharaja Mpu Sindok dari Kerajaan Mataram Kuno periode Jawa Timur. Isinya memuat penetapan wilayah Muncang sebagai daerah sima (tanah perdikan yang dibebaskan dari kewajiban pajak kerajaan). Hasil bumi dari tanah tersebut dikhususkan untuk membiayai pemeliharaan dan pelaksanaan upacara rutin pada bangunan suci setempat. Prasasti ini juga mencatat susunan pejabat kerajaan serta sanksi kutukan bagi siapa saja yang melanggar ketetapan tersebut.'
  },
  ...[1, 2, 3].map(n => ({
    slug: `umpak-${n}`,
    nama: 'Umpak',
    namaDetail: 'Batu Umpak',
    kategori: 'Arsitektur',
    subjudul: 'Penyangga tiang bangunan kayu kuno',
    foto: 'Foto Batu Umpak',
    material: 'Batu Andesit',
    asal: 'Kertosentono, Lowokwaru, Malang',
    tahun: 'Belum Terkonfirmasi',
    judul: 'Elemen Arsitektur Tradisional',
    deskripsi: 'Batu umpak merupakan komponen arsitektur penting yang berfungsi sebagai alas atau pondasi penyangga tiang kayu utama (soko) pada bangunan pendopo, balai pertemuan, maupun bangunan suci yang terbuat dari kayu pada masa lampau. Penggunaan batu umpak mencegah ujung kayu bersentuhan langsung dengan tanah sehingga terlindung dari kelembapan dan pelapukan rayap. Selain itu, sistem sambungan tidak kaku antara tiang dan umpak mampu meredam guncangan gempa bumi dengan baik.'
  }))
].map(a => ({ ...a, fotoKredit: FOTO_KREDIT, poin: a.poin ?? 10 }));

export const KATEGORI = ['Semua', 'Arca', 'Prasasti', 'Arsitektur'];

export const bySlug = (slug) => ARTEFAK.find(a => a.slug === slug);

export const DEFAULT_RECENT_SEARCHES = ['Ganesha', 'Brahma', 'Prasasti Dinoyo'];

/* ---------- Panduan Bermain (7 langkah dari Figma) ---------- */
export const LANGKAH = [
  {
    eyebrow: 'MULAI EKSPEDISI',
    judul: 'Jelajahi Jejak Masa Lalu',
    deskripsi: 'Kumpulkan artefak, gunakan keahlian profesi, dan raih poin tertinggi dalam ekspedisi arkeologi.'
  },
  {
    eyebrow: 'KENALI TIM',
    judul: 'Empat Profesi, Empat Keahlian',
    deskripsi: 'Warna dan tanda pada kartu membantu mengenali efeknya dengan cepat.'
  },
  {
    eyebrow: 'KENALI KARTU',
    judul: 'Setiap Temuan Punya Cerita',
    deskripsi: 'Warna dan tanda pada kartu membantu mengenali efeknya dengan cepat.'
  },
  {
    eyebrow: 'PERSIAPAN',
    judul: 'Siapkan Meja Ekspedisi',
    deskripsi: 'Pilih karakter, kocok kartu, lalu susun area permainan sebelum memulai.'
  },
  {
    eyebrow: 'URUTAN GILIRAN',
    judul: 'Gali, pilih, dan kumpulkan',
    deskripsi: 'Setiap giliran terdiri dari tiga langkah sederhana.'
  },
  {
    eyebrow: 'SISTEM LELANG',
    judul: 'Gunakan kredit dengan cermat',
    deskripsi: 'Tawar artefak yang kamu butuhkan, tetapi simpan kredit untuk temuan berikutnya.'
  },
  {
    eyebrow: 'AKHIR PERMAINAN',
    judul: 'Jadilah ekspedisi terbaik',
    deskripsi: 'Permainan berakhir saat salah satu kondisi kemenangan tercapai.'
  }
];

/* ---------- Pemetaan target MindAR (targets/targets.mind) ----------
   Urutan index 0..8 persis sesuai urutan kompilasi MindAR Compiler:
     0: Dwarapala 1   | 1: Dwarapala 2  | 2: Mahakala     | 3: Nandiswara
     4: Arkeolog      | 5: Arkeometris  | 6: Konservator  | 7: Kurator
     8: Sejarawan
   Setiap kartu memiliki model 3D .glb, desain kartu depan/belakang AR
   sesuai Figma (Asset Kartu marker AR & Animasi AR Identifikasi Kartu),
   serta warna aksen cincin AR masing-masing. */
export const AR_TARGETS = [
  {
    index: 0,
    slug: 'dwarapala-1',
    nama: 'Dwarapala',
    jenis: 'Adhiluhung',
    subjudul: 'Kartu Adhiluhung · 10 Poin',
    front: 'assets/ar-cards/dwarapala-1.png',
    back: 'assets/ar-cards/back-arca.png',
    model: 'models/dwarapala-1.glb',
    theme: 'gold',
    ringColor: 0xefbd77
  },
  {
    index: 1,
    slug: 'dwarapala-2',
    nama: 'Dwarapala',
    jenis: 'Adhiluhung',
    subjudul: 'Kartu Adhiluhung · 10 Poin',
    front: 'assets/ar-cards/dwarapala-2.png',
    back: 'assets/ar-cards/back-arca.png',
    model: 'models/dwarapala-2.glb',
    theme: 'gold',
    ringColor: 0xefbd77
  },
  {
    index: 2,
    slug: 'mahakala',
    nama: 'Mahakala',
    jenis: 'Adhiluhung',
    subjudul: 'Kartu Adhiluhung · 10 Poin',
    front: 'assets/ar-cards/mahakala.png',
    back: 'assets/ar-cards/back-arca.png',
    model: 'models/mahakala.glb',
    theme: 'gold',
    ringColor: 0xefbd77
  },
  {
    index: 3,
    slug: 'nandiswara',
    nama: 'Nandiswara',
    jenis: 'Adhiluhung',
    subjudul: 'Kartu Adhiluhung · 10 Poin',
    front: 'assets/ar-cards/nandiswara.png',
    back: 'assets/ar-cards/back-arca.png',
    model: 'models/nandiswara.glb',
    theme: 'gold',
    ringColor: 0xefbd77
  },
  {
    index: 4,
    slug: 'arkeolog',
    nama: 'Arkeolog',
    jenis: 'Karakter',
    subjudul: 'Kartu Karakter · Profesi',
    front: 'assets/ar-cards/arkeolog.png',
    back: 'assets/ar-cards/back-karakter.png',
    model: 'models/arkeolog.glb',
    theme: 'emerald',
    ringColor: 0x59d2a8
  },
  {
    index: 5,
    slug: 'arkeometris',
    nama: 'Arkeometris',
    jenis: 'Karakter',
    subjudul: 'Kartu Karakter · Profesi',
    front: 'assets/ar-cards/arkeometris.png',
    back: 'assets/ar-cards/back-karakter.png',
    model: 'models/arkeometris.glb',
    theme: 'crimson',
    ringColor: 0xe05d6f
  },
  {
    index: 6,
    slug: 'konservator',
    nama: 'Konservator',
    jenis: 'Karakter',
    subjudul: 'Kartu Karakter · Profesi',
    front: 'assets/ar-cards/konservator.png',
    back: 'assets/ar-cards/back-karakter.png',
    model: 'models/konservator.glb',
    theme: 'violet',
    ringColor: 0xa97be8
  },
  {
    index: 7,
    slug: 'kurator',
    nama: 'Kurator',
    jenis: 'Karakter',
    subjudul: 'Kartu Karakter · Profesi',
    front: 'assets/ar-cards/kurator.png',
    back: 'assets/ar-cards/back-karakter.png',
    model: 'models/kurator.glb',
    theme: 'amber',
    ringColor: 0xd8b16a
  },
  {
    index: 8,
    slug: 'sejarawan',
    nama: 'Sejarawan',
    jenis: 'Karakter',
    subjudul: 'Kartu Karakter · Profesi',
    front: 'assets/ar-cards/sejarawan.png',
    back: 'assets/ar-cards/back-karakter.png',
    model: 'models/sejarawan.glb',
    theme: 'cobalt',
    ringColor: 0x5b7de8
  }
];

export const arTargetBySlug = (slug) => AR_TARGETS.find(t => t.slug === slug);
