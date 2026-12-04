
/* ========================================
   1. ELEMENTS
======================================== */

const addSessionBtn = document.getElementById("addSessionBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const sessionModal = document.getElementById("sessionModal");
const sessionForm = document.getElementById("sessionForm");
const activityList = document.getElementById("activityList");

const statsGrid = document.querySelector(".stats-grid");
const activitySection = document.querySelector(".activity-section");
const profileSection = document.getElementById("profileSection");
const analyticsSection = document.getElementById("analyticsSection");

const profileForm = document.getElementById("profileForm");
const profileNameInput = document.getElementById("profileNameInput");
const profileNameDisplay = document.getElementById("profileNameDisplay");
const weeklyGoalInput = document.getElementById("weeklyGoalInput");

const welcomeMessage = document.querySelector(".top-header .subtitle");
const avatarEls = document.querySelectorAll(".avatar");

const statValues = document.querySelectorAll(".stat-value");

const workoutsStatEl = statValues[0];
const streakStatEl = statValues[1];
const minutesStatEl = statValues[2];
const goalStatEl = statValues[3];

const navItems = document.querySelectorAll(".nav-item");


/* ========================================
   2. STORAGE SETTINGS
======================================== */

const STORAGE_KEY = "fitness_routine_sessions_v1";
const PROFILE_KEY = "fitness_routine_profile_v1";

const defaultProfile = {
  name: "User",
  weeklyGoal: 5
};


/* ========================================
   3. CATEGORY ICONS
======================================== */

const categoryIcons = {
  Strength: "💪",
  Cardio: "🏃",
  Mobility: "🧘"
};


/* ========================================
   4. STORAGE FUNCTIONS
======================================== */

function getStoredData(key) {
  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : null;
  } catch (error) {
    console.error("Could not read saved data:", error);
    return null;
  }
}


function saveData(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Could not save data:", error);
    alert("Unable to save data. Please check your device storage.");
    return false;
  }
}


function isValidDate(dateString) {
  if (typeof dateString !== "string") return false;

  const match = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}


function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


/* ========================================
   5. LOAD AND SAVE SESSIONS
======================================== */

function loadSessions() {
  const savedSessions = getStoredData(STORAGE_KEY);

  if (!Array.isArray(savedSessions)) {
    return [];
  }

  return savedSessions
    .filter((session) => {
      return (
        session &&
typeof session === "object" &&
!Array.isArray(session) &&
typeof session.name === "string" && 
        session.name.trim() &&
        Number.isFinite(Number(session.minutes)) &&
        Number(session.minutes) > 0
      );
    })
    .map((session, index) => ({
      id: session.id ?? Date.now() + index,
      name: session.name.trim(),
      category: ["Strength", "Cardio", "Mobility"].includes(session.category)
        ? session.category
        : "Strength",
      minutes: Number(session.minutes),
      time: typeof session.time === "string" ? session.time : "",
      date: isValidDate(session.date) ? session.date : null
    }));
}


function saveSessions() {
  return saveData(STORAGE_KEY, sessions);
}


let sessions = loadSessions();


/* ========================================
   6. PROFILE SETTINGS
======================================== */

function loadProfile() {
  const savedProfile = getStoredData(PROFILE_KEY);

  if (!savedProfile || typeof savedProfile !== "object" || Array.isArray(savedProfile)) {
    return { ...defaultProfile };
  }

  const name =
    typeof savedProfile.name === "string" && savedProfile.name.trim()
      ? savedProfile.name.trim().slice(0, 30)
      : defaultProfile.name;

  const weeklyGoal = Number(savedProfile.weeklyGoal);

  return {
    name,
    weeklyGoal:
      Number.isInteger(weeklyGoal) && weeklyGoal >= 1 && weeklyGoal <= 21
        ? weeklyGoal
        : defaultProfile.weeklyGoal
  };
}


let profile = loadProfile();


