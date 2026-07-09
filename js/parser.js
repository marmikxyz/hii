async function loadManifest() {
  const response = await fetch('quizzes/manifest.json');
  if (!response.ok) throw new Error('Manifest not found');
  return response.json();
}

async function loadQuizData(filePath) {
  const response = await fetch(filePath);
  if (!response.ok) throw new Error(`Failed to load ${filePath}`);
  const text = await response.text();
  const extension = filePath.split('.').pop().toLowerCase();

  if (extension === 'json') {
    return parseJsonQuiz(JSON.parse(text));
  }
  if (extension === 'csv') {
    return parseCsvQuiz(text);
  }
  if (extension === 'txt') {
    return parseTxtQuiz(text);
  }
  throw new Error('Unsupported quiz format');
}

function parseJsonQuiz(data) {
  const rawQuestions = Array.isArray(data.questions) ? data.questions : [];
  const questions = rawQuestions.map((question, index) => normalizeQuestion(question, index));
  return {
    title: data.title || 'Untitled Quiz',
    description: data.description || '',
    subject: data.subject || 'General',
    category: data.category || 'General',
    difficulty: data.difficulty || 'Medium',
    language: data.language || ['English', 'Hindi'],
    image: data.image || 'https://i.ibb.co/Myzp4L6b/x.jpg',
    duration: data.duration || 15,
    negativeMarks: data.negativeMarks || 0,
    questions
  };
}

function parseCsvQuiz(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  const questions = [];
  lines.forEach((line, index) => {
    const [question, optionA, optionB, optionC, optionD, answer, explanation] = line.split(',');
    questions.push(normalizeQuestion({
      question: question || `Question ${index + 1}`,
      options: [optionA, optionB, optionC, optionD],
      correctAnswer: answer || optionA,
      explanation: explanation || 'No explanation available.'
    }, index));
  });
  return {
    title: 'CSV Quiz',
    description: 'Converted from CSV',
    subject: 'General',
    category: 'General',
    difficulty: 'Medium',
    language: ['English', 'Hindi'],
    image: 'https://i.ibb.co/Myzp4L6b/x.jpg',
    duration: 15,
    negativeMarks: 0,
    questions
  };
}

function parseTxtQuiz(text) {
  const blocks = text.split(/\n\s*\n/).filter(Boolean);
  const questions = blocks.map((block, index) => {
    const lines = block.split(/\n/).map((line) => line.trim()).filter(Boolean);
    const question = lines[0] || `Question ${index + 1}`;
    const options = lines.slice(1, 5).map((item) => item.replace(/^[-*]\s*/, ''));
    const answer = lines[5] || options[0];
    const explanation = lines[6] || 'No explanation available.';
    return normalizeQuestion({
      question,
      options,
      correctAnswer: answer,
      explanation
    }, index);
  });
  return {
    title: 'Text Quiz',
    description: 'Converted from TXT',
    subject: 'General',
    category: 'General',
    difficulty: 'Medium',
    language: ['English', 'Hindi'],
    image: 'https://i.ibb.co/Myzp4L6b/x.jpg',
    duration: 15,
    negativeMarks: 0,
    questions
  };
}

function normalizeQuestion(question, index) {
  const options = Array.isArray(question.options) ? question.options : [];
  return {
    id: question.id || `q-${index + 1}`,
    question: question.question || question.questionEnglish || `Question ${index + 1}`,
    questionHindi: question.questionHindi || question.question || `प्रश्न ${index + 1}`,
    options: options.slice(0, 4),
    correctAnswer: question.correctAnswer || question.answer || options[0] || '',
    explanation: question.explanation || 'No explanation available.',
    explanationHindi: question.explanationHindi || question.explanation || 'कोई स्पष्टीकरण उपलब्ध नहीं है।',
    image: question.image || '',
    difficulty: question.difficulty || 'Medium',
    marks: question.marks || 1,
    negativeMarks: question.negativeMarks || 0,
    subject: question.subject || 'General',
    category: question.category || 'General',
    tags: question.tags || [],
    timeSpent: question.timeSpent || 0
  };
}
