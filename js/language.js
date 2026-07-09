function getPreferredLanguage() {
  return localStorage.getItem(STORAGE_KEYS.language) || 'english';
}

function setPreferredLanguage(language) {
  localStorage.setItem(STORAGE_KEYS.language, language);
}

function getQuestionText(question, language) {
  if (language === 'hindi' && question.questionHindi) {
    return question.questionHindi;
  }
  return question.question;
}

function getExplanationText(question, language) {
  if (language === 'hindi' && question.explanationHindi) {
    return question.explanationHindi;
  }
  return question.explanation;
}
