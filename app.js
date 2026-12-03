// Select DOM elements
const addSessionBtn = document.getElementById("addSessionBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const sessionModal = document.getElementById("sessionModal");
const sessionForm = document.getElementById("sessionForm");
const activityList = document.getElementById("activityList");

// Stat card value elements (in order: Workouts, Streak, Minutes, Goal)
const statValues = document.querySelectorAll(".stat-value");
const workoutsStatEl = statValues[0];
const streakStatEl = statValues[1];
const minutesStatEl = statValues[2];
const goalStatEl = statValues[3];

const STORAGE_KEY = "fitness_routine_sessions_v1";

// Default starter sessions if nothing is saved yet
const defaultSessions = [
  {
    id: 1,
    name: "Running",
    category: "Cardio",
    minutes: 35,
    time: "07:30 AM"
  },
  {
    id: 2,
    name: "Upper Body",
    category: "Strength",
    minutes: 45,
    time: "06:15 PM"
  }
];

const categoryIcons = {
  Strength: "💪",
  Cardio: "🏃",
  Mobility: "🧘"
};

let sessions = loadSessions();

// Load saved sessions from localStorage
function loadSessions() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return [...defaultSessions];

  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...defaultSessions];
  } catch {
    return [...defaultSessions];
  }
}

// Save sessions array to localStorage
function saveSessions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

// Recalculate and display key stats
function updateStats() {
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce(
    (sum, item) => sum + Number(item.minutes || 0),
    0
  );

  workoutsStatEl.textContent = totalSessions + 2;
  minutesStatEl.textContent = totalMinutes + 175;
  streakStatEl.textContent = "12 Days";
  goalStatEl.textContent = "75%";
}

// Delete a session by ID
function deleteSession(id) {
  sessions = sessions.filter((session) => session.id !== id);
  saveSessions();
  renderSessions();
}

// Render all activity items into the DOM
function renderSessions() {
  activityList.innerHTML = "";

  if (sessions.length === 0) {
    activityList.innerHTML = `
      <p style="color: #9ca3af; font-size: 0.9rem;">
        No sessions logged yet. Tap "+ Log Session" to add one.
      </p>
    `;
    updateStats();
    return;
  }

  sessions.forEach((session) => {
    const item = document.createElement("article");
    item.className = "activity-item";
    item.innerHTML = `
      <div class="activity-left">
        <div class="activity-icon">${categoryIcons[session.category] || "⚡"}</div>
        <div>
          <h3>${escapeHTML(session.name)}</h3>
          <p>${session.minutes} mins • ${escapeHTML(session.category)}</p>
        </div>
      </div>
      <div class="activity-right">
        <span class="activity-time">${escapeHTML(session.time)}</span>
        <button type="button" class="delete-btn" data-id="${session.id}">Delete</button>
      </div>
    `;
    activityList.appendChild(item);
  });

  updateStats();
}

// Event delegation for delete buttons inside activityList
activityList.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".delete-btn");
  if (!deleteBtn) return;

  const id = Number(deleteBtn.dataset.id);
  deleteSession(id);
});

// Basic helper to prevent broken HTML if special characters are typed
function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Open & close modal
addSessionBtn.addEventListener("click", () => {
  sessionModal.classList.remove("hidden");
});

closeModalBtn.addEventListener("click", () => {
  sessionModal.classList.add("hidden");
});

sessionModal.addEventListener("click", (e) => {
  if (e.target === sessionModal) {
    sessionModal.classList.add("hidden");
  }
});

// Handle form submission
sessionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("activityName").value.trim();
  const category = document.getElementById("activityCategory").value;
  const minutes = Number(document.getElementById("activityMinutes").value);

  if (!name || !minutes || minutes < 1) return;

  const timeNow = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  const newSession = {
    id: Date.now(),
    name,
    category,
    minutes,
    time: timeNow
  };

  sessions.unshift(newSession);
  saveSessions();
  renderSessions();

  sessionForm.reset();
  sessionModal.classList.add("hidden");
});

// Initial render on page load
renderSessions();
// Bottom Navigation Tab Switching
const navItems = document.querySelectorAll(".nav-item");

const statsGrid = document.querySelector(".stats-grid");
const activitySection = document.querySelector(".activity-section");

navItems.forEach((tab, index) => {
  tab.addEventListener("click", (e) => {
    e.preventDefault();

    navItems.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");

    if (index === 0) {
      // Dashboard: stats + activity list
      statsGrid.classList.remove("hidden");
      activitySection.classList.remove("hidden");
      profileSection.classList.add("hidden");
    } else if (index === 1) {
      // Log: open modal
      sessionModal.classList.remove("hidden");
    } else if (index === 2) {
      // Analytics: stats only
      statsGrid.classList.remove("hidden");
      activitySection.classList.add("hidden");
      profileSection.classList.add("hidden");
    } else if (index === 3) {
      // Profile: show profile card
      statsGrid.classList.add("hidden");
      activitySection.classList.add("hidden");
      profileSection.classList.remove("hidden");
    }
  });
});

// Profile elements & storage
const profileSection = document.getElementById("profileSection");
const profileForm = document.getElementById("profileForm");
const profileNameInput = document.getElementById("profileNameInput");
const profileNameDisplay = document.getElementById("profileNameDisplay");
const weeklyGoalInput = document.getElementById("weeklyGoalInput");
const subtitleEl = document.querySelector(".subtitle");
const avatarEls = document.querySelectorAll(".avatar");

const PROFILE_KEY = "fitness_routine_profile_v1";

let profile = JSON.parse(localStorage.getItem(PROFILE_KEY)) || {
  name: "Alex",
  weeklyGoal: 5
};

function applyProfileUI() {
  const initial = (profile.name.trim()[0] || "A").toUpperCase();
  subtitleEl.textContent = `Welcome back, ${profile.name}!`;
  profileNameDisplay.textContent = profile.name;
  profileNameInput.value = profile.name;
  weeklyGoalInput.value = profile.weeklyGoal;

  avatarEls.forEach((av) => {
    av.textContent = initial;
  });
}

profileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const updatedName = profileNameInput.value.trim() || "Alex";
  const updatedGoal = Number(weeklyGoalInput.value) || 5;

  profile = { name: updatedName, weeklyGoal: updatedGoal };
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  applyProfileUI();
});

applyProfileUI();
