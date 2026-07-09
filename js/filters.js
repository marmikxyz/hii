function buildFilterOptions(quizzes) {
  const subjects = [...new Set(quizzes.map((quiz) => quiz.subject).filter(Boolean))];
  const difficulties = [...new Set(quizzes.map((quiz) => quiz.difficulty).filter(Boolean))];
  const categories = [...new Set(quizzes.map((quiz) => quiz.category).filter(Boolean))];
  const languages = [...new Set(quizzes.flatMap((quiz) => quiz.languages || []))];
  return { subjects, difficulties, categories, languages };
}

function populateFilterSelects(options) {
  const subjectSelect = $('#subject-filter');
  const difficultySelect = $('#difficulty-filter');
  const categorySelect = $('#category-filter');
  const languageSelect = $('#language-filter');

  if (subjectSelect) populateSelect(subjectSelect, options.subjects, 'Subject');
  if (difficultySelect) populateSelect(difficultySelect, options.difficulties, 'Difficulty');
  if (categorySelect) populateSelect(categorySelect, options.categories, 'Category');
  if (languageSelect) populateSelect(languageSelect, options.languages, 'Language');
}

function populateSelect(select, values, placeholder) {
  if (!select) return;
  select.innerHTML = `<option value="">${placeholder}</option>`;
  values.forEach((value) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}
