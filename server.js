const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const multer = require('multer');
const compression = require('compression');

const app = express();
const PORT = process.env.PORT || 3000;

// Setup directories
const dataDir = path.join(__dirname, 'data');
const portfolioFile = path.join(dataDir, 'portfolio.json');
const adminFile = path.join(dataDir, 'admin.json');
const messagesFile = path.join(dataDir, 'messages.json');
const publicDir = path.join(__dirname, 'public');
const uploadDir = path.join(publicDir, 'images');
const uploadsDir = path.join(publicDir, 'uploads');

// Ensure directories and files exist
try {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (err) {
  console.log('Skipping directory creation (read-only filesystem, e.g. Vercel)');
}

// Multer storage configuration for profile picture upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, 'profile.png'); // Overwrite profile picture
  }
});
const upload = multer({ storage });

// Multer storage configuration for CV upload
const cvStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, 'cv.pdf'); // Overwrite CV PDF
  }
});
const uploadCV = multer({
  storage: cvStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas PDF yang diperbolehkan!'));
    }
  }
});

// Setup Certificates Directory
const certsDir = path.join(publicDir, 'uploads', 'certificates');
try {
  if (!fs.existsSync(certsDir)) {
    fs.mkdirSync(certsDir, { recursive: true });
  }
} catch (err) {
  // Ignore in read-only environment
}

// Multer storage configuration for Certificate images (images only - for display)
const certStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, certsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, 'cert_' + Date.now() + ext);
  }
});
const uploadCert = multer({
  storage: certStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype.includes('pdf') || file.originalname.toLowerCase().endsWith('.pdf') || file.mimetype === 'application/octet-stream') {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas gambar (JPG/PNG/WEBP) atau PDF yang diperbolehkan!'));
    }
  }
});

// Setup Projects Directory
const projDir = path.join(publicDir, 'uploads', 'projects');
try {
  if (!fs.existsSync(projDir)) {
    fs.mkdirSync(projDir, { recursive: true });
  }
} catch (err) {
  // Ignore in read-only environment
}

// Multer storage configuration for Project images
const projStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, projDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, 'proj_' + Date.now() + ext);
  }
});
const uploadProj = multer({
  storage: projStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas gambar yang diperbolehkan!'));
    }
  }
});

const galleryStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(publicDir, 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, 'gallery_' + Date.now() + ext);
  }
});
const uploadGallery = multer({
  storage: galleryStorage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas gambar yang diperbolehkan!'));
    }
  }
});

// Multer memory storage for PDF text extraction (no disk save needed)
const uploadPdfExtract = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.includes('pdf') || file.originalname.toLowerCase().endsWith('.pdf') || file.mimetype === 'application/octet-stream') {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas PDF yang diperbolehkan untuk ekstraksi! Mimetype Anda: ' + file.mimetype));
    }
  },
  limits: { fileSize: 20 * 1024 * 1024 } // 20MB limit
});

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(compression()); // Enable Gzip compression
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(publicDir, { maxAge: '1d' })); // Cache static assets for 1 day

// Express Session configuration
app.use(session({
  secret: 'amarsyah-susanto-putra-secret-key-135',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Helper: Read Portfolio Data
function getPortfolioData() {
  if (fs.existsSync(portfolioFile)) {
    try {
      const content = fs.readFileSync(portfolioFile, 'utf8');
      return JSON.parse(content || '{}');
    } catch (err) {
      console.error('Error reading portfolio data:', err);
    }
  }
  return {};
}

// Helper: Save Portfolio Data
function savePortfolioData(data) {
  try {
    fs.writeFileSync(portfolioFile, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error saving portfolio data:', err);
    return false;
  }
}

// Helper: Read messages
function getMessages() {
  if (fs.existsSync(messagesFile)) {
    try {
      const content = fs.readFileSync(messagesFile, 'utf8');
      return JSON.parse(content || '[]');
    } catch (err) {
      console.error('Error reading messages:', err);
    }
  }
  return [];
}

// Helper: Read admin credentials
function getAdminCredentials() {
  if (fs.existsSync(adminFile)) {
    try {
      const content = fs.readFileSync(adminFile, 'utf8');
      return JSON.parse(content || '{}');
    } catch (err) {
      console.error('Error reading admin credentials:', err);
    }
  }
  return { username: 'admin', password: 'admin123' }; // Default fallback
}

// Auth Middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.isAdmin) {
    next();
  } else {
    if (req.originalUrl.includes('/api/')) {
      return res.status(401).json({ error: 'Sesi telah berakhir, silakan login kembali.' });
    }
    res.redirect('/admin/login');
  }
}

// ==================== ROUTES ====================

// Halaman Utama Portofolio (Public)
app.get('/', (req, res) => {
  const portfolio = getPortfolioData();
  res.render('index', portfolio);
});

// Contact API (Public form submission)
app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'Semua field wajib diisi.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Format email tidak valid.' });
  }

  const newMessage = {
    id: Date.now().toString(),
    name,
    email,
    subject,
    message,
    timestamp: new Date().toISOString()
  };

  try {
    const messages = getMessages();
    messages.push(newMessage);
    fs.writeFileSync(messagesFile, JSON.stringify(messages, null, 2), 'utf8');
    console.log(`[Message Received] From: ${name} (${email}) - Subject: ${subject}`);
    return res.status(200).json({ success: true, message: 'Pesan berhasil dikirim! Terima kasih.' });
  } catch (err) {
    console.error('Gagal menyimpan pesan:', err);
    return res.status(500).json({ error: 'Terjadi kesalahan sistem, silakan coba lagi nanti.' });
  }
});

