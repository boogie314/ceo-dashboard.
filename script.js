/**
 * Personal CEO Dashboard - Core JavaScript (script.js)
 * Clean, lightweight, vanilla JavaScript with persistent localStorage state.
 */

const QUOTES = [
  "Focus on the highest leverage action that moves the needle forward.",
  "Decisions determine direction. Clarity creates velocity.",
  "Discipline is choosing between what you want now and what you want most.",
  "Simplicity is the prerequisite for reliability and execution.",
  "Eliminate noise. Protect your focus. Execute your top three.",
  "What gets measured gets managed. What gets prioritized gets done."
];

const STORAGE_KEY = "ceo_dashboard_data_v1";

let appState = {
  focus: "",
  priorities: [], // max 3: { id: string, text: string, completed: boolean }
  goals: [],      // { id: string, title: string, deadline: string, progress: number }
  finance: {
    received: "",
    spent: ""
  },
  notes: ""
};

// DOM References
const elLiveDate = document.getElementById("live-date");
const elLiveTime = document.getElementById("live-time");
const elQuoteText = document.getElementById("quote-text");
const elBtnNewDay = document.getElementById("btn-new-day");
const elInputFocus = document.getElementById("input-focus");
const elFormAddPriority = document.getElementById("form-add-priority");
const elInputPriorityName = document.getElementById("input-priority-name");
const elPrioritiesList = document.getElementById("priorities-list");
const elPriorityProgressText = document.getElementById("priority-progress-text");
const elPriorityProgressBar = document.getElementById("priority-progress-bar");
const elPriorityLimitNote = document.getElementById("priority-limit-note");
const elFormAddGoal = document.getElementById("form-add-goal");
const elInputGoalTitle = document.getElementById("input-goal-title");
const elInputGoalDeadline = document.getElementById("input-goal-deadline");
const elInputGoalProgress = document.getElementById("input-goal-progress");
const elProgressValLabel = document.getElementById("progress-val-label");
const elGoalsList = document.getElementById("goals-list");
const elGoalsCount = document.getElementById("goals-count");
const elInputReceived = document.getElementById("input-money-received");
const elInputSpent = document.getElementById("input-money-spent");
const elNetBalance = document.getElementById("net-balance");
const elNotesTextarea = document.getElementById("notes-textarea");
const elNotesSaveStatus = document.getElementById("notes-save-status");
const navLinks = document.querySelectorAll(".nav-link");

// Initialization
let isInitialized = false;
function init() {
  if (isInitialized) return;
  isInitialized = true;
  loadData();
  setupLiveClock();
  setupQuote();
  setupEventListeners();
  renderAll();
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      appState = {
        focus: parsed.focus || "",
        priorities: Array.isArray(parsed.priorities) ? parsed.priorities : [],
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        finance: {
          received: parsed.finance?.received ?? "",
          spent: parsed.finance?.spent ?? ""
        },
        notes: parsed.notes || ""
      };
    }
  } catch (error) {
    console.error("Failed to load dashboard data from localStorage:", error);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
  } catch (error) {
    console.error("Failed to save dashboard data to localStorage:", error);
  }
}

