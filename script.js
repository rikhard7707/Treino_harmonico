const tones = ["Dó maior", "Sol maior", "Ré maior", "Lá maior", "Mi maior", "Si maior", "Fá# maior", "Dó# maior", "Sol# maior", "Ré# maior", "Lá# maior", "Fá maior"];
const notesOrder = ["Dó", "Dó#", "Ré", "Ré#", "Mi", "Fá", "Fá#", "Sol", "Sol#", "Lá", "Lá#", "Si"];

const chordPool = [
  "Dó maior", "Dó menor", "Dó# maior", "Dó# menor", "Ré maior", "Ré menor",
  "Ré# maior", "Ré# menor", "Mi maior", "Mi menor", "Fá maior", "Fá menor",
  "Fá# maior", "Fá# menor", "Sol maior", "Sol menor", "Sol# maior", "Sol# menor",
  "Lá maior", "Lá menor", "Lá# maior", "Lá# menor", "Si maior", "Si menor"
];

const majorScaleIntervals = [0, 2, 4, 5, 7, 9, 11];
const degreeNames = ["I", "II", "III", "IV", "V", "VI", "VII"];

function noteIndex(note) {
  return notesOrder.indexOf(note);
}

function buildMajorChords(root) {
  const rootIdx = noteIndex(root);
  const scale = majorScaleIntervals.map(i => notesOrder[(rootIdx + i) % 12]);
  const qualities = ["maior", "menor", "menor", "maior", "maior", "menor", "diminuto"];
  return scale.map((note, i) => `${note} ${qualities[i]}`);
}

const questions = [];
tones.forEach(tonic => {
  const root = tonic.replace(" maior", "");
  buildMajorChords(root).forEach((answer, idx) => {
    questions.push({
      tonic,
      q: `No campo harmônico de ${tonic}, qual é o ${degreeNames[idx]} grau?`,
      a: answer
    });
  });
});

const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const msgEl = document.getElementById("msg");
const scoreBox = document.getElementById("scoreBox");
const errorBox = document.getElementById("errorBox");
const phaseBox = document.getElementById("phaseBox");
const stepBox = document.getElementById("stepBox");
const bar = document.getElementById("bar");
const restartBtn = document.getElementById("restartBtn");

let current = 0, score = 0, errors = 0, ended = false;

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function updateUI() {
  const q = questions[current] || questions[questions.length - 1];
  scoreBox.textContent = `Pontos: ${score}`;
  errorBox.textContent = `Erros: ${errors} / 3`;
  phaseBox.textContent = `Tom: ${q.tonic}`;
  stepBox.textContent = `Grau ${current % 7 + 1} de 7`;
  bar.style.width = `${(score / questions.length) * 100}%`;
}

function buildOptions(correct) {
  const wrong = shuffle(chordPool.filter(x => x !== correct)).slice(0, 5);
  return shuffle([correct, ...wrong]).slice(0, 6);
}

function renderQuestion() {
  if (ended) return;
  const item = questions[current];
  questionEl.textContent = item.q;
  msgEl.textContent = "";
  answersEl.innerHTML = "";

  buildOptions(item.a).forEach(option => {
    const btn = document.createElement("button");
    btn.textContent = option;
    btn.onclick = () => checkAnswer(option);
    answersEl.appendChild(btn);
  });

  updateUI();
}

function endGame(type, message) {
  ended = true;
  answersEl.innerHTML = "";
  questionEl.textContent = type === "win" ? "Você concluiu o jogo!" : "Fim de jogo.";
  msgEl.innerHTML = `<span class="${type === "win" ? "gold" : "bad"}">${message}</span>`;
  updateUI();
}

function checkAnswer(choice) {
  if (ended) return;
  const right = questions[current].a;
  [...answersEl.querySelectorAll("button")].forEach(b => b.disabled = true);

  if (choice === right) {
    score += 1;
    current += 1;
    msgEl.innerHTML = '<span class="ok">Correto! Avançando...</span>';
    updateUI();

    setTimeout(() => {
      if (current >= questions.length) {
        endGame("win", `Parabéns! Você fechou o jogo com ${score} ponto(s) e ${errors} erro(s). Sua dedicação fez toda a diferença.`);
      } else {
        renderQuestion();
      }
    }, 700);
  } else {
    errors += 1;
    msgEl.innerHTML = `<span class="bad">Errado. A resposta correta era ${right}.</span>`;
    updateUI();

    if (errors >= 3) {
      setTimeout(() => endGame("lose", `Você fez ${score} ponto(s) e atingiu 3 erros. O treino foi encerrado.`), 700);
    } else {
      setTimeout(() => renderQuestion(), 900);
    }
  }
}

function restart() {
  current = 0;
  score = 0;
  errors = 0;
  ended = false;
  questionEl.textContent = "Clique em iniciar para começar.";
  msgEl.textContent = "";
  answersEl.innerHTML = "";
  updateUI();
  renderQuestion();
}

restartBtn.addEventListener("click", restart);
restart();