// ==================== ADMIN SYSTEM ROUTES ====================

// GET Login Page
app.get('/admin/login', (req, res) => {
  if (req.session.isAdmin) {
    return res.redirect('/admin');
  }
  res.render('login', { error: null });
});

// POST Login Action
app.post('/admin/login', (req, res) => {
  const { username, password } = req.body;
  const credentials = getAdminCredentials();

  if (username === credentials.username && password === credentials.password) {
    req.session.isAdmin = true;
    req.session.adminUser = username;
    return res.redirect('/admin');
  } else {
    res.render('login', { error: 'Username atau Password salah!' });
  }
});

// GET Logout
app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// GET Admin Dashboard (Protected)
app.get('/admin', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const messages = getMessages();
  res.render('admin', {
    portfolio,
    messages,
    adminUser: req.session.adminUser
  });
});

// ==================== ADMIN CRUD API ROUTES (PROTECTED) ====================

// Update Profile
app.post('/admin/api/profile', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { name, initials, title, bio, bio2, email, phone, location, linkedin, github, instagram, twitter } = req.body;

  portfolio.profile = {
    ...portfolio.profile,
    name,
    initials,
    title,
    bio,
    bio2,
    email,
    phone,
    location,
    linkedin,
    github,
    instagram,
    twitter
  };

  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memperbarui profil.' });
});

// Upload Profile Photo
app.post('/admin/api/profile/photo', requireAuth, upload.single('profilePhoto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
  }
  const portfolio = getPortfolioData();
  portfolio.profile.image = '/images/profile.png';
  savePortfolioData(portfolio);

  res.json({ success: true, imagePath: '/images/profile.png' });
});

// Upload CV PDF
app.post('/admin/api/profile/cv', requireAuth, (req, res) => {
  uploadCV.single('cvFile')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada berkas yang diunggah.' });
    }
    const portfolio = getPortfolioData();
    portfolio.profile.cv = '/uploads/cv.pdf';
    savePortfolioData(portfolio);

    res.json({ success: true, cvPath: '/uploads/cv.pdf' });
  });
});

// Update Stats
app.post('/admin/api/stats', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { stats } = req.body;

  if (!Array.isArray(stats)) {
    return res.status(400).json({ error: 'Format data tidak valid.' });
  }

  portfolio.stats = stats;
  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memperbarui statistik.' });
});

// Update Skills
app.post('/admin/api/skills', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { skills } = req.body;

  if (!skills) {
    return res.status(400).json({ error: 'Format data tidak valid.' });
  }

  portfolio.skills = skills;
  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memperbarui keahlian.' });
});

// Upload Gallery Image
app.post('/admin/api/experiences/gallery/upload', requireAuth, (req, res) => {
  uploadGallery.single('galleryImage')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada berkas yang diunggah.' });
    }
    res.json({ success: true, imagePath: '/uploads/' + req.file.filename });
  });
});

// CRUD Experiences
app.post('/admin/api/experiences', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { action, index, experience } = req.body;

  if (action === 'create') {
    portfolio.experiences.unshift(experience);
  } else if (action === 'update') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.experiences.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.experiences[idx] = experience;
  } else if (action === 'delete') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.experiences.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.experiences.splice(idx, 1);
  } else {
    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  }

  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memproses riwayat pekerjaan.' });
});

// CRUD Projects
app.post('/admin/api/projects', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { action, index, project } = req.body;

  if (action === 'create') {
    portfolio.projects.unshift(project);
  } else if (action === 'update') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.projects.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.projects[idx] = project;
  } else if (action === 'delete') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.projects.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.projects.splice(idx, 1);
  } else {
    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  }

  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memproses proyek.' });
});

