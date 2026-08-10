const durations = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

const state = {
  mode: "focus",
  timeLeft: durations.focus,
  isRunning: false,
  intervalId: null,
  completedPomodoros: 0,
};

const timerDisplay = document.getElementById("timer-display");
const timerLabel = document.getElementById("timer-label");
const statusMessage = document.getElementById("status-message");
const completedCount = document.getElementById("completed-count");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");
const modeButtons = document.querySelectorAll(".mode-btn");

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const remainingSeconds = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function setMode(mode, resetTimer = true) {
  state.mode = mode;
  state.timeLeft = durations[mode];
  if (resetTimer) {
    state.isRunning = false;
    clearInterval(state.intervalId);
    state.intervalId = null;
  }

  updateUI();
}

function updateUI() {
  timerDisplay.textContent = formatTime(state.timeLeft);
  timerLabel.textContent =
    state.mode === "focus"
      ? "Focus Session"
      : state.mode === "shortBreak"
        ? "Short Break"
        : "Long Break";
  completedCount.textContent = state.completedPomodoros;

  document.title = `${formatTime(state.timeLeft)} • ${timerLabel.textContent}`;

  modeButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === state.mode);
  });

  startBtn.textContent = state.isRunning ? "Running" : "Start";
  startBtn.disabled = state.isRunning;
}

function startTimer() {
  if (state.isRunning) return;
  state.isRunning = true;
  updateUI();

  state.intervalId = setInterval(() => {
    state.timeLeft -= 1;
    updateUI();

    if (state.timeLeft <= 0) {
      clearInterval(state.intervalId);
      state.isRunning = false;
      handleSessionComplete();
    }
  }, 1000);
}

function pauseTimer() {
  if (!state.isRunning) return;
  clearInterval(state.intervalId);
  state.isRunning = false;
  state.intervalId = null;
  updateUI();
}

function resetTimer() {
  clearInterval(state.intervalId);
  state.isRunning = false;
  state.intervalId = null;
  state.timeLeft = durations[state.mode];
  updateUI();
}

function handleSessionComplete() {
  if (state.mode === "focus") {
    state.completedPomodoros += 1;
    if (state.completedPomodoros % 4 === 0) {
      setMode("longBreak", false);
      statusMessage.textContent = "Excellent work. Time for a long break.";
    } else {
      setMode("shortBreak", false);
      statusMessage.textContent = "Nice work. Take a short break.";
    }
  } else {
    setMode("focus", false);
    statusMessage.textContent = "Break over. Start another focus session.";
  }

  playAlert();
}

function playAlert() {
  if (typeof window !== "undefined") {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.1;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.35);
  }
}

startBtn.addEventListener("click", startTimer);
pauseBtn.addEventListener("click", pauseTimer);
resetBtn.addEventListener("click", resetTimer);

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setMode(button.dataset.mode);
    statusMessage.textContent = `Ready for ${button.textContent.toLowerCase()}.`;
  });
});

updateUI();
