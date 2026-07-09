let quizState = null;
let currentQuestionIndex = 0;
let countdownTimer = null;
let quizData = null;
let language = getPreferredLanguage();

function initializeQuizPage() {
  const quizId = getQueryParam('quiz');
  if (!quizId) {
    window.location.href = 'index.html';
    return;
  }

  setTheme(getStoredTheme());
  const storedFont = getFontSize();
  setFontSize(storedFont);
  const savedResume = loadResume();
  const quizIntro = $('#quiz-intro');
  const quizPlay = $('#quiz-play');
  if (!quizIntro || !quizPlay) return;

  toggleLoader(true);
  loadManifest().then((manifest) => {
    const quizMeta = manifest.quizzes.find((entry) => entry.id === quizId);
    if (!quizMeta) throw new Error('Quiz not found');
    return loadQuizData(quizMeta.file);
  }).then((data) => {
    quizData = data;
    quizState = {
      quizId,
      answers: {},
      bookmarked: [],
      marked: [],
      startedAt: Date.now(),
      timeRemaining: (quizData.duration || 15) * 60,
      currentQuestionIndex: 0,
      review: [],
      completed: false
    };

    const resume = loadProgress();
    if (resume && resume.quizId === quizId) {
      quizState = { ...quizState, ...resume };
      currentQuestionIndex = quizState.currentQuestionIndex || 0;
      language = resume.language || getPreferredLanguage();
      showToast('Resumed your unfinished quiz.');
    } else if (savedResume && savedResume.quizId === quizId) {
      quizState = { ...quizState, ...savedResume };
      currentQuestionIndex = quizState.currentQuestionIndex || 0;
      language = savedResume.language || getPreferredLanguage();
    }

    populateIntro(quizData);
    toggleLoader(false);
    showQuizIntro();
  }).catch((error) => {
    console.error(error);
    toggleLoader(false);
    showToast('Could not load this quiz.');
  });
}

function populateIntro(data) {
  $('#quiz-title').textContent = data.title;
  $('#quiz-description').textContent = data.description || 'A modern quiz experience with instant feedback.';
  $('#quiz-question-count').textContent = data.questions.length;
  $('#quiz-time').textContent = `${data.duration || 15} min`;
  $('#quiz-negative').textContent = `${data.negativeMarks || 0}`;
  $('#quiz-subject').textContent = data.subject || 'General';
  $('#quiz-category').textContent = data.category || 'General';
  $('#quiz-difficulty').textContent = data.difficulty || 'Medium';
  $('#intro-thumbnail').src = data.image || 'https://i.ibb.co/Myzp4L6b/x.jpg';
  $('#quiz-language').value = language;
}

function showQuizIntro() {
  $('#quiz-intro').classList.remove('hidden');
  $('#quiz-play').classList.add('hidden');
}

function startQuiz() {
  $('#quiz-intro').classList.add('hidden');
  $('#quiz-play').classList.remove('hidden');
  renderQuestion();
  startTimer();
}

function renderQuestion() {
  if (!quizData || !quizState) return;
  const question = quizData.questions[currentQuestionIndex];
  if (!question) return;
  $('#question-text').textContent = getQuestionText(question, language);
  const optionsContainer = $('#options');
  optionsContainer.innerHTML = '';
  const options = question.options || [];
  options.forEach((option, index) => {
    const button = document.createElement('button');
    button.className = 'option-btn';
    button.textContent = option;
    if (quizState.answers[question.id] === option) button.classList.add('selected');
    button.addEventListener('click', () => {
      quizState.answers[question.id] = option;
      saveProgress();
      renderQuestion();
      renderPalette();
      showToast('Answer saved.');
    });
    optionsContainer.appendChild(button);
  });
  $('#question-counter').textContent = `Q ${currentQuestionIndex + 1} / ${quizData.questions.length}`;
  $('#progress-bar').style.width = `${((currentQuestionIndex + 1) / quizData.questions.length) * 100}%`;
  renderPalette();
}

function renderPalette() {
  const palette = $('#palette');
  if (!palette || !quizData) return;
  palette.innerHTML = '';
  quizData.questions.forEach((question, index) => {
    const button = document.createElement('button');
    button.className = 'palette-btn';
    if (index === currentQuestionIndex) button.classList.add('current');
    if (quizState.answers[question.id]) button.classList.add('answered');
    if (quizState.bookmarked && quizState.bookmarked.includes(question.id)) button.classList.add('bookmarked');
    if (quizState.marked && quizState.marked.includes(question.id)) button.classList.add('marked');
    if (!quizState.answers[question.id] && !quizState.bookmarked?.includes(question.id) && !quizState.marked?.includes(question.id)) button.classList.add('skipped');
    button.textContent = index + 1;
    button.addEventListener('click', () => {
      currentQuestionIndex = index;
      renderQuestion();
    });
    palette.appendChild(button);
  });
}