// CRUD Education
app.post('/admin/api/education', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { action, index, education } = req.body;

  if (action === 'create') {
    portfolio.education.push(education);
  } else if (action === 'update') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.education.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.education[idx] = education;
  } else if (action === 'delete') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.education.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.education.splice(idx, 1);
  } else {
    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  }

  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memproses riwayat pendidikan.' });
});

// CRUD Organizations
app.post('/admin/api/organizations', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { action, index, organization } = req.body;

  if (action === 'create') {
    portfolio.organizations.push(organization);
  } else if (action === 'update') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.organizations.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.organizations[idx] = organization;
  } else if (action === 'delete') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.organizations.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.organizations.splice(idx, 1);
  } else {
    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  }

  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memproses organisasi.' });
});

// Upload Project Image
app.post('/admin/api/projects/upload', requireAuth, (req, res) => {
  uploadProj.single('projImageFile')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada berkas gambar yang diunggah.' });
    }
    const relativePath = `/uploads/projects/${req.file.filename}`;
    res.json({ success: true, imagePath: relativePath });
  });
});

// Upload Certificate Image
app.post('/admin/api/certificates/upload', requireAuth, (req, res) => {
  uploadCert.single('certImageFile')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada berkas gambar yang diunggah.' });
    }
    const relativePath = `/uploads/certificates/${req.file.filename}`;
    res.json({ success: true, imagePath: relativePath });
  });
});

