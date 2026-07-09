const fs = require('fs');
const path = require('path');

const quizzesDir = path.join(__dirname, '..', 'quizzes');
const manifestPath = path.join(quizzesDir, 'manifest.json');
const allowedExtensions = new Set(['.json', '.csv', '.txt']);

function toSlug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function parseJsonQuiz(filePath) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  return {
    id: toSlug(raw.title || path.basename(filePath, '.json')),
    title: raw.title || path.basename(filePath, '.json'),
    description: raw.description || 'Fresh quiz from the repository.',
    subject: raw.subject || 'General',
    category: raw.category || 'General',
    difficulty: raw.difficulty || 'Medium',
    duration: raw.duration || 15,
    negativeMarks: raw.negativeMarks || 0,
    image: raw.image || 'https://i.ibb.co/Myzp4L6b/x.jpg',
    questions: Array.isArray(raw.questions) ? raw.questions.length : 0,
    languages: raw.language ? (Array.isArray(raw.language) ? raw.language : [raw.language]) : ['English', 'Hindi'],
    file: `quizzes/${path.basename(filePath)}`,
    createdAt: raw.createdAt || new Date().toISOString()
  };
}

function parseCsvQuiz(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  return {
    id: toSlug(path.basename(filePath, '.csv')),
    title: path.basename(filePath, '.csv').replace(/-/g, ' '),
    description: 'Converted from CSV.',
    subject: 'General',
    category: 'General',
    difficulty: 'Medium',
    duration: 15,
    negativeMarks: 0,
    image: 'https://i.ibb.co/Myzp4L6b/x.jpg',
    questions: Math.max(0, lines.length - 1),
    languages: ['English', 'Hindi'],
    file: `quizzes/${path.basename(filePath)}`,
    createdAt: new Date().toISOString()
  };
}

function parseTxtQuiz(filePath) {
  const blocks = fs.readFileSync(filePath, 'utf8').split(/\n\s*\n/).filter(Boolean);
  return {
    id: toSlug(path.basename(filePath, '.txt')),
    title: path.basename(filePath, '.txt').replace(/-/g, ' '),
    description: 'Converted from TXT.',
    subject: 'General',
    category: 'General',
    difficulty: 'Medium',
    duration: 15,
    negativeMarks: 0,
    image: 'https://i.ibb.co/Myzp4L6b/x.jpg',
    questions: blocks.length,
    languages: ['English', 'Hindi'],
    file: `quizzes/${path.basename(filePath)}`,
    createdAt: new Date().toISOString()
  };
}

function generateManifest() {
  const entries = fs.readdirSync(quizzesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && allowedExtensions.has(path.extname(entry.name).toLowerCase()) && entry.name !== 'manifest.json')
    .map((entry) => {
      const filePath = path.join(quizzesDir, entry.name);
      const ext = path.extname(entry.name).toLowerCase();
      if (ext === '.json') return parseJsonQuiz(filePath);
      if (ext === '.csv') return parseCsvQuiz(filePath);
      return parseTxtQuiz(filePath);
    });

  const manifest = { generatedAt: new Date().toISOString(), quizzes: entries };
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`Generated ${entries.length} quiz entries in ${path.relative(process.cwd(), manifestPath)}`);
}

generateManifest();