function applyProfileUI() {
  const name = profile.name || "User";
  const initial = name.charAt(0).toUpperCase();

  welcomeMessage.textContent = `Welcome back, ${name}!`;

  profileNameDisplay.textContent = name;
  profileNameInput.value = name;
  weeklyGoalInput.value = profile.weeklyGoal;

  avatarEls.forEach((avatar) => {
    avatar.textContent = initial;
  });
}


/* ========================================
   7. DATE AND PROGRESS CALCULATIONS
======================================== */

function getWeekStart() {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const daysSinceMonday = (dayOfWeek + 6) % 7;

  today.setDate(today.getDate() - daysSinceMonday);

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}


function getWeeklySessions() {
  const weekStart = getWeekStart();
  const today = getTodayDate();

  return sessions.filter((session) => {
    return (
      session.date &&
      session.date >= weekStart &&
      session.date <= today
    );
  });
}


function calculateStreak() {
  const activeDates = new Set(
    sessions
      .filter((session) => session.date)
      .map((session) => session.date)
  );

  let currentDate = new Date();
  const today = getTodayDate();

  if (!activeDates.has(today)) {
    currentDate.setDate(currentDate.getDate() - 1);
  }

  let streak = 0;

  while (true) {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const day = String(currentDate.getDate()).padStart(2, "0");

    const dateString = `${year}-${month}-${day}`;

    if (!activeDates.has(dateString)) break;

    streak++;
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
}


/* ========================================
   8. UPDATE DASHBOARD STATISTICS
======================================== */

function updateStats() {
  const weeklySessions = getWeeklySessions();

  const totalMinutes = sessions.reduce((total, session) => {
    return total + session.minutes;
  }, 0);

  const actualStreak = calculateStreak();

  const weeklyGoal = profile.weeklyGoal;

  const goalProgress = Math.min(
    Math.round((weeklySessions.length / weeklyGoal) * 100),
    100
  );

  workoutsStatEl.textContent = weeklySessions.length;
  streakStatEl.textContent = `${actualStreak} Days`;
  minutesStatEl.textContent = totalMinutes;
  goalStatEl.textContent = `${goalProgress}%`;
}


/* ========================================
   9. ANALYTICS
======================================== */

// Get all seven days of the current week.
function getWeeklyBreakdown() {
  const weekStart = new Date(`${getWeekStart()}T12:00:00`);

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return days.map((day, index) => {
    const currentDate = new Date(weekStart);

    currentDate.setDate(weekStart.getDate() + index);

    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, "0");
    const date = String(currentDate.getDate()).padStart(2, "0");

    const dateString = `${year}-${month}-${date}`;

    const daySessions = sessions.filter((session) => {
      return session.date === dateString;
    });

    return {
      day,
      date: dateString,
      count: daySessions.length,
      minutes: daySessions.reduce((total, session) => {
        return total + session.minutes;
      }, 0),
      isToday: dateString === getTodayDate()
    };
  });
}


// Display the weekly activity chart.
function renderWeeklyChart(days) {
  const chart = document.getElementById("analyticsChart");

  if (!chart) return;

  chart.innerHTML = "";

  const maximum = Math.max(
    ...days.map((day) => day.count),
    1
  );

  days.forEach((day) => {
    const column = document.createElement("div");
    column.className = "chart-column";

    if (day.isToday) {
      column.classList.add("today");
    }

    const count = document.createElement("span");
    count.className = "chart-count";
    count.textContent = day.count;

    const barArea = document.createElement("div");
    barArea.className = "chart-bar-area";

    const bar = document.createElement("div");
    bar.className = "chart-bar";

    const height = day.count === 0
      ? 4
      : Math.max((day.count / maximum) * 100, 12);

    bar.style.height = `${height}%`;

    const label = document.createElement("span");
    label.className = "chart-day";
    label.textContent = day.day;

    barArea.appendChild(bar);

    column.append(count, barArea, label);
    chart.appendChild(column);
  });
}


