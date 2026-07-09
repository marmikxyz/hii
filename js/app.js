document.addEventListener('DOMContentLoaded', () => {
  const savedTheme = getStoredTheme();
  setTheme(savedTheme);
  setFontSize(getFontSize());

  const themeToggle = $('#theme-toggle');
  themeToggle?.addEventListener('click', () => {
    const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    showToast(`Switched to ${nextTheme} mode.`);
  });

  const backToTop = $('#back-to-top');
  backToTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const searchInput = $('#search-input');
  const searchButton = $('#search-button');
  const grid = $('#quiz-grid');
  const subjectSelect = $('#subject-filter');
  const difficultySelect = $('#difficulty-filter');
  const categorySelect = $('#category-filter');
  const languageSelect = $('#language-filter');
  const questionCountSelect = $('#question-count-filter');
  const sortSelect = $('#sort-filter');

  if (grid) {
    toggleLoader(true);
    loadManifest().then((manifest) => {
      const quizCards = manifest.quizzes;
      const quizzes = quizCards.map((quiz) => ({ ...quiz, languages: quiz.languages || ['English', 'Hindi'], createdAt: quiz.createdAt || '2026-01-01' }));
      populateHomePage(quizzes);
      toggleLoader(false);
    }).catch(() => {
      toggleLoader(false);
      showToast('No quizzes available yet.');
    });
  }

  function populateHomePage(quizzes) {
    const stats = {
      quizzes: quizzes.length,
      questions: quizzes.reduce((sum, quiz) => sum + (quiz.questions || 0), 0),
      subjects: new Set(quizzes.map((quiz) => quiz.subject)).size,
      languages: new Set(quizzes.flatMap((quiz) => quiz.languages || [])).size
    };
    $('#stat-quizzes').textContent = stats.quizzes;
    $('#stat-questions').textContent = stats.questions;
    $('#stat-subjects').textContent = stats.subjects;
    $('#stat-languages').textContent = stats.languages;

    const renderer = () => {
      const filters = {
        subject: subjectSelect?.value || '',
        difficulty: difficultySelect?.value || '',
        category: categorySelect?.value || '',
        language: languageSelect?.value || '',
        questionCount: questionCountSelect?.value || ''
      };
      const query = searchInput?.value || '';
      const visible = sortQuizzes(filterQuizzes(quizzes, query, filters), sortSelect?.value || 'newest');
      grid.innerHTML = visible.map((quiz) => `
        <article class="quiz-card glass-panel">
          <img src="${quiz.image || 'https://i.ibb.co/Myzp4L6b/x.jpg'}" alt="${quiz.title}" />
          <h3>${quiz.title}</h3>
          <div class="quiz-meta">
            <span class="badge">${quiz.subject}</span>
            <span class="badge">${quiz.category}</span>
            <span class="badge">${quiz.difficulty}</span>
          </div>
          <p>${quiz.description || 'Challenge yourself with this curated set.'}</p>
          <div class="quiz-meta">
            <span class="badge">${quiz.questions} Questions</span>
            <span class="badge">${quiz.duration} min</span>
            <span class="badge">${quiz.languages.join(', ')}</span>
          </div>
          <a class="secondary-btn" href="quiz.html?quiz=${quiz.id}">Play Quiz</a>
        </article>
      `).join('');
      if (!visible.length) {
        grid.innerHTML = '<p>No quizzes match your filters.</p>';
      }
    };

    const updateFilterOptions = () => {
      const options = buildFilterOptions(quizzes);
      populateFilterSelects(options);
    };

    updateFilterOptions();
    [searchInput, searchButton, subjectSelect, difficultySelect, categorySelect, languageSelect, questionCountSelect, sortSelect].forEach((element) => {
      element?.addEventListener('input', renderer);
      element?.addEventListener('change', renderer);
    });
    searchButton?.addEventListener('click', renderer);
    renderer();
  }

  if (window.location.pathname.includes('result.html')) {
    const result = JSON.parse(localStorage.getItem('quizverse-result') || 'null');
    if (!result) return;
    $('#score').textContent = result.score;
    $('#correct').textContent = result.correct;
    $('#wrong').textContent = result.wrong;
    $('#skipped').textContent = result.skipped;
    $('#accuracy').textContent = `${result.accuracy}%`;
    $('#percentage').textContent = `${result.percentage}%`;
    $('#time-taken').textContent = `${result.timeTaken}s`;
    $('#rank').textContent = result.score >= 80 ? 'A+' : result.score >= 60 ? 'A' : 'B';
    $('#message').textContent = result.score >= 80 ? 'Excellent work!' : result.score >= 60 ? 'Great effort!' : 'Keep going!';
    const ring = $('#score-ring');
    if (ring) {
      ring.setAttribute('data-score', `${result.score}`);
      ring.style.background = `conic-gradient(var(--accent) 0deg, var(--accent-2) ${result.percentage * 3.6}deg, rgba(255,255,255,0.08) 0deg)`;
    }
    $('#download-pdf')?.addEventListener('click', () => window.print());
    $('#copy-result')?.addEventListener('click', async () => {
      await navigator.clipboard.writeText(`Score: ${result.score} | Accuracy: ${result.accuracy}%`);
      showToast('Result copied.');
    });
  }
});
