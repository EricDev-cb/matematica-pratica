const TOTAL_QUESTIONS = 10;
const BEST_SCORE_KEY = 'matematica-em-jogo-best-streak';
const THEME_KEY = 'matematica-em-jogo-theme';

function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function factorial(n) { let result = 1; for (let i = 2; i <= n; i += 1) result *= i; return result; }
function doubleFactorial(n) { let result = 1; for (let i = n; i > 1; i -= 2) result *= i; return result; }
const storage = {
  get(key, fallback = null) { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* armazenamento indisponível não impede o treino */ } }
};
function signed(value) { return value < 0 ? `− ${Math.abs(value)}` : `+ ${value}`; }
function formatEquationCoefficient(value, variable = 'x') {
  if (value === 1) return variable;
  if (value === -1) return `−${variable}`;
  return `${value}${variable}`;
}

function gcd(a, b) { while (b) [a, b] = [b, a % b]; return Math.abs(a); }
function fraction(numerator, denominator) { const divisor = gcd(numerator, denominator); const sign = denominator < 0 ? -1 : 1; return { numerator: (numerator / divisor) * sign, denominator: (denominator / divisor) * sign }; }
function fractionText(value) { return value.denominator === 1 ? String(value.numerator) : `${value.numerator}/${value.denominator}`; }
function parseFraction(value) { const clean = value.replace(',', '.').replace(/\s+/g, ''); if (/^[+-]?\d+$/.test(clean)) return fraction(Number(clean), 1); const match = clean.match(/^([+-]?\d+)\/([+-]?\d+)$/); if (!match || Number(match[2]) === 0) return null; return fraction(Number(match[1]), Number(match[2])); }
function sameFraction(first, second) { return first && second && first.numerator === second.numerator && first.denominator === second.denominator; }
function power(base, exponent) { return base ** exponent; }

