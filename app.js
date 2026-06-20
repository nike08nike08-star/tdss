const GUIDES = {
  anxiety: {
    method: "478 호흡법",
    title: "숨을 천천히 되찾기",
    message:
      "선생님, 지금 몸이 놀라서 경보를 켠 상태일 수 있어요. 먼저 안전한 곳에 앉거나 기대고, 호흡의 길이를 조금씩 늦춰볼게요.",
    phases: [
      { label: "4초간 들이쉬세요", seconds: 4, orb: "expand" },
      { label: "7초간 멈춰볼게요", seconds: 7, orb: "expand" },
      { label: "8초간 내쉬세요", seconds: 8, orb: "contract" },
    ],
    steps: [
      "두 발을 바닥에 붙이고 어깨 힘을 내려놓습니다.",
      "코로 4초 동안 숨을 들이쉽니다.",
      "숨을 7초 동안 편안히 머금습니다.",
      "입으로 8초 동안 길게 내쉽니다.",
      "총 3회 반복한 뒤 심장 박동이 조금 느려졌는지 확인합니다.",
    ],
  },
  anger: {
    method: "나비 포옹법",
    title: "올라온 감정을 몸으로 낮추기",
    message:
      "선생님, 화가 올라오는 건 부당하거나 힘든 일을 겪은 뒤 나타날 수 있는 자연스러운 반응이에요. 지금은 말보다 몸을 먼저 진정시켜볼게요.",
    phases: [
      { label: "왼손으로 가볍게 톡", seconds: 2, orb: "expand" },
      { label: "오른손으로 가볍게 톡", seconds: 2, orb: "contract" },
    ],
    steps: [
      "양팔을 가슴 앞에서 교차해 손바닥을 어깨나 윗팔에 올립니다.",
      "왼손, 오른손 순서로 아주 가볍게 톡톡 두드립니다.",
      "속도는 천천히, 힘은 약하게 유지합니다.",
      "머릿속 문장은 잠시 멈추고 손의 감각만 따라갑니다.",
      "30초 뒤 턱, 어깨, 가슴의 긴장이 줄었는지 살펴봅니다.",
    ],
  },
  sadness: {
    method: "착지 기법",
    title: "지금 이곳으로 돌아오기",
    message:
      "선생님, 기운이 빠지고 눈물이 나는 순간에는 마음이 너무 멀리 가버린 것처럼 느껴질 수 있어요. 지금 보이는 것부터 천천히 붙잡아볼게요.",
    phases: [
      { label: "보이는 것 5가지", seconds: 5, orb: "expand" },
      { label: "느껴지는 것 4가지", seconds: 4, orb: "expand" },
      { label: "들리는 것 3가지", seconds: 3, orb: "contract" },
      { label: "숨을 한 번 길게", seconds: 6, orb: "contract" },
    ],
    steps: [
      "눈에 보이는 물건 5가지를 조용히 이름 붙입니다.",
      "발바닥, 의자, 옷감처럼 몸에 닿는 감각 4가지를 찾습니다.",
      "주변에서 들리는 소리 3가지를 들어봅니다.",
      "지금 맡을 수 있는 냄새나 입안의 감각을 하나 확인합니다.",
      "마지막으로 숨을 한 번 길게 내쉬며 '지금 여기'라고 말해봅니다.",
    ],
  },
};

const CRISIS_KEYWORDS = [
  "자살",
  "자해",
  "죽고",
  "죽어",
  "죽을",
  "살기 싫",
  "살기싫",
  "극단",
  "목숨",
  "해치",
  "사라지고",
  "없어지고",
  "끝내고",
];

const symptomGrid = document.querySelector("#symptomGrid");
const guidePanel = document.querySelector("#guidePanel");
const methodLabel = document.querySelector("#methodLabel");
const guideTitle = document.querySelector("#guideTitle");
const guideMessage = document.querySelector("#guideMessage");
const stepList = document.querySelector("#stepList");
const resetButton = document.querySelector("#resetButton");
const startButton = document.querySelector("#startButton");
const nextButton = document.querySelector("#nextButton");
const timerCount = document.querySelector("#timerCount");
const phaseLabel = document.querySelector("#phaseLabel");
const breathOrb = document.querySelector("#breathOrb");
const freeText = document.querySelector("#freeText");
const checkButton = document.querySelector("#checkButton");
const inputFeedback = document.querySelector("#inputFeedback");
const crisisModal = document.querySelector("#crisisModal");
const closeModalButton = document.querySelector("#closeModalButton");

