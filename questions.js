/**
 * Bank Soal Ujian Rekayasa Perangkat Lunak (RPL)
 * 15 soal pilihan ganda komprehensif mencakup SDLC, Agile, Requirements,
 * UML, Arsitektur, Design Patterns, Testing, Version Control, dan Kualitas Perangkat Lunak.
 */

window.RPL_EXAM_CONFIG = {
  title: "Ujian Akhir Rekayasa Perangkat Lunak (RPL)",
  courseCode: "IF-304",
  durationMinutes: 30,
  maxViolations: 3,
  proctorCode: "RPL2026",
  passingScore: 70
};

window.RPL_QUESTIONS = [
  {
    id: "rpl-01",
    topic: "SDLC & Model Proses",
    question:
      "Model pengembangan perangkat lunak manakah yang paling tepat digunakan ketika kebutuhan pengguna (requirements) sudah sangat jelas, stabil, dan kecil kemungkinannya berubah selama proyek berlangsung?",
    options: [
      { id: "a", text: "Model Waterfall (Air Terjun)" },
      { id: "b", text: "Extreme Programming (XP)" },
      { id: "c", text: "Model Spiral dengan iterasi risiko tinggi" },
      { id: "d", text: "Rapid Application Development (RAD)" },
      { id: "e", text: "Kanban Continuous Flow" }
    ],
    correctOptionId: "a",
    explanation:
      "Model Waterfall bersifat sekuensial dan terstruktur, sehingga sangat cocok untuk proyek dengan kebutuhan yang sudah pasti, terdokumentasi dengan baik, dan minim perubahan."
  },
  {
    id: "rpl-02",
    topic: "Agile & Scrum",
    question:
      "Dalam kerangka kerja Scrum, siapa yang bertanggung jawab penuh untuk memaksimalkan nilai produk (product value) dan mengelola prioritas item di dalam Product Backlog?",
    options: [
      { id: "a", text: "Scrum Master" },
      { id: "b", text: "Product Owner" },
      { id: "c", text: "Lead Developer" },
      { id: "d", text: "Quality Assurance Engineer" },
      { id: "e", text: "Project Sponsor" }
    ],
    correctOptionId: "b",
    explanation:
      "Product Owner bertanggung jawab mengelola Product Backlog, menetapkan prioritas fitur, dan memastikan tim pengembang menghasilkan nilai bisnis maksimal."
  },
  {
    id: "rpl-03",
    topic: "Requirements Engineering",
    question:
      "Pernyataan 'Sistem harus mampu memproses 500 transaksi per detik dengan waktu respons maksimal 200 milidetik pada beban puncak' termasuk ke dalam kategori kebutuhan apa?",
    options: [
      { id: "a", text: "Kebutuhan Fungsional (Functional Requirement)" },
      { id: "b", text: "Kebutuhan Non-Fungsional (Non-Functional Requirement)" },
      { id: "c", text: "Aturan Bisnis (Business Rule)" },
      { id: "d", text: "Use Case Specification" },
      { id: "e", text: "Batasan Lisensi (Licensing Constraint)" }
    ],
    correctOptionId: "b",
    explanation:
      "Kinerja (throughput dan latency) merupakan atribut kualitas sistem, bukan fitur spesifik, sehingga diklasifikasikan sebagai Kebutuhan Non-Fungsional."
  },
  {
    id: "rpl-04",
    topic: "Pemodelan UML",
    question:
      "Diagram UML manakah yang secara khusus menggambarkan urutan interaksi antar objek berdasarkan alur waktu pengiriman pesan (message passing)?",
    options: [
      { id: "a", text: "Class Diagram" },
      { id: "b", text: "Use Case Diagram" },
      { id: "c", text: "Sequence Diagram" },
      { id: "d", text: "Component Diagram" },
      { id: "e", text: "Deployment Diagram" }
    ],
    correctOptionId: "c",
    explanation:
      "Sequence Diagram memodelkan interaksi antar objek secara kronologis dari atas ke bawah melalui garis hidup (lifeline) dan panah pesan."
  },
  {
    id: "rpl-05",
    topic: "Pemodelan UML",
    question:
      "Pada Use Case Diagram, relasi <<include>> antara use case A dan use case B memiliki makna bahwa:",
    options: [
      { id: "a", text: "Use case B hanya dijalankan secara opsional jika kondisi tertentu terpenuhi" },
      { id: "b", text: "Use case A selalu menyertakan perilaku dari use case B setiap kali A dieksekusi" },
      { id: "c", text: "Use case B merupakan pewarisan (generalization) dari aktor utama" },
      { id: "d", text: "Use case A dan B tidak boleh dijalankan dalam sesi yang sama" },
      { id: "e", text: "Use case A menggantikan seluruh fungsi use case B saat error terjadi" }
    ],
    correctOptionId: "b",
    explanation:
      "Relasi <<include>> menandakan ketergantungan wajib: setiap kali base use case (A) dijalankan, included use case (B) pasti ikut dijalankan."
  },
  {
    id: "rpl-06",
    topic: "Prinsip Desain SOLID",
    question:
      "Prinsip 'Open/Closed Principle' (OCP) dalam SOLID menyatakan bahwa entitas perangkat lunak (kelas, modul, fungsi) harus:",
    options: [
      { id: "a", text: "Terbuka untuk modifikasi kode lama, tetapi tertutup untuk penambahan fitur baru" },
      { id: "b", text: "Memiliki tepat satu alasan untuk berubah pada setiap kelas" },
      { id: "c", text: "Terbuka untuk perluasan (extension), tetapi tertutup untuk modifikasi langsung" },
      { id: "d", text: "Bergantung langsung pada kelas konkret dibandingkan abstraksi" },
      { id: "e", text: "Memisahkan satu antarmuka besar menjadi beberapa antarmuka kecil" }
    ],
    correctOptionId: "c",
    explanation:
      "Open/Closed Principle menekankan bahwa perilaku modul dapat diperluas (misalnya lewat polimorfisme/antarmuka) tanpa mengubah kode sumber yang sudah teruji."
  },
  {
    id: "rpl-07",
    topic: "Arsitektur Perangkat Lunak",
    question:
      "Dalam prinsip desain modularitas perangkat lunak, karakteristik arsitektur yang paling ideal untuk memudahkan pemeliharaan (maintainability) adalah:",
    options: [
      { id: "a", text: "High Coupling dan Low Cohesion" },
      { id: "b", text: "Low Coupling dan High Cohesion" },
      { id: "c", text: "High Coupling dan High Cohesion" },
      { id: "d", text: "Low Coupling dan Low Cohesion" },
      { id: "e", text: "Zero Abstraction dan Tight Coupling" }
    ],
    correctOptionId: "b",
    explanation:
      "Low Coupling meminimalkan ketergantungan antar modul, sedangkan High Cohesion memastikan elemen di dalam satu modul fokus pada satu tanggung jawab yang erat."
  },
  {
    id: "rpl-08",
    topic: "Design Patterns",
    question:
      "Design pattern manakah yang digunakan untuk memastikan sebuah kelas hanya memiliki satu instance tunggal di seluruh aplikasi dan menyediakan titik akses global ke instance tersebut?",
    options: [
      { id: "a", text: "Observer Pattern" },
      { id: "b", text: "Factory Method Pattern" },
      { id: "c", text: "Singleton Pattern" },
      { id: "d", text: "Decorator Pattern" },
      { id: "e", text: "Strategy Pattern" }
    ],
    correctOptionId: "c",
    explanation:
      "Singleton merupakan creational pattern yang membatasi instansiasi kelas menjadi satu objek saja (contoh umum: pengelola konfigurasi atau connection pool)."
  },
  {
    id: "rpl-09",
    topic: "Software Testing",
    question:
      "Pengujian perangkat lunak yang merancang kasus uji (test cases) berdasarkan spesifikasi input dan output tanpa melihat struktur kode sumber internal disebut:",
    options: [
      { id: "a", text: "White-Box Testing" },
      { id: "b", text: "Black-Box Testing" },
      { id: "c", text: "Mutation Testing" },
      { id: "d", text: "Static Code Analysis" },
      { id: "e", text: "Cyclomatic Path Testing" }
    ],
    correctOptionId: "b",
    explanation:
      "Black-Box Testing (seperti Equivalence Partitioning dan Boundary Value Analysis) menguji fungsionalitas berdasarkan spesifikasi eksternal tanpa memeriksa implementasi internal."
  },
  {
    id: "rpl-10",
    topic: "Software Testing",
    question:
      "Apa tujuan utama dilakukannya Regression Testing setelah tim pengembang memperbaiki bug atau menambahkan fitur baru pada perangkat lunak?",
    options: [
      { id: "a", text: "Mengukur kecepatan respons server di bawah beban pengguna ekstrem" },
      { id: "b", text: "Memastikan perubahan kode baru tidak merusak fungsionalitas lama yang sebelumnya sudah berjalan baik" },
      { id: "c", text: "Memverifikasi apakah antarmuka pengguna sudah sesuai pedoman aksesibilitas" },
      { id: "d", text: "Menghitung estimasi biaya proyek menggunakan metode COCOMO" },
      { id: "e", text: "Menggantikan kebutuhan dilakukannya Unit Testing pada modul baru" }
    ],
    correctOptionId: "b",
    explanation:
      "Regression Testing menjalankan ulang pengujian pada fitur yang sudah ada guna memastikan tidak muncul efek samping (regresi) akibat perubahan kode."
  },
  {
    id: "rpl-11",
    topic: "Verifikasi & Validasi",
    question:
      "Perbedaan mendasar antara Verifikasi (Verification) dan Validasi (Validation) dalam rekayasa perangkat lunak paling tepat dirangkum sebagai:",
    options: [
      { id: "a", text: "Verifikasi adalah 'membangun produk yang benar' (right product); Validasi adalah 'membangun produk dengan cara yang benar'" },
      { id: "b", text: "Verifikasi adalah 'membangun produk dengan cara yang benar' (sesuai spesifikasi); Validasi adalah 'membangun produk yang tepat' (sesuai kebutuhan pengguna)" },
      { id: "c", text: "Verifikasi hanya dilakukan setelah deployment; Validasi dilakukan saat pengkodean" },
      { id: "d", text: "Verifikasi selalu menggunakan pengujian otomatis; Validasi hanya dilakukan dengan code review" },
      { id: "e", text: "Verifikasi dan Validasi memiliki definisi yang identik menurut standar IEEE" }
    ],
    correctOptionId: "b",
    explanation:
      "Menurut Barry Boehm: Verification menjawab 'Are we building the product right?' (kesesuaian spesifikasi), sedangkan Validation menjawab 'Are we building the right product?' (kebutuhan nyata pengguna)."
  },
  {
    id: "rpl-12",
    topic: "Version Control & CI/CD",
    question:
      "Dalam praktik Continuous Integration (CI), manfaat utama dari penggabungan kode (code integration) secara rutin ke repositori utama disertai build dan pengujian otomatis adalah:",
    options: [
      { id: "a", text: "Menghilangkan kebutuhan dokumentasi arsitektur perangkat lunak" },
      { id: "b", text: "Mendeteksi konflik integrasi dan cacat perangkat lunak sedini mungkin" },
      { id: "c", text: "Memastikan seluruh pengembang bekerja pada satu branch tanpa pull request" },
      { id: "d", text: "Mengurangi kapasitas penyimpanan server basis data secara otomatis" },
      { id: "e", text: "Menunda proses pengujian hingga seluruh modul selesai 100%" }
    ],
    correctOptionId: "b",
    explanation:
      "Continuous Integration mencegah 'integration hell' dengan memverifikasi setiap perubahan kode secara otomatis sehingga bug dan konflik ditemukan lebih cepat."
  },
  {
    id: "rpl-13",
    topic: "Pemeliharaan Perangkat Lunak",
    question:
      "Ketika tim RPL memperbarui aplikasi agar tetap kompatibel setelah sistem operasi dan versi basis data server mengalami upgrade, jenis pemeliharaan (maintenance) tersebut disebut:",
    options: [
      { id: "a", text: "Corrective Maintenance" },
      { id: "b", text: "Adaptive Maintenance" },
      { id: "c", text: "Perfective Maintenance" },
      { id: "d", text: "Preventive Maintenance" },
      { id: "e", text: "Emergency Maintenance" }
    ],
    correctOptionId: "b",
    explanation:
      "Adaptive Maintenance dilakukan untuk menyesuaikan perangkat lunak terhadap perubahan lingkungan eksternal seperti OS, perangkat keras, regulasi, atau versi DBMS."
  },
  {
    id: "rpl-14",
    topic: "Metrik & Kualitas Kode",
    question:
      "Metrik Cyclomatic Complexity (kompleksitas siklomatik) yang diperkenalkan oleh McCabe digunakan untuk mengukur:",
    options: [
      { id: "a", text: "Jumlah baris komentar dibandingkan total baris kode dalam satu file" },
      { id: "b", text: "Jumlah jalur eksekusi independen secara linier dalam suatu modul program" },
      { id: "c", text: "Rata-rata waktu perbaikan bug dari laporan hingga rilis produksi" },
      { id: "d", text: "Tingkat normalisasi tabel pada rancangan basis data relasional" },
      { id: "e", text: "Persentase penggunaan memori RAM saat aplikasi berjalan" }
    ],
    correctOptionId: "b",
    explanation:
      "Cyclomatic Complexity mengukur kompleksitas struktur kendali (percabangan/perulangan) berdasarkan jumlah jalur independen, yang sekaligus menentukan batas minimum test case untuk branch coverage."
  },
  {
    id: "rpl-15",
    topic: "Manajemen Risiko & Proyek",
    question:
      "Istilah 'Technical Debt' (utang teknis) dalam rekayasa perangkat lunak merujuk pada:",
    options: [
      { id: "a", text: "Biaya langganan cloud dan lisensi perangkat lunak yang belum dibayar" },
      { id: "b", text: "Konsekuensi biaya pengerjaan ulang di masa depan akibat memilih solusi cepat/pintasan desain saat ini" },
      { id: "c", text: "Jumlah jam lembur tim pengembang menjelang tenggat waktu rilis" },
      { id: "d", text: "Keterlambatan pengiriman perangkat keras server oleh vendor" },
      { id: "e", text: "Selisih anggaran antara estimasi awal proyek dan biaya aktual pemasaran" }
    ],
    correctOptionId: "b",
    explanation:
      "Technical Debt menggambarkan biaya pemeliharaan atau refactoring tambahan di kemudian hari karena tim mengambil jalan pintas dalam desain atau implementasi demi kecepatan jangka pendek."
  }
];