const operationConfig = {
  addition: { label: 'ADICIONE', makeQuestion: () => { const a = randomInt(1, 20); const b = randomInt(1, 20); return { expression: `${a} + ${b} =`, hint: 'Qual é o resultado?', answer: a + b }; } },
  subtraction: { label: 'SUBTRAIA', makeQuestion: () => { const a = randomInt(8, 30); const b = randomInt(1, a); return { expression: `${a} − ${b} =`, hint: 'Qual é o resultado?', answer: a - b }; } },
  multiplication: { label: 'MULTIPLIQUE', makeQuestion: () => { const a = randomInt(2, 10); const b = randomInt(2, 10); return { expression: `${a} × ${b} =`, hint: 'Qual é o resultado?', answer: a * b }; } },
  division: { label: 'DIVIDA', makeQuestion: () => { const divisor = randomInt(2, 10); const answer = randomInt(2, 12); return { expression: `${divisor * answer} ÷ ${divisor} =`, hint: 'A divisão é exata. Qual é o quociente?', answer }; } },
  parentheses: { label: 'RESPEITE A ORDEM', makeQuestion: () => { const a = randomInt(1, 9); const b = randomInt(2, 8); const c = randomInt(2, 6); const useAddition = Math.random() > 0.5; return useAddition ? { expression: `${a} + (${b} × ${c}) =`, hint: 'Resolva primeiro o que está entre parênteses.', answer: a + b * c } : { expression: `${a} × (${b} + ${c}) =`, hint: 'Resolva primeiro o que está entre parênteses.', answer: a * (b + c) }; } },
  factorial: { label: 'FATORIAL', makeQuestion: () => { const n = randomInt(3, 7); return { expression: `${n}! =`, hint: 'Multiplique todos os números inteiros de 1 até n.', answer: factorial(n) }; } },
  'double-factorial': { label: 'DUPLO FATORIAL', makeQuestion: () => { const n = randomInt(4, 9); return { expression: `${n}!! =`, hint: 'Multiplique n, n−2, n−4… até chegar a 1 ou 2.', answer: doubleFactorial(n) }; } },
  linear: { label: 'EQUAÇÃO DE 1º GRAU', makeQuestion: () => { const x = randomInt(-8, 9); const a = randomInt(2, 6); const b = randomInt(-9, 9); const c = a * x + b; return { expression: `${formatEquationCoefficient(a)} ${signed(b)} = ${c}`, hint: 'Qual é o valor de x?', answer: x }; } },
  quadratic: { label: 'EQUAÇÃO DE 2º GRAU', makeQuestion: () => { let r1 = randomInt(-7, 6); let r2 = randomInt(-6, 7); while (r2 === r1) r2 = randomInt(-6, 7); const sum = r1 + r2; const product = r1 * r2; return { expression: `x² ${signed(-sum)}x ${signed(product)} = 0`, hint: `Qual é a maior raiz? (raízes: ${Math.min(r1, r2)} e ${Math.max(r1, r2)})`, answer: Math.max(r1, r2) }; } },
  mental: { label: 'CÁLCULO MENTAL · 20S', timed: 20, makeQuestion: () => { const a = randomInt(10, 40); const b = randomInt(2, 12); const c = randomInt(2, 9); const kind = randomInt(0, 2); if (kind === 0) return { expression: `${a} + ${b} × ${c} =`, hint: 'Resolva de cabeça, respeitando a prioridade.', answer: a + b * c }; if (kind === 1) return { expression: `${a * c} ÷ ${c} + ${b} =`, hint: 'Tente sem papel ou calculadora.', answer: a + b }; return { expression: `${a + b} − ${b} × ${c} =`, hint: 'A multiplicação vem antes da subtração.', answer: a + b - b * c }; } },
  logarithm: { label: 'LOGARITMOS', makeQuestion: () => { const base = randomInt(2, 5); const exponent = randomInt(1, 4); const value = power(base, exponent); return { expression: `log₍${base}₎(${value}) =`, hint: `Qual expoente transforma ${base} em ${value}?`, answer: exponent }; } },
  fractions: { label: 'FRAÇÕES', makeQuestion: () => { const type = randomInt(0, 2); const denominator = randomInt(2, 9); const numerator = randomInt(2, denominator * 2); if (type === 0) { const value = fraction(numerator, denominator); return { expression: `Simplifique ${numerator}/${denominator} =`, hint: 'Digite a fração simplificada como a/b.', answer: value, answerType: 'fraction', displayAnswer: fractionText(value) }; } const first = fraction(randomInt(1, 7), randomInt(2, 9)); const second = fraction(randomInt(1, 7), randomInt(2, 9)); if (type === 1) { const value = fraction(first.numerator * second.denominator + second.numerator * first.denominator, first.denominator * second.denominator); return { expression: `${fractionText(first)} + ${fractionText(second)} =`, hint: 'Some e simplifique. Digite como a/b.', answer: value, answerType: 'fraction', displayAnswer: fractionText(value) }; } const comparison = first.numerator * second.denominator > second.numerator * first.denominator ? 1 : first.numerator * second.denominator < second.numerator * first.denominator ? 2 : 0; return { expression: `${fractionText(first)}  ?  ${fractionText(second)}`, hint: 'Digite 1 se a primeira é maior, 2 se a segunda é maior ou 0 se são iguais.', answer: comparison }; } },
  'powers-roots': { label: 'POTENCIAÇÃO E RADICIAÇÃO', makeQuestion: () => { const base = randomInt(2, 6); const exponent = randomInt(2, 3); if (Math.random() > 0.5) return { expression: `${base}^${exponent} =`, hint: 'Calcule a potência.', answer: power(base, exponent) }; const root = randomInt(2, 12); return { expression: `√${root * root} =`, hint: 'Qual é a raiz quadrada exata?', answer: root }; } },
  expressions: { label: 'EXPRESSÕES NUMÉRICAS', makeQuestion: () => { const a = randomInt(2, 9); const b = randomInt(2, 8); const c = randomInt(2, 6); const d = randomInt(1, 9); return { expression: `(${a} + ${b}) × ${c} − ${d} =`, hint: 'Resolva parênteses, multiplicação e depois subtração.', answer: (a + b) * c - d }; } }
};