let selectedGuide = null;
let phaseIndex = 0;
let timerId = null;

function showGuide(key) {
  selectedGuide = GUIDES[key];
  phaseIndex = 0;
  clearTimer();

  document.querySelectorAll(".symptom-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.symptom === key);
  });

  methodLabel.textContent = selectedGuide.method;
  guideTitle.textContent = selectedGuide.title;
  guideMessage.textContent = selectedGuide.message;
  stepList.innerHTML = selectedGuide.steps
    .map((step, index) => `<li class="${index === 0 ? "current" : ""}">${step}</li>`)
    .join("");
  timerCount.textContent = "0";
  phaseLabel.textContent = "준비되면 시작을 눌러주세요";
  breathOrb.className = "breath-orb";
  guidePanel.hidden = false;
  guidePanel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function runPhase() {
  if (!selectedGuide) return;

  clearTimer();
  const phase = selectedGuide.phases[phaseIndex];
  let remaining = phase.seconds;
  timerCount.textContent = remaining;
  phaseLabel.textContent = phase.label;
  breathOrb.className = `breath-orb ${phase.orb}`;
  highlightStep();

  timerId = window.setInterval(() => {
    remaining -= 1;
    timerCount.textContent = remaining;

    if (remaining <= 0) {
      clearTimer();
      phaseIndex = (phaseIndex + 1) % selectedGuide.phases.length;
      if (phaseIndex === 0) {
        phaseLabel.textContent = "한 번 더 반복해도 좋습니다";
        breathOrb.className = "breath-orb";
      } else {
        runPhase();
      }
    }
  }, 1000);
}

function highlightStep() {
  const items = Array.from(stepList.querySelectorAll("li"));
  const current = Math.min(phaseIndex + 1, items.length - 1);
  items.forEach((item, index) => item.classList.toggle("current", index === current));
}

function nextPhase() {
  if (!selectedGuide) return;
  phaseIndex = (phaseIndex + 1) % selectedGuide.phases.length;
  runPhase();
}

function clearTimer() {
  if (timerId) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function resetGuide() {
  clearTimer();
  selectedGuide = null;
  guidePanel.hidden = true;
  document.querySelectorAll(".symptom-card").forEach((card) => card.classList.remove("active"));
}

function containsCrisisKeyword(value) {
  const normalized = value.replace(/\s+/g, " ").trim();
  const compact = normalized.replace(/\s+/g, "");
  return CRISIS_KEYWORDS.some((keyword) => {
    const compactKeyword = keyword.replace(/\s+/g, "");
    return normalized.includes(keyword) || compact.includes(compactKeyword);
  });
}

function checkText() {
  const value = freeText.value.trim();

  if (!value) {
    inputFeedback.textContent =
      "선생님, 지금은 복잡하게 설명하지 않아도 괜찮아요. 위 버튼 중 가장 가까운 상태를 하나만 골라주세요.";
    return;
  }

  if (containsCrisisKeyword(value)) {
    crisisModal.hidden = false;
    closeModalButton.focus();
    return;
  }

  inputFeedback.textContent =
    "적어주신 내용만으로는 자동 판단하지 않을게요. 지금 가장 가까운 버튼을 하나 고르면 바로 안정화 가이드를 시작합니다.";
}

symptomGrid.addEventListener("click", (event) => {
  const card = event.target.closest(".symptom-card");
  if (!card) return;
  showGuide(card.dataset.symptom);
});

startButton.addEventListener("click", runPhase);
nextButton.addEventListener("click", nextPhase);
resetButton.addEventListener("click", resetGuide);
checkButton.addEventListener("click", checkText);
freeText.addEventListener("keydown", (event) => {
  if (event.key === "Enter") checkText();
});
closeModalButton.addEventListener("click", () => {
  crisisModal.hidden = true;
  freeText.focus();
});
