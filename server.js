const express = require('express');
const path = require('path');
const fs = require('fs');
const session = require('express-session');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

// Setup directories
const dataDir = path.join(__dirname, 'data');
const portfolioFile = path.join(dataDir, 'portfolio.json');
const adminFile = path.join(dataDir, 'admin.json');
const messagesFile = path.join(dataDir, 'messages.json');
const publicDir = path.join(__dirname, 'public');
const uploadDir = path.join(publicDir, 'images');

// Ensure directories and files exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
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

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(publicDir));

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
