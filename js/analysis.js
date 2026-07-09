function renderAnalysis() {
  const list = $('#analysis-list');
  const searchField = $('#analysis-search');
  const filterSelect = $('#analysis-filter');
  const result = JSON.parse(localStorage.getItem('quizverse-result') || 'null');
  const entries = result?.review || loadAnalysis();
  if (!list) return;
  const query = (searchField?.value || '').trim().toLowerCase();
  const filter = filterSelect?.value || 'all';
  const filtered = entries.filter((entry) => {
    const questionText = `${entry.question || ''} ${entry.correctAnswer || ''}`.toLowerCase();
    const matchesQuery = !query || questionText.includes(query);
    const matchesFilter = filter === 'all' || entry.status === filter || (filter === 'marked' && entry.marked);
    return matchesQuery && matchesFilter;
  });

  list.innerHTML = filtered.map((entry) => `
    <article class="analysis-item ${entry.status || 'skipped'}">
      <h3>${entry.question || 'Question'}</h3>
      <p><strong>Correct Answer:</strong> ${entry.correctAnswer || '—'}</p>
      <p><strong>Your Answer:</strong> ${entry.userAnswer || '—'}</p>
      <p><strong>Explanation:</strong> ${entry.explanation || 'No explanation provided.'}</p>
      <p><strong>Time Spent:</strong> ${entry.timeSpent || 0}s</p>
      <p><strong>Marks:</strong> ${entry.marks || 1}</p>
      <p><strong>Difficulty:</strong> ${entry.difficulty || 'Medium'}</p>
      <p><strong>Status:</strong> ${entry.status || 'skipped'}</p>
    </article>
  `).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  $('#analysis-search')?.addEventListener('input', renderAnalysis);
  $('#analysis-filter')?.addEventListener('change', renderAnalysis);
  renderAnalysis();
});