// Display weekly summary and goal progress.
function renderAnalytics() {
  const analyticsSessions = document.getElementById("analyticsSessions");
  const analyticsMinutes = document.getElementById("analyticsMinutes");
  const analyticsGoal = document.getElementById("analyticsGoal");
  const analyticsProgressBar = document.getElementById("analyticsProgressBar");
  const analyticsProgressTrack = document.getElementById("analyticsProgressTrack");
  const analyticsGoalText = document.getElementById("analyticsGoalText");
  const analyticsWeekLabel = document.getElementById("analyticsWeekLabel");

  // Analytics HTML will be added in the next step.
  if (!analyticsSection) return;

  const weeklySessions = getWeeklySessions();
  const days = getWeeklyBreakdown();

  const totalMinutes = weeklySessions.reduce((total, session) => {
    return total + session.minutes;
  }, 0);

  const progress = Math.min(
    Math.round((weeklySessions.length / profile.weeklyGoal) * 100),
    100
  );

  renderWeeklyChart(days);

  if (analyticsSessions) {
    analyticsSessions.textContent = weeklySessions.length;
  }

  if (analyticsMinutes) {
    analyticsMinutes.textContent = totalMinutes;
  }

  if (analyticsGoal) {
    analyticsGoal.textContent = `${progress}%`;
  }

  if (analyticsProgressBar) {
    analyticsProgressBar.style.width = `${progress}%`;
  }
if (analyticsProgressTrack) {
  analyticsProgressTrack.setAttribute("aria-valuenow", progress);
}
  if (analyticsGoalText) {
    analyticsGoalText.textContent =
      `${weeklySessions.length} of ${profile.weeklyGoal} sessions completed`;
  }

  if (analyticsWeekLabel) {
    const firstDay = new Date(`${getWeekStart()}T12:00:00`);
    const lastDay = new Date(firstDay);

    lastDay.setDate(firstDay.getDate() + 6);

    const formatDate = (date) => {
      return date.toLocaleDateString("en", {
        day: "numeric",
        month: "short"
      });
    };

    analyticsWeekLabel.textContent =
      `${formatDate(firstDay)} – ${formatDate(lastDay)}`;
  }
}


/* ========================================
   10. RENDER ACTIVITY LIST
======================================== */

function renderSessions() {
  activityList.innerHTML = "";

  if (sessions.length === 0) {
    const emptyMessage = document.createElement("p");

    emptyMessage.className = "empty-state";
    emptyMessage.textContent =
      'No sessions logged yet. Tap "+ Log Session" to add one.';

    activityList.appendChild(emptyMessage);

    updateStats();
    renderAnalytics();
    return;
  }

  sessions.forEach((session) => {
    const item = document.createElement("article");
    item.className = "activity-item";

    const activityLeft = document.createElement("div");
    activityLeft.className = "activity-left";

    const activityIcon = document.createElement("div");
    activityIcon.className = "activity-icon";
    activityIcon.textContent = categoryIcons[session.category] || "⚡";

    const activityDetails = document.createElement("div");

    const activityName = document.createElement("h3");
    activityName.textContent = session.name;

    const activityInfo = document.createElement("p");

    const dateInfo = session.date
      ? ` • ${session.date}`
      : "";

    activityInfo.textContent =
      `${session.minutes} mins • ${session.category}${dateInfo}`;

    activityDetails.append(activityName, activityInfo);
    activityLeft.append(activityIcon, activityDetails);

    const activityRight = document.createElement("div");
    activityRight.className = "activity-right";

    const activityTime = document.createElement("span");
    activityTime.className = "activity-time";
    activityTime.textContent = session.time || "";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.id = String(session.id);
    deleteButton.setAttribute("aria-label", `Delete ${session.name}`);

    activityRight.append(activityTime, deleteButton);

    item.append(activityLeft, activityRight);

    activityList.appendChild(item);
  });

  updateStats();
  renderAnalytics();
}


/* ========================================
   11. DELETE SESSIONS
======================================== */