// Extract info from PDF certificate (auto-fill form fields)
app.post('/admin/api/certificates/parse-pdf', requireAuth, (req, res) => {
  uploadPdfExtract.single('pdfFile')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Tidak ada berkas PDF yang diunggah.' });
    }

    try {
      const { PDFParse } = require('pdf-parse');
      const Tesseract = require('tesseract.js');

      const parser = new PDFParse({ data: req.file.buffer, isEvalSupported: false });
      const textRes = await parser.getText({ partial: [1] });
      let rawText = textRes.text || '';

      // If no text was extracted (e.g. image-only PDF), use OCR fallback
      if (!rawText || rawText.trim().length < 10) {
        console.log('PDF text is empty, attempting OCR on rendered screenshot...');
        const screenshotResult = await parser.getScreenshot({ scale: 1.5, partial: [1] });
        if (screenshotResult.pages.length > 0) {
          const pngBuffer = screenshotResult.pages[0].data;
          const { data: { text } } = await Tesseract.recognize(Buffer.from(pngBuffer), 'eng+ind');
          rawText = text || '';
          console.log('OCR Result extracted successfully.');
        }
      }

      await parser.destroy();

      // --- Smart PDF parsing to extract certificate fields ---
      const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
      const fullText = rawText.replace(/\s+/g, ' ').trim();

      // ---- Extract TITLE ----
      // Try lines with "Certificate of", "Sertifikat", "Certification" keywords
      let title = '';
      const titlePatterns = [
        /certificate of achievement/i,
        /certificate of completion/i,
        /certificate of participation/i,
        /program certificate/i,
        /sertifikat/i,
        /certification/i,
      ];
      for (const line of lines) {
        for (const pat of titlePatterns) {
          if (pat.test(line) && line.length > 5 && line.length < 120) {
            title = line;
            break;
          }
        }
        if (title) break;
      }
      // Fallback: first meaningful long line (likely the heading)
      if (!title) {
        for (const line of lines) {
          if (line.length > 10 && line.length < 100 && !/^(page|www|http|number|id|date)/i.test(line)) {
            title = line;
            break;
          }
        }
      }

      // ---- Extract ISSUER ----
      // Look for lines after "Issued by", "Dikeluarkan oleh", "from", company-like names
      let issuer = '';
      const issuerKeywords = ['issued by', 'dikeluarkan', 'from', 'by', 'presented by', 'awarded by', 'authorized by'];
      for (let i = 0; i < lines.length; i++) {
        const lower = lines[i].toLowerCase();
        for (const kw of issuerKeywords) {
          if (lower.includes(kw)) {
            // Take the rest of the current line or the next line
            const rest = lines[i].replace(new RegExp(kw, 'gi'), '').trim();
            issuer = rest || (lines[i + 1] || '');
            break;
          }
        }
        if (issuer) break;
      }
      // Fallback: look for known issuer names
      const knownIssuers = [
        'dicoding', 'alibaba cloud', 'aws', 'google', 'microsoft', 'coursera', 'udemy',
        'rakamin', 'revou', 'bangkit', 'kominfo', 'bppt', 'kimia farma', 'telkom', 'mandiri', 'cisco', 'oracle'
      ];
      if (!issuer) {
        for (const line of lines) {
          for (const known of knownIssuers) {
            if (line.toLowerCase().includes(known)) {
              issuer = line;
              break;
            }
          }
          if (issuer) break;
        }
      }

      // ---- Extract PERIOD ----
      // Match months, years, or date ranges
      let period = '';
      const monthNames = '(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember)';
      const datePatterns = [
        new RegExp(`${monthNames}\\s+\\d{4}\\s*[-–]\\s*${monthNames}\\s+\\d{4}`, 'i'),
        new RegExp(`\\d{1,2}\\s+${monthNames}\\s+\\d{4}`, 'i'),
        new RegExp(`${monthNames}\\s+\\d{1,2}[,\\s]+\\d{4}`, 'i'),
        new RegExp(`${monthNames}\\s+\\d{4}`, 'i'),
        /\d{4}\s*[-–]\s*\d{4}/,
        /\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/,
      ];
      for (const line of lines) {
        for (const pat of datePatterns) {
          const match = line.match(pat);
          if (match) {
            period = match[0].trim();
            break;
          }
        }
        if (period) break;
      }

      // ---- Extract DESCRIPTION ----
      // Look for descriptive paragraph lines (longer, sentence-like)
      let description = '';
      const descKeywords = ['has successfully', 'telah berhasil', 'successfully completed', 'menyelesaikan', 'completed the', 'for completing', 'has completed', 'is hereby', 'diberikan kepada', 'awarded to'];
      for (let i = 0; i < lines.length; i++) {
        const lower = lines[i].toLowerCase();
        for (const kw of descKeywords) {
          if (lower.includes(kw) && lines[i].length > 20) {
            // Grab this line + next 1-2 lines as description
            const descLines = [lines[i]];
            if (lines[i + 1] && lines[i + 1].length > 10) descLines.push(lines[i + 1]);
            description = descLines.join(' ').slice(0, 250);
            break;
          }
        }
        if (description) break;
      }

      const isTextEmpty = !rawText || rawText.trim().length < 10;

      res.json({
        success: true,
        extracted: {
          title: title.slice(0, 120),
          issuer: issuer.slice(0, 100),
          period: period.slice(0, 50),
          description: description.slice(0, 250),
          rawText: rawText.slice(0, 500) // First 500 chars for debugging
        },
        warning: isTextEmpty ? 'Teks PDF tidak dapat diekstrak otomatis (kualitas gambar terlalu rendah). Silakan isi manual.' : null
      });
    } catch (parseErr) {
      console.error('PDF parse/OCR error:', parseErr);
      const errMsg = parseErr && parseErr.message ? parseErr.message : String(parseErr);
      res.json({
        success: true,
        extracted: { title: '', issuer: '', period: '', description: '', rawText: '' },
        warning: 'Gagal memproses PDF (' + errMsg.slice(0, 50) + '). Silakan isi manual.'
      });
    }
  });
});

// CRUD Certifications
app.post('/admin/api/certifications', requireAuth, (req, res) => {
  const portfolio = getPortfolioData();
  const { action, index, certification } = req.body;

  // Initialize certifications array if not exists
  if (!portfolio.certifications) {
    portfolio.certifications = [];
  }

  if (action === 'create') {
    portfolio.certifications.unshift(certification);
  } else if (action === 'update') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.certifications.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.certifications[idx] = certification;
  } else if (action === 'delete') {
    const idx = parseInt(index);
    if (isNaN(idx) || idx < 0 || idx >= portfolio.certifications.length) {
      return res.status(400).json({ error: 'Index tidak valid.' });
    }
    portfolio.certifications.splice(idx, 1);
  } else {
    return res.status(400).json({ error: 'Aksi tidak dikenal.' });
  }

  if (savePortfolioData(portfolio)) {
    return res.json({ success: true });
  }
  res.status(500).json({ error: 'Gagal memproses sertifikat.' });
});

// Delete Contact Message
app.delete('/admin/api/messages/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  try {
    const messages = getMessages();
    const filtered = messages.filter(m => m.id !== id);
    fs.writeFileSync(messagesFile, JSON.stringify(filtered, null, 2), 'utf8');
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Gagal menghapus pesan.' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(` Portofolio Node.js berjalan di port ${PORT}`);
  console.log(` Buka http://localhost:${PORT} di browser Anda`);
  console.log(` Kelola di http://localhost:${PORT}/admin`);
  console.log(`==================================================`);
});