function setupLiveClock() {
  function updateClock() {
    const now = new Date();
    const dateOptions = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
    elLiveDate.textContent = now.toLocaleDateString(undefined, dateOptions);
    elLiveTime.textContent = now.toLocaleTimeString(undefined, { 
      hour12: true, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  }
  updateClock();
  setInterval(updateClock, 1000);
}

function setupQuote() {
  const day = new Date().getDate();
  const quoteIndex = day % QUOTES.length;
  elQuoteText.textContent = QUOTES[quoteIndex];
}

function renderAll() {
  renderFocus();
  renderPriorities();
  renderGoals();
  renderFinances();
  renderNotes();
}

function renderFocus() {
  elInputFocus.value = appState.focus || "";
}

function renderPriorities() {
  elPrioritiesList.innerHTML = "";
  const total = appState.priorities.length;
  const completedCount = appState.priorities.filter(p => p.completed).length;
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  elPriorityProgressText.textContent = `${percentage}%`;
  elPriorityProgressBar.style.width = `${percentage}%`;
  if (percentage === 100 && total > 0) {
    elPriorityProgressBar.classList.add("complete");
  } else {
    elPriorityProgressBar.classList.remove("complete");
  }

  if (total >= 3) {
    elPriorityLimitNote.textContent = "Maximum 3 daily priorities reached.";
    elPriorityLimitNote.style.color = "var(--accent-amber)";
    elInputPriorityName.disabled = true;
    elInputPriorityName.placeholder = "Limit reached (3 max). Complete or delete to add.";
  } else {
    elPriorityLimitNote.textContent = `Maximum 3 high-impact priorities (${3 - total} remaining).`;
    elPriorityLimitNote.style.color = "var(--text-dim)";
    elInputPriorityName.disabled = false;
    elInputPriorityName.placeholder = "Add priority (max 3)...";
  }

  if (total === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No priorities set for today. Add up to 3 core tasks above.";
    elPrioritiesList.appendChild(empty);
    return;
  }

  appState.priorities.forEach(priority => {
    const li = document.createElement("li");
    li.className = `priority-item ${priority.completed ? 'completed' : ''}`;
    li.id = `priority-item-${priority.id}`;

    const left = document.createElement("div");
    left.className = "priority-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "custom-checkbox";
    checkbox.id = `check-${priority.id}`;
    checkbox.checked = priority.completed;
    checkbox.setAttribute("aria-label", `Mark ${priority.text} as complete`);
    checkbox.addEventListener("change", () => togglePriority(priority.id));

    const span = document.createElement("span");
    span.className = "priority-text";
    span.textContent = priority.text;

    left.appendChild(checkbox);
    left.appendChild(span);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-icon-delete";
    deleteBtn.id = `btn-delete-priority-${priority.id}`;
    deleteBtn.title = "Delete Priority";
    deleteBtn.innerHTML = `
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 6h18"></path>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
      </svg>
    `;
    deleteBtn.addEventListener("click", () => deletePriority(priority.id));

    li.appendChild(left);
    li.appendChild(deleteBtn);
    elPrioritiesList.appendChild(li);
  });
}

function renderGoals() {
  elGoalsList.innerHTML = "";
  const count = appState.goals.length;
  elGoalsCount.textContent = `${count} ${count === 1 ? 'Goal' : 'Goals'}`;

  if (count === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No strategic goals defined. Add high-level objectives above.";
    elGoalsList.appendChild(empty);
    return;
  }

  appState.goals.forEach(goal => {
    const item = document.createElement("div");
    item.className = "goal-item";
    item.id = `goal-item-${goal.id}`;

    let formattedDeadline = goal.deadline;
    if (goal.deadline) {
      const parts = goal.deadline.split("-");
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        formattedDeadline = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }

    item.innerHTML = `
      <div class="goal-header">
        <div>
          <h3 class="goal-title">${escapeHTML(goal.title)}</h3>
          <span class="goal-deadline-badge">Due: ${formattedDeadline || 'No date'}</span>
        </div>
        <button type="button" class="btn-icon-delete" id="btn-delete-goal-${goal.id}" title="Delete Goal">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 6h18"></path>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
      <div class="progress-bar-container">
        <div class="progress-bar-fill ${goal.progress >= 100 ? 'complete' : ''}" style="width: ${goal.progress}%;"></div>
      </div>
      <div class="goal-controls">
        <div class="goal-progress-slider-wrapper">
          <input 
            type="range" 
            min="0" 
            max="100" 
            value="${goal.progress}" 
            class="range-slider"
            id="slider-goal-${goal.id}"
            aria-label="Update progress for ${escapeHTML(goal.title)}"
          />
        </div>
        <span class="goal-pct-display" id="pct-display-${goal.id}">${goal.progress}%</span>
      </div>
    `;

    item.querySelector(`#btn-delete-goal-${goal.id}`).addEventListener("click", () => deleteGoal(goal.id));
    item.querySelector(`#slider-goal-${goal.id}`).addEventListener("input", (e) => {
      updateGoalProgress(goal.id, parseInt(e.target.value, 10));
    });

    elGoalsList.appendChild(item);
  });
}

function renderFinances() {
  elInputReceived.value = appState.finance.received ?? "";
  elInputSpent.value = appState.finance.spent ?? "";
  calculateBalance();
}

function calculateBalance() {
  const received = parseFloat(appState.finance.received) || 0;
  const spent = parseFloat(appState.finance.spent) || 0;
  const balance = received - spent;

  const formatted = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(balance);

  elNetBalance.textContent = formatted;
  if (balance < 0) {
    elNetBalance.classList.add("negative");
  } else {
    elNetBalance.classList.remove("negative");
  }
}

function renderNotes() {
  elNotesTextarea.value = appState.notes || "";
}

function handleFocusInput(e) {
  appState.focus = e.target.value;
  saveData();
}

function handleAddPriority(e) {
  e.preventDefault();
  const text = elInputPriorityName.value.trim();
  if (!text) return;

  if (appState.priorities.length >= 3) {
    alert("You have already reached the limit of 3 top priorities for today.");
    return;
  }

  const newPriority = {
    id: "p_" + Date.now(),
    text: text,
    completed: false
  };

  appState.priorities.push(newPriority);
  saveData();
  elInputPriorityName.value = "";
  renderPriorities();
}

function togglePriority(id) {
  const item = appState.priorities.find(p => p.id === id);
  if (item) {
    item.completed = !item.completed;
    saveData();
    renderPriorities();
  }
}

function deletePriority(id) {
  appState.priorities = appState.priorities.filter(p => p.id !== id);
  saveData();
  renderPriorities();
}

function handleAddGoal(e) {
  e.preventDefault();
  const title = elInputGoalTitle.value.trim();
  const deadline = elInputGoalDeadline.value;
  const progress = parseInt(elInputGoalProgress.value, 10) || 0;
  if (!title) return;

  appState.goals.push({
    id: "g_" + Date.now(),
    title: title,
    deadline: deadline,
    progress: progress
  });
  saveData();

  elInputGoalTitle.value = "";
  elInputGoalDeadline.value = "";
  elInputGoalProgress.value = 0;
  elProgressValLabel.textContent = "0%";
  renderGoals();
}

function updateGoalProgress(id, progress) {
  const goal = appState.goals.find(g => g.id === id);
  if (goal) {
    goal.progress = progress;
    saveData();
    
    const pctSpan = document.getElementById(`pct-display-${id}`);
    if (pctSpan) pctSpan.textContent = `${progress}%`;
    
    const goalItem = document.getElementById(`goal-item-${id}`);
    if (goalItem) {
      const fill = goalItem.querySelector(".progress-bar-fill");
      if (fill) {
        fill.style.width = `${progress}%`;
        if (progress >= 100) {
          fill.classList.add("complete");
        } else {
          fill.classList.remove("complete");
        }
      }
    }
  }
}

function deleteGoal(id) {
  appState.goals = appState.goals.filter(g => g.id !== id);
  saveData();
  renderGoals();
}

function handleFinanceChange() {
  appState.finance.received = elInputReceived.value;
  appState.finance.spent = elInputSpent.value;
  saveData();
  calculateBalance();
}

let noteSaveTimeout = null;
function handleNotesInput(e) {
  appState.notes = e.target.value;
  elNotesSaveStatus.textContent = "Saving...";
  elNotesSaveStatus.className = "save-status typing";

  clearTimeout(noteSaveTimeout);
  noteSaveTimeout = setTimeout(() => {
    saveData();
    elNotesSaveStatus.textContent = "Saved";
    elNotesSaveStatus.className = "save-status";
  }, 350);
}

function handleNewDay() {
  const confirmed = window.confirm(
    "Start a fresh day?\n\nThis will clear today's Focus and 3 Priorities.\nYour Goals, Financial numbers, and Quick Notes will remain safely intact."
  );

  if (confirmed) {
    appState.focus = "";
    appState.priorities = [];
    saveData();
    renderFocus();
    renderPriorities();
  }
}

function setupNavigation() {
  navLinks.forEach(link => {
    link.addEventListener("click", () => {
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");
    });
  });
}

function escapeHTML(str) {
  if (!str) return "";
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function setupEventListeners() {
  elInputFocus.addEventListener("input", handleFocusInput);
  elFormAddPriority.addEventListener("submit", handleAddPriority);
  elFormAddGoal.addEventListener("submit", handleAddGoal);
  elInputGoalProgress.addEventListener("input", (e) => {
    elProgressValLabel.textContent = `${e.target.value}%`;
  });
  elInputReceived.addEventListener("input", handleFinanceChange);
  elInputSpent.addEventListener("input", handleFinanceChange);
  elNotesTextarea.addEventListener("input", handleNotesInput);
  elBtnNewDay.addEventListener("click", handleNewDay);
  setupNavigation();
}

document.addEventListener("DOMContentLoaded", init);
if (document.readyState === "complete" || document.readyState === "interactive") {
  init();
}