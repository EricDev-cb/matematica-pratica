const TOTAL_QUESTIONS = 10;
const BEST_SCORE_KEY = 'matematica-em-jogo-best-streak';

const operationConfig = {
  addition: { label: 'ADICIONE', operator: '+', verb: 'Some', makeQuestion: () => { const a = randomInt(1, 20); const b = randomInt(1, 20); return { a, b, answer: a + b }; } },
  subtraction: { label: 'SUBTRAIA', operator: '−', verb: 'Subtraia', makeQuestion: () => { const a = randomInt(8, 30); const b = randomInt(1, a); return { a, b, answer: a - b }; } },
  multiplication: { label: 'MULTIPLIQUE', operator: '×', verb: 'Multiplique', makeQuestion: () => { const a = randomInt(2, 10); const b = randomInt(2, 10); return { a, b, answer: a * b }; } }
};

const state = {
  operation: 'addition',
  questionIndex: 1,
  current: null,
  score: 0,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: Number.parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10),
  roundFinished: false
};

const elements = {
  operationOptions: document.querySelectorAll('.operation-option'),
  form: document.querySelector('#answer-form'),
  input: document.querySelector('#answer-input'),
  feedback: document.querySelector('#feedback'),
  firstNumber: document.querySelector('#first-number'),
  secondNumber: document.querySelector('#second-number'),
  operator: document.querySelector('#operator'),
  operationLabel: document.querySelector('#operation-label'),
  answerPreview: document.querySelector('#answer-preview'),
  questionNumber: document.querySelector('#question-number'),
  progressPercent: document.querySelector('#progress-percent'),
  progressFill: document.querySelector('#progress-fill'),
  progressTrack: document.querySelector('.progress-track'),
  scoreValue: document.querySelector('#score-value'),
  correctCount: document.querySelector('#correct-count'),
  wrongCount: document.querySelector('#wrong-count'),
  streakCount: document.querySelector('#streak-count'),
  bestCount: document.querySelector('#best-count'),
  scoreMessage: document.querySelector('#score-message'),
  resetButton: document.querySelector('#reset-button'),
  skipButton: document.querySelector('#skip-button'),
  modal: document.querySelector('#completion-modal'),
  modalClose: document.querySelector('#modal-close'),
  modalRestart: document.querySelector('#modal-restart'),
  modalScore: document.querySelector('#modal-score'),
  modalCorrect: document.querySelector('#modal-correct'),
  modalStreak: document.querySelector('#modal-streak')
};

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getConfig() {
  if (state.operation === 'mixed') {
    const operations = Object.keys(operationConfig);
    return operationConfig[operations[randomInt(0, operations.length - 1)]];
  }
  return operationConfig[state.operation];
}

function createQuestion() {
  const config = getConfig();
  state.current = { ...config.makeQuestion(), config };
  elements.firstNumber.textContent = state.current.a;
  elements.secondNumber.textContent = state.current.b;
  elements.operator.textContent = state.current.config.operator;
  elements.operationLabel.textContent = state.current.config.label;
  elements.input.value = '';
  elements.answerPreview.textContent = '?';
  elements.answerPreview.classList.remove('has-answer');
  elements.feedback.textContent = '';
  elements.feedback.className = 'feedback';
  elements.input.focus();
  updateProgress();
}


function updateProgress() {
  const completed = state.questionIndex - 1;
  const percent = Math.round((completed / TOTAL_QUESTIONS) * 100);

  elements.questionNumber.textContent =
    String(state.questionIndex).padStart(2, '0');

  elements.progressPercent.textContent = `${percent}%`;
  elements.progressFill.style.width = `${percent}%`;

  elements.progressTrack.setAttribute('aria-valuenow', completed);
}

function updateStats() {
  elements.scoreValue.textContent = state.score;
  elements.correctCount.textContent = state.correct;
  elements.wrongCount.textContent = state.wrong;
  elements.streakCount.textContent = state.streak;
  elements.bestCount.textContent = state.bestStreak;
  elements.scoreMessage.textContent = getScoreMessage();
}