function deleteSession(id) {
  const updatedSessions = sessions.filter((session) => {
    return String(session.id) !== String(id);
  });

  const previousSessions = sessions;
  sessions = updatedSessions;

  if (!saveSessions()) {
    sessions = previousSessions;
    return;
  }

  renderSessions();
}


activityList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest(".delete-btn");

  if (!deleteButton) return;

  const sessionId = deleteButton.dataset.id;

  deleteSession(sessionId);
});


/* ========================================
   12. MODAL CONTROLS
======================================== */

function openSessionModal() {
  sessionModal.classList.remove("hidden");

  document.getElementById("activityName").focus();
}


function closeSessionModal() {
  sessionModal.classList.add("hidden");
  navItems[0].click();
}


addSessionBtn.addEventListener("click", openSessionModal);

closeModalBtn.addEventListener("click", closeSessionModal);


sessionModal.addEventListener("click", (event) => {
  if (event.target === sessionModal) {
    closeSessionModal();
  }
});


document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !sessionModal.classList.contains("hidden")) {
    closeSessionModal();
  }
});


/* ========================================
   13. ADD NEW SESSION
======================================== */

sessionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("activityName").value.trim();

  const category = document.getElementById("activityCategory").value;

  const minutes = Number(
    document.getElementById("activityMinutes").value
  );

  if (!name || !Number.isFinite(minutes) || minutes < 1 || minutes > 300) {
    alert("Please enter a valid activity name and duration.");
    return;
  }

  const timeNow = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });

  const newSession = {
    id: Date.now(),
    name,
    category,
    minutes,
    time: timeNow,
    date: getTodayDate()
  };

  sessions.unshift(newSession);

  if (!saveSessions()) {
    sessions.shift();
    return;
  }

    renderSessions();

  sessionForm.reset();
  closeSessionModal();

  // Return to Dashboard after saving.
  navItems[0].click();
});


/* ========================================
   14. UPDATE PROFILE
======================================== */

profileForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const updatedName = profileNameInput.value.trim();
  const updatedGoal = Number(weeklyGoalInput.value);

  if (!updatedName || updatedName.length > 30) {
    alert("Please enter a valid display name.");
    return;
  }

  if (!Number.isInteger(updatedGoal) || updatedGoal < 1 || updatedGoal > 21) {
    alert("Weekly goal must be between 1 and 21 sessions.");
    return;
  }

  const previousProfile = profile;

  profile = {
    name: updatedName,
    weeklyGoal: updatedGoal
  };

  if (!saveData(PROFILE_KEY, profile)) {
    profile = previousProfile;
    return;
  }

  applyProfileUI();
  updateStats();
  renderAnalytics();
});


/* ========================================
   15. NAVIGATION
======================================== */

navItems.forEach((tab, index) => {
  tab.addEventListener("click", (event) => {
    event.preventDefault();

    navItems.forEach((item) => {
      item.classList.remove("active");
    });

    tab.classList.add("active");

    if (index === 0) {
      // Dashboard
      statsGrid.classList.remove("hidden");
      activitySection.classList.remove("hidden");
      profileSection.classList.add("hidden");

      if (analyticsSection) {
        analyticsSection.classList.add("hidden");
      }

    } else if (index === 1) {
      // Log
      openSessionModal();

    } else if (index === 2) {
      // Analytics
      statsGrid.classList.add("hidden");
      activitySection.classList.add("hidden");
      profileSection.classList.add("hidden");

      if (analyticsSection) {
        analyticsSection.classList.remove("hidden");
        renderAnalytics();
      }

    } else if (index === 3) {
      // Profile
      statsGrid.classList.add("hidden");
      activitySection.classList.add("hidden");
      profileSection.classList.remove("hidden");

      if (analyticsSection) {
        analyticsSection.classList.add("hidden");
      }
    }
  });
});


/* ========================================
   16. INITIAL PAGE SETUP
======================================== */

applyProfileUI();
renderSessions();