function saveProgress() {
  quizState.currentQuestionIndex = currentQuestionIndex;
  quizState.language = language;
  quizState.lastSavedAt = Date.now();
  storeProgress(quizState);
  storeResume({ quizId: quizState.quizId, currentQuestionIndex, language, answers: quizState.answers });
}

function startTimer() {
  clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    quizState.timeRemaining -= 1;
    const minutes = Math.floor(quizState.timeRemaining / 60).toString().padStart(2, '0');
    const seconds = (quizState.timeRemaining % 60).toString().padStart(2, '0');
    $('#timer-pill').textContent = `${minutes}:${seconds}`;
    if (quizState.timeRemaining <= 60) $('#timer-pill').style.animation = 'pulse 1s infinite';
    if (quizState.timeRemaining <= 0) submitQuiz();
    saveProgress();
  }, 1000);
}

function submitQuiz() {
  clearInterval(countdownTimer);
  const answers = quizState.answers;
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  const review = [];
  quizData.questions.forEach((question) => {
    const response = answers[question.id];
    if (!response) {
      skipped += 1;
      review.push({ ...question, userAnswer: '', status: 'skipped' });
    } else if (response === question.correctAnswer) {
      correct += 1;
      review.push({ ...question, userAnswer: response, status: 'correct' });
    } else {
      wrong += 1;
      review.push({ ...question, userAnswer: response, status: 'wrong' });
    }
  });
  const score = correct * (quizData.marks || 1) - wrong * (quizData.negativeMarks || 0);
  const percentage = Math.round((correct / quizData.questions.length) * 100);
  const accuracy = quizData.questions.length ? Math.round((correct / quizData.questions.length) * 100) : 0;
  const result = { quizId: quizState.quizId, score, correct, wrong, skipped, percentage, accuracy, timeTaken: (quizData.duration * 60) - quizState.timeRemaining, review, marks: quizData.marks || 1, negativeMarks: quizData.negativeMarks || 0 };
  storeAnalysis(review);
  localStorage.setItem('quizverse-result', JSON.stringify(result));
  window.location.href = 'result.html';
}

function bindQuizEvents() {
  $('#start-quiz')?.addEventListener('click', startQuiz);
  $('#cancel-quiz')?.addEventListener('click', () => window.location.href = 'index.html');
  $('#prev-btn')?.addEventListener('click', () => { currentQuestionIndex = Math.max(0, currentQuestionIndex - 1); renderQuestion(); });
  $('#next-btn')?.addEventListener('click', () => { currentQuestionIndex = Math.min(quizData.questions.length - 1, currentQuestionIndex + 1); renderQuestion(); });
  $('#save-btn')?.addEventListener('click', saveProgress);
  $('#clear-btn')?.addEventListener('click', () => { delete quizState.answers[quizData.questions[currentQuestionIndex].id]; saveProgress(); renderQuestion(); renderPalette(); });
  $('#review-btn')?.addEventListener('click', () => { const id = quizData.questions[currentQuestionIndex].id; quizState.marked = quizState.marked || []; if (quizState.marked.includes(id)) { quizState.marked = quizState.marked.filter((item) => item !== id); } else { quizState.marked.push(id); } saveProgress(); renderPalette(); showToast('Question marked for review.'); });
  $('#submit-btn')?.addEventListener('click', submitQuiz);
  $('#bookmark-question')?.addEventListener('click', () => { const id = quizData.questions[currentQuestionIndex].id; quizState.bookmarked = quizState.bookmarked || []; if (quizState.bookmarked.includes(id)) { quizState.bookmarked = quizState.bookmarked.filter((item) => item !== id); } else { quizState.bookmarked.push(id); } saveProgress(); renderPalette(); showToast('Bookmark updated.'); });
  $('#font-decrease')?.addEventListener('click', () => setFontSize(Math.max(14, getFontSize() - 1)));
  $('#font-increase')?.addEventListener('click', () => setFontSize(getFontSize() + 1));
  $('#quiz-language')?.addEventListener('change', (event) => { language = event.target.value; setPreferredLanguage(language); renderQuestion(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.exitFullscreen?.();
    }
    if (event.key === 'f') {
      document.documentElement.requestFullscreen?.();
    }
  });
  $('#fullscreen-toggle')?.addEventListener('click', () => document.documentElement.requestFullscreen?.());
}

window.addEventListener('beforeunload', (event) => {
  saveProgress();
  event.preventDefault();
  event.returnValue = '';
});

document.addEventListener('DOMContentLoaded', () => {
  initializeQuizPage();
  bindQuizEvents();
});
