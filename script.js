// Personality Assessment Tool - JavaScript Logic

// Assessment questions data
const questions = [
  {
    id: 'complain',
    text: 'How often does this person complain about everyday things?',
    options: [
      { label: 'Never', value: 0 },
      { label: 'Rarely', value: 1 },
      { label: 'Sometimes', value: 2 },
      { label: 'Often', value: 3 },
      { label: 'Constantly', value: 4 }
    ]
  },
  {
    id: 'future',
    text: 'How positive are they about the future and plans?',
    options: [
      { label: 'Very positive', value: 0 },
      { label: 'Somewhat positive', value: 1 },
      { label: 'Neutral', value: 2 },
      { label: 'Somewhat negative', value: 3 },
      { label: 'Very negative', value: 4 }
    ]
  },
  {
    id: 'responsibility',
    text: 'Do they take responsibility for mistakes?',
    options: [
      { label: 'Always', value: 0 },
      { label: 'Usually', value: 1 },
      { label: 'Sometimes', value: 2 },
      { label: 'Rarely', value: 3 },
      { label: 'Never', value: 4 }
    ]
  },
  {
    id: 'people',
    text: 'How much do they see the worst in people?',
    options: [
      { label: 'Not at all', value: 0 },
      { label: 'Seldom', value: 1 },
      { label: 'Sometimes', value: 2 },
      { label: 'Often', value: 3 },
      { label: 'Always', value: 4 }
    ]
  },
  {
    id: 'criticism',
    text: 'How often do they give unsolicited criticism?',
    options: [
      { label: 'Never', value: 0 },
      { label: 'Rarely', value: 1 },
      { label: 'Sometimes', value: 2 },
      { label: 'Often', value: 3 },
      { label: 'Constantly', value: 4 }
    ]
  },
  {
    id: 'jealousy',
    text: "How do they react to other people's successes?",
    options: [
      { label: 'Celebrate openly', value: 0 },
      { label: 'Happy but quiet', value: 1 },
      { label: 'Neutral', value: 2 },
      { label: 'Downplays success', value: 3 },
      { label: 'Jealous / undermines', value: 4 }
    ]
  },
  {
    id: 'solutions',
    text: 'Are they solutions-oriented when problems arise?',
    options: [
      { label: 'Always suggest solutions', value: 0 },
      { label: 'Often suggest solutions', value: 1 },
      { label: 'Sometimes', value: 2 },
      { label: 'Rarely', value: 3 },
      { label: 'Never', value: 4 }
    ]
  }
];

// Sentiment word lists
const POSITIVE_WORDS = ['good','great','happy','hope','love','proud','excited','thank','grateful','optimistic','encourage','support'];
const NEGATIVE_WORDS = ['bad','hate','sad','angry','stupid','worthless','fail','terrible','useless','jealous','annoyed','frustrated','awful','miserable'];

let assessmentData = { name: '', answers: {}, selfComment: '', othersComment: '', result: null };

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  generateQuestions();
  attachListeners();
});

function generateQuestions() {
  const container = document.getElementById('questionsContainer');
  questions.forEach((q, i) => {
    const div = document.createElement('div');
    div.className = 'question-card p-6 rounded-2xl border-l-4 border-indigo-400 shadow-sm';
    div.innerHTML = `
      <div class="font-semibold mb-4 flex items-start gap-3">
        <span class="question-number">${i + 1}</span> ${q.text}
      </div>
      <div class="flex flex-wrap gap-3">
        ${q.options.map((opt, j) => `
          <label class="option-label flex items-center gap-2">
            <input type="radio" name="${q.id}" value="${opt.value}" class="w-4 h-4">
            <span class="option-text px-3 py-1 rounded-full ${j===0?'option-positive':j===q.options.length-1?'option-negative':'option-neutral'}">${opt.label}</span>
          </label>
        `).join('')}
      </div>
    `;
    container.appendChild(div);
  });
}

function attachListeners() {
  document.getElementById('personName').addEventListener('input', e => assessmentData.name = e.target.value);
  document.getElementById('selfComment').addEventListener('input', e => assessmentData.selfComment = e.target.value);
  document.getElementById('othersComment').addEventListener('input', e => assessmentData.othersComment = e.target.value);

  questions.forEach(q => {
    document.querySelectorAll(`input[name="${q.id}"]`).forEach(radio => {
      radio.addEventListener('change', () => {
        assessmentData.answers[q.id] = parseInt(radio.value);
        updateOptionStyles(q.id, parseInt(radio.value));
      });
    });
  });

  document.getElementById('analyzeBtn').addEventListener('click', () => {
    const btn = document.getElementById('analyzeBtn');
    btn.classList.add('loading');
    setTimeout(() => {
      btn.classList.remove('loading');
      analyzeResults();
    }, 1200); // Simulate a brief loading period
  });
  document.getElementById('resetBtn').addEventListener('click', resetForm);
  document.getElementById('exportBtn').addEventListener('click', exportResults);
}

