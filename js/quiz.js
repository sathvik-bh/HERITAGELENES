/**
 * HeritageLens — Heritage Quiz & Gamification Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const esc = window.HLUI.escapeHtml;
  const allQuestions = window.HL_QUESTIONS || [];

  const setupPane = document.getElementById('quizSetupPane');
  const activePane = document.getElementById('quizActivePane');
  const resultPane = document.getElementById('quizResultPane');

  const catSelect = document.getElementById('quizCategorySelect');
  const diffSelect = document.getElementById('quizDifficultySelect');
  const countSelect = document.getElementById('quizCountSelect');
  const startBtn = document.getElementById('quizStartBtn');

  const progressText = document.getElementById('quizProgressText');
  const timerText = document.getElementById('quizTimerText');
  const progressBar = document.getElementById('quizProgressBar');
  const qCategoryBadge = document.getElementById('quizQCategory');
  const qTextEl = document.getElementById('quizQText');
  const optionsMount = document.getElementById('quizOptionsMount');
  const explainBox = document.getElementById('quizExplainBox');
  const prevBtn = document.getElementById('quizPrevBtn');
  const nextBtn = document.getElementById('quizNextBtn');
  const finishBtn = document.getElementById('quizFinishBtn');

  // Populate Categories
  Array.from(new Set(allQuestions.map(q => q.category))).forEach(c => {
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    catSelect.appendChild(o);
  });

  let sessionQuestions = [];
  let answers = [];
  let currentIdx = 0;
  let timerInterval = null;
  let secondsLeft = 0;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function startQuiz() {
    const cat = catSelect.value;
    const diff = diffSelect.value;
    const count = Number(countSelect.value);

    let pool = allQuestions.filter(q => (!cat || q.category === cat) && (!diff || q.difficulty === diff));
    if (pool.length < 5) {
      pool = allQuestions.filter(q => !cat || q.category === cat);
    }
    sessionQuestions = shuffle(pool).slice(0, Math.min(count, pool.length));
    answers = new Array(sessionQuestions.length).fill(null);
    currentIdx = 0;

    secondsLeft = sessionQuestions.length * 30;
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      secondsLeft--;
      updateTimerUI();
      if (secondsLeft <= 0) {
        clearInterval(timerInterval);
        submitQuiz();
      }
    }, 1000);

    setupPane.classList.add('d-none');
    resultPane.classList.add('d-none');
    activePane.classList.remove('d-none');
    updateTimerUI();
    renderQuestion();
  }

  function updateTimerUI() {
    const m = Math.floor(Math.max(0, secondsLeft) / 60);
    const s = Math.max(0, secondsLeft) % 60;
    timerText.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function renderQuestion() {
    const q = sessionQuestions[currentIdx];
    const chosen = answers[currentIdx];
    const total = sessionQuestions.length;

    progressText.textContent = `Question ${currentIdx + 1} of ${total}`;
    progressBar.style.width = `${((currentIdx + 1) / total) * 100}%`;
    qCategoryBadge.textContent = `${q.category} • ${q.difficulty.toUpperCase()}`;
    qTextEl.textContent = q.question;

    optionsMount.innerHTML = q.options.map((opt, idx) => {
      let cls = 'btn-museum-outline text-start justify-content-start';
      if (chosen !== null) {
        if (idx === q.correctIndex) cls = 'btn btn-success text-start';
        else if (idx === chosen) cls = 'btn btn-danger text-start';
      }
      return `
        <button type="button" class="${cls} w-100 py-3 px-3" data-opt-idx="${idx}" ${chosen !== null ? 'disabled' : ''}>
          <span class="fw-bold me-2">${String.fromCharCode(65 + idx)}.</span>
          <span>${esc(opt)}</span>
        </button>
      `;
    }).join('');

    if (chosen !== null) {
      const isRight = chosen === q.correctIndex;
      explainBox.className = `alert mt-3 mb-0 small ${isRight ? 'alert-success' : 'alert-warning'}`;
      explainBox.innerHTML = `<strong>${isRight ? 'Correct!' : 'Explanation:'}</strong> ${esc(q.explanation)}`;
      explainBox.classList.remove('d-none');
    } else {
      explainBox.classList.add('d-none');
    }

    prevBtn.disabled = currentIdx === 0;
    nextBtn.classList.toggle('d-none', currentIdx === total - 1);
    finishBtn.classList.toggle('d-none', currentIdx !== total - 1);
  }

  optionsMount.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-opt-idx]');
    if (!btn || answers[currentIdx] !== null) return;
    answers[currentIdx] = Number(btn.dataset.optIdx);
    renderQuestion();
  });

  prevBtn.addEventListener('click', () => {
    if (currentIdx > 0) { currentIdx--; renderQuestion(); }
  });
  nextBtn.addEventListener('click', () => {
    if (currentIdx < sessionQuestions.length - 1) { currentIdx++; renderQuestion(); }
  });
  finishBtn.addEventListener('click', submitQuiz);

  function submitQuiz() {
    clearInterval(timerInterval);
    let score = 0;
    sessionQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) score++;
    });
    const total = sessionQuestions.length;
    const percentage = total ? Math.round((score / total) * 100) : 0;
    const categoryLabel = catSelect.value || 'Mixed Heritage';

    HLStorage.recordQuizResult({
      date: new Date().toISOString(),
      category: categoryLabel,
      difficulty: diffSelect.value || 'all',
      score,
      total,
      percentage
    });

    activePane.classList.add('d-none');
    resultPane.classList.remove('d-none');

    document.getElementById('quizScoreHeadline').textContent = `${score} / ${total} (${percentage}%)`;
    document.getElementById('quizResultSub').textContent = `Category: ${categoryLabel} • Recorded to LocalStorage`;

    document.getElementById('quizReviewList').innerHTML = sessionQuestions.map((q, idx) => {
      const ok = answers[idx] === q.correctIndex;
      return `
        <div class="p-3 rounded border" style="background:var(--bg-secondary);border-color:${ok ? 'rgba(25,135,84,0.45)' : 'rgba(220,53,69,0.45)'}!important;">
          <div class="small fw-semibold mb-1">${idx + 1}. ${esc(q.question)}</div>
          <div class="small ${ok ? 'text-success' : 'text-danger'} mb-1">
            Your answer: ${answers[idx] !== null ? esc(q.options[answers[idx]]) : 'Unanswered'} &bull; Correct: ${esc(q.options[q.correctIndex])}
          </div>
          <div class="small text-muted">${esc(q.explanation)}</div>
        </div>
      `;
    }).join('');

    renderHistoryAndBadges();
  }

  function renderHistoryAndBadges() {
    const state = HLStorage.getState();
    const hist = state.quizHistory || [];
    const best = hist.reduce((m, x) => Math.max(m, x.percentage), 0);
    document.getElementById('quizHighScoreBadge').textContent = `Best Score: ${best}% (${hist.length} attempt${hist.length === 1 ? '' : 's'})`;

    const histMount = document.getElementById('quizHistoryMount');
    if (!hist.length) {
      histMount.innerHTML = '<div class="small text-muted">No completed quizzes recorded yet.</div>';
    } else {
      histMount.innerHTML = hist.slice(0, 6).map(h => `
        <div class="d-flex justify-content-between align-items-center p-2 rounded border small" style="background:var(--bg-secondary);border-color:var(--border-sandstone)!important;">
          <div><strong>${esc(h.category)}</strong> <span class="text-muted">(${esc(h.difficulty)})</span></div>
          <span class="museum-badge">${h.score}/${h.total} (${h.percentage}%)</span>
        </div>
      `).join('');
    }
    if (window.HLAchievements) window.HLAchievements.renderBadges('quizBadgesGrid');
  }

  startBtn.addEventListener('click', startQuiz);
  document.getElementById('quizRetryBtn').addEventListener('click', () => {
    resultPane.classList.add('d-none');
    setupPane.classList.remove('d-none');
  });

  renderHistoryAndBadges();
});