function getScoreMessage() {
  if (state.correct === 0 && state.wrong === 0) return 'Comece com calma. A constância vem primeiro.';
  if (state.streak >= 5) return 'Que sequência bonita! Você está voando.';
  if (state.streak >= 3) return 'Muito bem! Mantenha esse ritmo.';
  if (state.wrong > state.correct) return 'Respire, leia com calma e tente de novo.';
  return 'Cada resposta certa deixa o próximo passo mais fácil.';
}

function submitAnswer(event) {
  event.preventDefault();
  if (state.roundFinished) return;
  const rawAnswer = elements.input.value.trim();
  if (rawAnswer === '') {
    elements.feedback.textContent = 'Digite uma resposta para conferir.';
    elements.feedback.className = 'feedback is-wrong';
    elements.input.focus();
    return;
  }
  const answer = Number(rawAnswer);
  elements.answerPreview.textContent = answer;
  elements.answerPreview.classList.add('has-answer');

  if (answer === state.current.answer) {
    state.correct += 1;
    state.streak += 1;
    state.score += 10 + Math.min(state.streak, 5);
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    localStorage.setItem(BEST_SCORE_KEY, String(state.bestStreak));
    elements.feedback.textContent = state.streak > 1 ? `Acertou! ${state.streak} seguidas.` : 'Acertou! Bom começo.';
    elements.feedback.className = 'feedback is-correct';
  } else {
    state.wrong += 1;
    state.streak = 0;
    elements.feedback.textContent = `Quase! A resposta era ${state.current.answer}.`;
    elements.feedback.className = 'feedback is-wrong';
  }
  updateStats();
  window.setTimeout(nextQuestion, 850);
}

function nextQuestion() {
  if (state.questionIndex >= TOTAL_QUESTIONS) {
    finishRound();
    return;
  }
  state.questionIndex += 1;
  createQuestion();
}

function skipQuestion() {
  if (state.roundFinished) return;
  state.wrong += 1;
  state.streak = 0;
  elements.feedback.textContent = `Sem problema. A resposta era ${state.current.answer}.`;
  elements.feedback.className = 'feedback is-wrong';
  updateStats();
  window.setTimeout(nextQuestion, 650);
}

function finishRound() {
  elements.progressPercent.textContent = '100%';
  elements.progressFill.style.width = '100%';
  elements.progressTrack.setAttribute('aria-valuenow', TOTAL_QUESTIONS);
  state.roundFinished = true;
  elements.modalScore.textContent = state.score;
  elements.modalCorrect.textContent = state.correct;
  elements.modalStreak.textContent = state.bestStreak;
  elements.modal.hidden = false;
  elements.modalRestart.focus();
}

function startNewRound() {
  state.questionIndex = 1;
  state.current = null;
  state.score = 0;
  state.correct = 0;
  state.wrong = 0;
  state.streak = 0;
  state.roundFinished = false;
  elements.modal.hidden = true;
  updateStats();
  createQuestion();
}

function closeModal() {
  elements.modal.hidden = true;
  elements.input.focus();
}

function selectOperation(event) {
  const selected = event.currentTarget.dataset.operation;
  state.operation = selected;
  elements.operationOptions.forEach((option) => option.classList.toggle('is-selected', option.dataset.operation === selected));
  startNewRound();
}

elements.operationOptions.forEach((option) => option.addEventListener('click', selectOperation));
elements.form.addEventListener('submit', submitAnswer);
elements.resetButton.addEventListener('click', startNewRound);
elements.skipButton.addEventListener('click', skipQuestion);
elements.modalRestart.addEventListener('click', startNewRound);
elements.modalClose.addEventListener('click', closeModal);
elements.modal.addEventListener('click', (event) => { if (event.target === elements.modal) closeModal(); });
elements.input.addEventListener('input', () => { elements.answerPreview.textContent = elements.input.value || '?'; elements.answerPreview.classList.toggle('has-answer', Boolean(elements.input.value)); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !elements.modal.hidden) closeModal(); });

updateStats();
createQuestion();
