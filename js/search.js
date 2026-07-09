function filterQuizzes(quizzes, query, filters) {
  const search = (query || '').trim().toLowerCase();
  return quizzes.filter((quiz) => {
    const haystack = `${quiz.title} ${quiz.subject} ${quiz.category} ${quiz.difficulty}`.toLowerCase();
    const matchesQuery = !search || haystack.includes(search);
    const matchesSubject = !filters.subject || quiz.subject === filters.subject;
    const matchesDifficulty = !filters.difficulty || quiz.difficulty === filters.difficulty;
    const matchesCategory = !filters.category || quiz.category === filters.category;
    const matchesLanguage = !filters.language || quiz.languages.includes(filters.language);
    const matchesQuestionCount = !filters.questionCount || quiz.questions.length >= Number(filters.questionCount);
    return matchesQuery && matchesSubject && matchesDifficulty && matchesCategory && matchesLanguage && matchesQuestionCount;
  });
}

function sortQuizzes(quizzes, sortKey) {
  const sorted = [...quizzes];
  switch (sortKey) {
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    case 'az':
      return sorted.sort((a, b) => a.title.localeCompare(b.title));
    case 'questions':
      return sorted.sort((a, b) => b.questions.length - a.questions.length);
    case 'newest':
    default:
      return sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }
}