function updateOptionStyles(qid, val) {
  document.querySelectorAll(`input[name="${qid}"]`).forEach(r => {
    r.nextElementSibling.classList.toggle('selected', parseInt(r.value) === val);
  });
}

function scoreFromChoices() {
  const max = questions.length * 4;
  const raw = questions.reduce((a,q) => a + (assessmentData.answers[q.id] ?? 2), 0);
  return { raw, max };
}

function sentimentScore(text) {
  if (!text.trim()) return 0;
  const words = text.toLowerCase().match(/\b[\w']+\b/g) || [];
  let score = 0;
  words.forEach(w => {
    if (POSITIVE_WORDS.includes(w)) score -= 1;
    if (NEGATIVE_WORDS.includes(w)) score += 1;
  });
  return score / Math.max(1, words.length);
}

function analyzeResults() {
  if (Object.keys(assessmentData.answers).length !== questions.length) {
    alert("Please answer all the questions before analyzing.");
    return;
  }
  
  const { raw, max } = scoreFromChoices();
  const choiceNorm = raw / max;
  const selfSent = sentimentScore(assessmentData.selfComment);
  const othersSent = sentimentScore(assessmentData.othersComment);
  const sentiment = (selfSent + othersSent) / 2;

  let negativity = choiceNorm * 100;
  negativity += sentiment * 40; // Adjusted for a more balanced score
  negativity = Math.max(0, Math.min(100, negativity));

  const category = negativity <= 30 ? 'Positive' : negativity <= 60 ? 'Mixed' : 'Negative';

  assessmentData.result = {
    negativity: Math.round(negativity),
    positivity: Math.round(100 - negativity),
    category, raw, max, sentiment
  };

  displayResults();
}

function displayResults() {
  const r = assessmentData.result;
  const results = document.getElementById('resultsSection');
  results.classList.remove('hidden');

  let categoryClass = '';
  switch (r.category) {
    case 'Positive':
      categoryClass = 'result-positive';
      break;
    case 'Mixed':
      categoryClass = 'result-mixed';
      break;
    case 'Negative':
      categoryClass = 'result-negative';
      break;
  }

  results.innerHTML = `
    <div id="resultCard" class="results-container ${categoryClass} p-8 rounded-2xl shadow-lg border-2">
      <h2 class="text-2xl font-bold mb-2">Analysis Complete! 🚀</h2>
      <p class="text-lg mb-4">The assessment indicates a **${r.category}** personality pattern.</p>
      
      <div class="mb-6">
        <div class="flex justify-between font-semibold text-sm">
          <span>Positivity Score</span>
          <span>${r.positivity}%</span>
        </div>
        <div class="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-3 overflow-hidden mt-1">
          <div 
            class="progress-bar h-full rounded-full bg-gradient-to-r from-green-400 to-emerald-500" 
            style="width: ${r.positivity}%;"
          ></div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-400">
        <div class="bg-white/50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <div class="font-bold text-slate-800 dark:text-slate-200 mb-2">Questionnaire Score</div>
          <p>${r.raw} / ${r.max} points awarded. Lower scores indicate more positive traits.</p>
        </div>
        <div class="bg-white/50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
          <div class="font-bold text-slate-800 dark:text-slate-200 mb-2">Sentiment Score</div>
          <p>Comments yielded a normalized score of ${r.sentiment.toFixed(2)}. Lower scores indicate more positive sentiment.</p>
        </div>
      </div>
    </div>
  `;
  document.getElementById('exportBtn').disabled = false;
  document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
  assessmentData = { name: '', answers: {}, selfComment: '', othersComment: '', result: null };
  document.getElementById('personName').value = '';
  document.getElementById('selfComment').value = '';
  document.getElementById('othersComment').value = '';
  document.querySelectorAll('input[type="radio"]').forEach(r => { r.checked = false; r.nextElementSibling.classList.remove('selected'); });
  document.getElementById('resultsSection').classList.add('hidden');
  document.getElementById('exportBtn').disabled = true;
}

function exportResults() {
  if (!assessmentData.result) return alert('Analyze first!');
  const blob = new Blob([JSON.stringify(assessmentData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(assessmentData.name||'person').replace(/[^a-z0-9]/gi,'_')}_assessment.json`;
  a.click();
  URL.revokeObjectURL(url);
}