const state = { operation: 'addition', questionIndex: 1, current: null, score: 0, correct: 0, wrong: 0, streak: 0, bestStreak: Number.parseInt(storage.get(BEST_SCORE_KEY, '0'), 10) || 0, roundFinished: false, answerLocked: false, transitionTimer: null, countdownTimer: null, timeLeft: null, lastFocusedElement: null };
const elements = {
  operationOptions: document.querySelectorAll('.operation-option'), themeToggle: document.querySelector('#theme-toggle'),
  form: document.querySelector('#answer-form'), input: document.querySelector('#answer-input'), feedback: document.querySelector('#feedback'),
  expression: document.querySelector('#question-expression'), operationLabel: document.querySelector('#operation-label'), answerPreview: document.querySelector('#answer-preview'), hint: document.querySelector('#question-hint'),
  questionNumber: document.querySelector('#question-number'), progressPercent: document.querySelector('#progress-percent'), progressFill: document.querySelector('#progress-fill'), progressTrack: document.querySelector('.progress-track'), timerDisplay: document.querySelector('#timer-display'),
  scoreValue: document.querySelector('#score-value'), correctCount: document.querySelector('#correct-count'), wrongCount: document.querySelector('#wrong-count'), streakCount: document.querySelector('#streak-count'), bestCount: document.querySelector('#best-count'), scoreMessage: document.querySelector('#score-message'), resetButton: document.querySelector('#reset-button'), skipButton: document.querySelector('#skip-button'),
  modal: document.querySelector('#completion-modal'), modalClose: document.querySelector('#modal-close'), modalRestart: document.querySelector('#modal-restart'), modalScore: document.querySelector('#modal-score'), modalCorrect: document.querySelector('#modal-correct'), modalStreak: document.querySelector('#modal-streak')
};

