// ===== 番茄钟状态机 =====
// 状态: idle | running | paused
// 模式: work | break

const STATE = {
  IDLE: 'idle',
  RUNNING: 'running',
  PAUSED: 'paused',
};

const MODE = {
  WORK: 'work',
  BREAK: 'break',
};

// 默认时长（秒）
const DURATION = {
  work: 25 * 60,   // 25 分钟
  break: 5 * 60,   // 5 分钟
};

// 当前状态
let mode = MODE.WORK;
let status = STATE.IDLE;
let timeLeft = DURATION.work;   // 剩余秒数
let totalTime = DURATION.work;  // 当前阶段总秒数
let timerInterval = null;

// ===== DOM 元素 =====
const elMinutes = document.getElementById('minutes');
const elSeconds = document.getElementById('seconds');
const elProgress = document.getElementById('progressCircle');
const elWorkLabel = document.getElementById('workLabel');
const elBreakLabel = document.getElementById('breakLabel');
const elBtnStart = document.getElementById('btnStart');

// 进度环周长
const CIRCUMFERENCE = 2 * Math.PI * 90; // ≈ 565.49

// ===== 工具函数 =====
function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return {
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
  };
}

function updateDisplay() {
  const { minutes, seconds } = formatTime(timeLeft);
  elMinutes.textContent = minutes;
  elSeconds.textContent = seconds;

  // 更新进度环
  const progress = 1 - timeLeft / totalTime;
  elProgress.style.strokeDashoffset = CIRCUMFERENCE * progress;
}

function updateProgressColor() {
  if (mode === MODE.WORK) {
    elProgress.style.stroke = '#00f0f0';  // 霓虹青
  } else {
    elProgress.style.stroke = '#e500e5';  // 霓虹洋红
  }
}

function updateModeUI() {
  if (mode === MODE.WORK) {
    elWorkLabel.classList.add('active', 'work-mode');
    elBreakLabel.classList.remove('active', 'break-mode');
    elBtnStart.classList.remove('break-active');
  } else {
    elBreakLabel.classList.add('active', 'break-mode');
    elWorkLabel.classList.remove('active', 'work-mode');
    elBtnStart.classList.add('break-active');
  }
  updateProgressColor();
}

function updateStartButton() {
  if (status === STATE.RUNNING) {
    elBtnStart.textContent = '⏸ 暂停';
  } else {
    elBtnStart.textContent = '▶ 开始';
  }
}

// ===== 核心逻辑 =====
function tick() {
  if (timeLeft <= 0) {
    completePhase();
    return;
  }

  timeLeft--;
  updateDisplay();
}

function completePhase() {
  clearInterval(timerInterval);
  timerInterval = null;

  // 发送系统通知
  const title = mode === MODE.WORK ? '🍅 工作完成！' : '☕ 休息结束！';
  const body = mode === MODE.WORK ? '该休息一下了~' : '准备开始新的番茄钟！';
  if (window.pomodoroAPI) {
    window.pomodoroAPI.sendNotification(title, body);
  }

  // 切换模式
  mode = mode === MODE.WORK ? MODE.BREAK : MODE.WORK;
  totalTime = DURATION[mode];
  timeLeft = totalTime;
  status = STATE.RUNNING;

  updateModeUI();
  updateDisplay();
  updateStartButton();

  // 自动开始下一阶段
  timerInterval = setInterval(tick, 1000);
}

function startTimer() {
  status = STATE.RUNNING;
  totalTime = DURATION[mode];

  // 如果在 IDLE 状态开始，确保 timeLeft 正确
  if (timeLeft === 0) {
    timeLeft = totalTime;
  }

  updateStartButton();
  timerInterval = setInterval(tick, 1000);
}

function pauseTimer() {
  status = STATE.PAUSED;
  clearInterval(timerInterval);
  timerInterval = null;
  updateStartButton();
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;

  mode = MODE.WORK;
  status = STATE.IDLE;
  timeLeft = DURATION.work;
  totalTime = DURATION.work;

  updateModeUI();
  updateDisplay();
  updateStartButton();
}

// ===== 事件绑定 =====
elBtnStart.addEventListener('click', () => {
  if (status === STATE.RUNNING) {
    pauseTimer();
  } else {
    startTimer();
  }
});

document.getElementById('btnReset').addEventListener('click', () => {
  resetTimer();
});

// 点击模式标签手动切换（仅在非运行状态）
elWorkLabel.addEventListener('click', () => {
  if (status === STATE.RUNNING) return;
  mode = MODE.WORK;
  timeLeft = DURATION.work;
  totalTime = DURATION.work;
  updateModeUI();
  updateDisplay();
});

elBreakLabel.addEventListener('click', () => {
  if (status === STATE.RUNNING) return;
  mode = MODE.BREAK;
  timeLeft = DURATION.break;
  totalTime = DURATION.break;
  updateModeUI();
  updateDisplay();
});

// ===== 初始化 =====
updateDisplay();
updateStartButton();