function getConfig() {
  if (state.operation === 'mixed') { const types = Object.keys(operationConfig); return operationConfig[types[randomInt(0, types.length - 1)]]; }
  return operationConfig[state.operation];
}
function stopCountdown() { if (state.countdownTimer) window.clearInterval(state.countdownTimer); state.countdownTimer = null; state.timeLeft = null; }
function startCountdown(seconds) {
  stopCountdown();
  state.timeLeft = seconds;
  const update = () => { elements.timerDisplay.textContent = `${state.timeLeft}s`; elements.timerDisplay.classList.toggle('is-urgent', state.timeLeft <= 5); };
  update();
  state.countdownTimer = window.setInterval(() => { if (state.answerLocked || state.roundFinished) return; state.timeLeft -= 1; update(); if (state.timeLeft <= 0) timeExpired(); }, 1000);
}
function timeExpired() { if (state.answerLocked || state.roundFinished) return; lockAnswer(); state.wrong += 1; state.streak = 0; elements.feedback.textContent = `Tempo esgotado! A resposta era ${state.current.displayAnswer ?? state.current.answer}.`; elements.feedback.className = 'feedback is-wrong'; updateStats(); state.transitionTimer = window.setTimeout(nextQuestion, 850); }
function createQuestion() {
  stopCountdown();
  const config = getConfig();
  state.current = { ...config.makeQuestion(), config };
  elements.expression.textContent = state.current.expression;
  elements.answerPreview.textContent = '?';
  elements.answerPreview.classList.remove('has-answer');
  elements.expression.append(elements.answerPreview);
  elements.hint.textContent = state.current.hint;
  elements.operationLabel.textContent = state.current.config.label;
  elements.input.value = '';
  elements.feedback.textContent = '';
  elements.feedback.className = 'feedback';
  state.answerLocked = false;
  elements.input.disabled = false;
  elements.form.querySelector('button').disabled = false;
  elements.timerDisplay.textContent = config.timed ? `${config.timed}s` : 'sem limite';
  elements.timerDisplay.classList.remove('is-urgent');
  elements.input.focus();
  updateProgress();
  if (config.timed) startCountdown(config.timed);
}
function updateProgress() { const completed = Math.max(0, state.questionIndex - 1); const percent = Math.round((completed / TOTAL_QUESTIONS) * 100); elements.questionNumber.textContent = String(state.questionIndex).padStart(2, '0'); elements.progressPercent.textContent = `${percent}%`; elements.progressFill.style.width = `${percent}%`; elements.progressTrack.setAttribute('aria-valuenow', completed); elements.progressTrack.setAttribute('aria-label', `Progresso: ${completed} de ${TOTAL_QUESTIONS} desafios concluídos`); }
function updateStats() { elements.scoreValue.textContent = state.score; elements.correctCount.textContent = state.correct; elements.wrongCount.textContent = state.wrong; elements.streakCount.textContent = state.streak; elements.bestCount.textContent = state.bestStreak; elements.scoreMessage.textContent = getScoreMessage(); }
function getScoreMessage() { if (state.correct === 0 && state.wrong === 0) return 'Comece com calma. A constância vem primeiro.'; if (state.streak >= 5) return 'Que sequência bonita! Você está voando.'; if (state.streak >= 3) return 'Muito bem! Mantenha esse ritmo.'; if (state.wrong > state.correct) return 'Respire, leia com calma e tente de novo.'; return 'Cada resposta certa deixa o próximo passo mais fácil.'; }
function setAnswerState(answer) { elements.answerPreview.textContent = answer; elements.answerPreview.classList.add('has-answer'); }
function lockAnswer() { state.answerLocked = true; elements.input.disabled = true; elements.form.querySelector('button').disabled = true; }
function submitAnswer(event) {
  event.preventDefault();
  if (state.roundFinished || state.answerLocked) return;
  const rawAnswer = elements.input.value.trim();
  if (rawAnswer === '' || (state.current.answerType !== 'fraction' && !Number.isFinite(Number(rawAnswer)))) { elements.feedback.textContent = 'Digite uma resposta válida para conferir.'; elements.feedback.className = 'feedback is-wrong'; elements.input.focus(); return; }
  let answer = Number(rawAnswer);
  let isCorrect = false;
  if (state.current.answerType === 'fraction') {
    const parsed = parseFraction(rawAnswer);
    if (!parsed) { elements.feedback.textContent = 'Digite uma fração válida, como 3/4.'; elements.feedback.className = 'feedback is-wrong'; elements.input.focus(); return; }
    answer = parsed;
    isCorrect = sameFraction(parsed, state.current.answer);
  } else {
    if (!Number.isInteger(answer)) { elements.feedback.textContent = 'Use um número inteiro para responder.'; elements.feedback.className = 'feedback is-wrong'; elements.input.focus(); return; }
    isCorrect = answer === state.current.answer;
  }
  setAnswerState(rawAnswer); lockAnswer(); stopCountdown();
  if (isCorrect) { state.correct += 1; state.streak += 1; state.score += 10 + Math.min(state.streak, 5); state.bestStreak = Math.max(state.bestStreak, state.streak); storage.set(BEST_SCORE_KEY, String(state.bestStreak)); elements.feedback.textContent = state.streak > 1 ? `Acertou! ${state.streak} seguidas.` : 'Acertou! Bom começo.'; elements.feedback.className = 'feedback is-correct'; }
  else { state.wrong += 1; state.streak = 0; elements.feedback.textContent = `Quase! A resposta era ${state.current.displayAnswer ?? state.current.answer}.`; elements.feedback.className = 'feedback is-wrong'; }
  updateStats(); state.transitionTimer = window.setTimeout(nextQuestion, 850);
}
function nextQuestion() { if (state.questionIndex >= TOTAL_QUESTIONS) { finishRound(); return; } state.questionIndex += 1; createQuestion(); }
function skipQuestion() { if (state.roundFinished || state.answerLocked) return; lockAnswer(); stopCountdown(); state.wrong += 1; state.streak = 0; elements.feedback.textContent = `Sem problema. A resposta era ${state.current.displayAnswer ?? state.current.answer}.`; elements.feedback.className = 'feedback is-wrong'; updateStats(); state.transitionTimer = window.setTimeout(nextQuestion, 650); }
function finishRound() { stopCountdown(); state.roundFinished = true; elements.progressPercent.textContent = '100%'; elements.progressFill.style.width = '100%'; elements.progressTrack.setAttribute('aria-valuenow', TOTAL_QUESTIONS); elements.progressTrack.setAttribute('aria-label', `Progresso: ${TOTAL_QUESTIONS} de ${TOTAL_QUESTIONS} desafios concluídos`); state.lastFocusedElement = document.activeElement; elements.modalScore.textContent = state.score; elements.modalCorrect.textContent = state.correct; elements.modalStreak.textContent = state.bestStreak; elements.modal.hidden = false; elements.modalRestart.focus(); }
function startNewRound() { if (state.transitionTimer) window.clearTimeout(state.transitionTimer); stopCountdown(); state.questionIndex = 1; state.current = null; state.score = 0; state.correct = 0; state.wrong = 0; state.streak = 0; state.roundFinished = false; state.answerLocked = false; elements.modal.hidden = true; updateStats(); createQuestion(); }
function closeModal() { elements.modal.hidden = true; const focusTarget = state.lastFocusedElement && !state.lastFocusedElement.disabled ? state.lastFocusedElement : elements.resetButton; focusTarget.focus(); }
function selectOperation(event) { state.operation = event.currentTarget.dataset.operation; elements.operationOptions.forEach((option) => { const selected = option.dataset.operation === state.operation; option.classList.toggle('is-selected', selected); option.setAttribute('aria-pressed', String(selected)); }); startNewRound(); }
function applyTheme(theme) { const dark = theme === 'dark'; document.body.dataset.theme = dark ? 'dark' : 'light'; elements.themeToggle.setAttribute('aria-pressed', String(dark)); elements.themeToggle.setAttribute('aria-label', dark ? 'Ativar tema claro' : 'Ativar tema escuro'); elements.themeToggle.querySelector('.theme-icon').textContent = dark ? '☀' : '☾'; elements.themeToggle.querySelector('.theme-label').textContent = dark ? 'Tema claro' : 'Tema escuro'; storage.set(THEME_KEY, dark ? 'dark' : 'light'); }
function toggleTheme() { applyTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark'); }

elements.operationOptions.forEach((option) => option.addEventListener('click', selectOperation));
elements.form.addEventListener('submit', submitAnswer); elements.resetButton.addEventListener('click', startNewRound); elements.skipButton.addEventListener('click', skipQuestion); elements.modalRestart.addEventListener('click', startNewRound); elements.modalClose.addEventListener('click', closeModal); elements.modal.addEventListener('click', (event) => { if (event.target === elements.modal) closeModal(); }); elements.themeToggle.addEventListener('click', toggleTheme);
elements.input.addEventListener('input', () => { if (!state.answerLocked) { const value = elements.input.value || '?'; setAnswerState(value); } });
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !elements.modal.hidden) closeModal();
  if (event.key === 'Tab' && !elements.modal.hidden) {
    const focusable = [elements.modalClose, elements.modalRestart];
    const currentIndex = focusable.indexOf(document.activeElement);
    const nextIndex = event.shiftKey ? (currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1) : (currentIndex >= focusable.length - 1 ? 0 : currentIndex + 1);
    event.preventDefault();
    focusable[nextIndex].focus();
  }
});

applyTheme(storage.get(THEME_KEY, 'light')); updateStats(); createQuestion();
