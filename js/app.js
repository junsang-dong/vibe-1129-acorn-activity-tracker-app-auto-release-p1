// Main App Module - 앱 초기화 및 통합

import { getHabits, getLogs, getSettings, updateSetting, toggleLog, getHabitLogs } from './storage.js';
import { 
  createHabit, 
  updateHabit, 
  deleteHabit, 
  toggleArchiveHabit,
  getActiveHabits,
  getArchivedHabits,
  AVAILABLE_ICONS,
  AVAILABLE_COLORS,
  addReminder,
  removeReminder
} from './habits.js';
import { 
  calculateHabitStats, 
  getToday, 
  generateGridData, 
  generateCalendarData,
  getCompletionsLast30Days
} from './stats.js';
import { 
  requestNotificationPermission,
  scheduleHabitReminders,
  rescheduleAllReminders,
  cancelHabitReminders,
  showCompletionNotification,
  showStreakMilestone
} from './notifications.js';
import { exportToJSON, openImportDialog } from './export-import.js';
import { renderHabitGrid, renderCalendar, CalendarController, getCurrentMonth } from './calendar.js';

// ========== Global State ==========
let currentHabit = null;
let calendarController = null;

// ========== DOM Elements ==========
const elements = {
  // Summary
  todayCompleted: document.getElementById('today-completed'),
  totalHabits: document.getElementById('total-habits'),
  bestStreak: document.getElementById('best-streak'),
  
  // Containers
  emptyState: document.getElementById('empty-state'),
  habitsContainer: document.getElementById('habits-container'),
  
  // Buttons
  fabAddHabit: document.getElementById('fab-add-habit'),
  addHabitEmpty: document.getElementById('add-habit-empty'),
  themeToggle: document.getElementById('theme-toggle'),
  menuToggle: document.getElementById('menu-toggle'),
  
  // Side Menu
  sideMenu: document.getElementById('side-menu'),
  menuOverlay: document.getElementById('menu-overlay'),
  menuClose: document.getElementById('menu-close'),
  menuArchived: document.getElementById('menu-archived'),
  menuExport: document.getElementById('menu-export'),
  menuImport: document.getElementById('menu-import'),
  menuSettings: document.getElementById('menu-settings'),
  
  // Habit Modal
  habitModal: document.getElementById('habit-modal'),
  habitModalTitle: document.getElementById('habit-modal-title'),
  habitModalClose: document.getElementById('habit-modal-close'),
  habitModalCancel: document.getElementById('habit-modal-cancel'),
  habitModalSave: document.getElementById('habit-modal-save'),
  habitForm: document.getElementById('habit-form'),
  habitName: document.getElementById('habit-name'),
  habitDescription: document.getElementById('habit-description'),
  iconPicker: document.getElementById('icon-picker'),
  colorPicker: document.getElementById('color-picker'),
  habitFrequencyType: document.getElementById('habit-frequency-type'),
  habitFrequencyCount: document.getElementById('habit-frequency-count'),
  remindersContainer: document.getElementById('reminders-container'),
  addReminderBtn: document.getElementById('add-reminder'),
  
  // Habit Detail Modal
  habitDetailModal: document.getElementById('habit-detail-modal'),
  habitDetailClose: document.getElementById('habit-detail-close'),
  detailIcon: document.getElementById('detail-icon'),
  detailName: document.getElementById('detail-name'),
  detailDescription: document.getElementById('detail-description'),
  habitGrid: document.getElementById('habit-grid'),
  currentStreak: document.getElementById('current-streak'),
  weekRate: document.getElementById('week-rate'),
  calendar: document.getElementById('calendar'),
  calendarMonth: document.getElementById('calendar-month'),
  calendarPrev: document.getElementById('calendar-prev'),
  calendarNext: document.getElementById('calendar-next'),
  statTotal: document.getElementById('stat-total'),
  statCurrentStreak: document.getElementById('stat-current-streak'),
  statBestStreak: document.getElementById('stat-best-streak'),
  statCompletionRate: document.getElementById('stat-completion-rate'),
  badges: document.getElementById('badges'),
  habitDelete: document.getElementById('habit-delete'),
  habitArchive: document.getElementById('habit-archive'),
  habitEdit: document.getElementById('habit-edit'),
  
  // Toast
  toastContainer: document.getElementById('toast-container')
};

// ========== Initialization ==========
function init() {
  console.log('App initializing...');
  
  // DOM 요소 확인
  if (!elements.habitsContainer) {
    console.error('Habits container not found!');
    return;
  }
  
  console.log('DOM elements loaded successfully');
  
  loadTheme();
  initEventListeners();
  renderApp();
  initNotifications();
  registerServiceWorker();
  
  console.log('App initialized successfully');
}

function initEventListeners() {
  // FAB & Add Habit
  elements.fabAddHabit?.addEventListener('click', () => openHabitModal());
  elements.addHabitEmpty?.addEventListener('click', () => openHabitModal());
  
  // Theme Toggle
  elements.themeToggle?.addEventListener('click', toggleTheme);
  
  // Menu
  elements.menuToggle?.addEventListener('click', openMenu);
  elements.menuClose?.addEventListener('click', closeMenu);
  elements.menuOverlay?.addEventListener('click', closeMenu);
  elements.menuExport?.addEventListener('click', handleExport);
  elements.menuImport?.addEventListener('click', handleImport);
  elements.menuArchived?.addEventListener('click', showArchivedHabits);
  
  // Habit Modal
  elements.habitModalClose?.addEventListener('click', closeHabitModal);
  elements.habitModalCancel?.addEventListener('click', closeHabitModal);
  elements.habitForm?.addEventListener('submit', handleHabitSubmit);
  elements.addReminderBtn?.addEventListener('click', addReminderField);
  
  // Habit Detail Modal
  elements.habitDetailClose?.addEventListener('click', closeHabitDetailModal);
  elements.habitDelete?.addEventListener('click', handleDeleteHabit);
  elements.habitArchive?.addEventListener('click', handleArchiveHabit);
  elements.habitEdit?.addEventListener('click', handleEditHabit);
  
  // Tabs
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', handleTabClick);
  });
  
  // Frequency Type Change
  elements.habitFrequencyType?.addEventListener('change', handleFrequencyTypeChange);
}

// ========== Rendering ==========
function renderApp() {
  console.log('Rendering app...');
  
  try {
    const habits = getActiveHabits();
    const logs = getLogs();
    
    console.log('Habits:', habits);
    console.log('Logs:', logs);
    
    updateSummary(habits, logs);
    renderHabits(habits, logs);
    
    console.log('App rendered successfully');
  } catch (error) {
    console.error('Error rendering app:', error);
  }
}

function updateSummary(habits, logs) {
  const today = getToday();
  let todayCount = 0;
  let bestStreak = 0;
  
  habits.forEach(habit => {
    const habitLogs = logs[habit.id] || [];
    
    if (habitLogs.includes(today)) {
      todayCount++;
    }
    
    const stats = calculateHabitStats(habitLogs, habit.frequency);
    if (stats.bestStreak > bestStreak) {
      bestStreak = stats.bestStreak;
    }
  });
  
  if (elements.todayCompleted) {
    elements.todayCompleted.textContent = todayCount;
  }
  
  if (elements.totalHabits) {
    elements.totalHabits.textContent = habits.length;
  }
  
  if (elements.bestStreak) {
    elements.bestStreak.textContent = bestStreak;
  }
}

function renderHabits(habits, logs) {
  console.log('Rendering habits:', habits.length);
  
  if (!elements.habitsContainer) {
    console.error('Habits container not found!');
    return;
  }
  
  if (habits.length === 0) {
    console.log('No habits found, showing empty state');
    if (elements.emptyState) {
      elements.emptyState.style.setProperty('display', 'block');
    }
    elements.habitsContainer.innerHTML = '';
    return;
  }
  
  console.log('Rendering habit cards');
  if (elements.emptyState) {
    elements.emptyState.style.setProperty('display', 'none');
  }
  elements.habitsContainer.innerHTML = '';
  
  habits.forEach(habit => {
    const habitCard = createHabitCard(habit, logs[habit.id] || []);
    elements.habitsContainer.appendChild(habitCard);
  });
}

function createHabitCard(habit, logs) {
  const today = getToday();
  const isCompleted = logs.includes(today);
  const stats = calculateHabitStats(logs, habit.frequency);
  
  const card = document.createElement('div');
  card.className = 'habit-card';
  
  card.innerHTML = `
    <div class="habit-card-header">
      <div class="habit-icon" style="background-color: ${habit.color}">
        <svg width="24" height="24">
          <use href="assets/icons.svg#${habit.icon}"></use>
        </svg>
      </div>
      <div class="habit-info">
        <div class="habit-name">${escapeHtml(habit.name)}</div>
        ${habit.description ? `<div class="habit-description">${escapeHtml(habit.description)}</div>` : ''}
      </div>
      <div class="habit-check ${isCompleted ? 'completed' : ''}" data-habit-id="${habit.id}">
        ${isCompleted ? '<svg width="20" height="20"><use href="assets/icons.svg#check"></use></svg>' : ''}
      </div>
    </div>
    <div class="habit-stats">
      <div class="habit-streak">
        <svg width="16" height="16"><use href="assets/icons.svg#fire"></use></svg>
        <span>${stats.currentStreak}일</span>
      </div>
      <div class="habit-frequency">${getFrequencyText(habit.frequency)}</div>
    </div>
  `;
  
  // 클릭 이벤트
  card.addEventListener('click', (e) => {
    if (!e.target.closest('.habit-check')) {
      openHabitDetailModal(habit.id);
    }
  });
  
  // 체크박스 클릭
  const checkbox = card.querySelector('.habit-check');
  checkbox.addEventListener('click', (e) => {
    e.stopPropagation();
    handleToggleCompletion(habit.id);
  });
  
  return card;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function rgbToHex(rgb) {
  // rgb(99, 102, 241) -> #6366f1
  if (rgb.startsWith('#')) return rgb;
  
  const matches = rgb.match(/\d+/g);
  if (!matches || matches.length < 3) return '#6366f1';
  
  const [r, g, b] = matches.map(Number);
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');
}

function getFrequencyText(frequency) {
  if (!frequency) return '매일';
  
  if (frequency.type === 'daily') {
    return '매일';
  } else {
    return `주 ${frequency.count}회`;
  }
}

// ========== Habit Modal ==========
function openHabitModal(habitId = null) {
  currentHabit = habitId;
  
  if (habitId) {
    const habit = getHabits().find(h => h.id === habitId);
    if (!habit) return;
    
    elements.habitModalTitle.textContent = '습관 편집';
    elements.habitName.value = habit.name;
    elements.habitDescription.value = habit.description || '';
    elements.habitFrequencyType.value = habit.frequency?.type || 'daily';
    elements.habitFrequencyCount.value = habit.frequency?.count || 7;
    
    handleFrequencyTypeChange();
    
    renderIconPicker(habit.icon);
    renderColorPicker(habit.color);
    renderReminders(habit.reminders || []);
  } else {
    elements.habitModalTitle.textContent = '습관 추가';
    elements.habitForm.reset();
    elements.habitFrequencyCount.value = 7;
    
    handleFrequencyTypeChange();
    
    renderIconPicker();
    renderColorPicker();
    renderReminders([]);
  }
  
  elements.habitModal.classList.add('open');
}

function closeHabitModal() {
  elements.habitModal.classList.remove('open');
  currentHabit = null;
}

function renderIconPicker(selectedIcon = 'acorn') {
  elements.iconPicker.innerHTML = '';
  
  AVAILABLE_ICONS.forEach(icon => {
    const iconOption = document.createElement('div');
    iconOption.className = 'icon-option';
    if (icon === selectedIcon) {
      iconOption.classList.add('selected');
    }
    
    iconOption.innerHTML = `
      <svg width="24" height="24">
        <use href="assets/icons.svg#${icon}"></use>
      </svg>
    `;
    
    iconOption.addEventListener('click', () => {
      document.querySelectorAll('.icon-option').forEach(el => el.classList.remove('selected'));
      iconOption.classList.add('selected');
    });
    
    elements.iconPicker.appendChild(iconOption);
  });
}

function renderColorPicker(selectedColor = '#6366f1') {
  elements.colorPicker.innerHTML = '';
  
  AVAILABLE_COLORS.forEach(color => {
    const colorOption = document.createElement('div');
    colorOption.className = 'color-option';
    colorOption.style.backgroundColor = color;
    
    if (color === selectedColor) {
      colorOption.classList.add('selected');
    }
    
    colorOption.addEventListener('click', () => {
      document.querySelectorAll('.color-option').forEach(el => el.classList.remove('selected'));
      colorOption.classList.add('selected');
    });
    
    elements.colorPicker.appendChild(colorOption);
  });
}

function renderReminders(reminders) {
  elements.remindersContainer.innerHTML = '';
  
  reminders.forEach((reminder, index) => {
    const reminderItem = createReminderField(reminder.time, index);
    elements.remindersContainer.appendChild(reminderItem);
  });
}

function createReminderField(time = '', index = 0) {
  const reminderItem = document.createElement('div');
  reminderItem.className = 'reminder-item';
  
  reminderItem.innerHTML = `
    <input type="time" value="${time}" class="reminder-time" required>
    <button type="button" class="btn-icon remove-reminder">
      <svg width="16" height="16"><use href="assets/icons.svg#close"></use></svg>
    </button>
  `;
  
  reminderItem.querySelector('.remove-reminder').addEventListener('click', () => {
    reminderItem.remove();
  });
  
  return reminderItem;
}

function addReminderField() {
  const reminderItem = createReminderField();
  elements.remindersContainer.appendChild(reminderItem);
}

function handleFrequencyTypeChange() {
  const type = elements.habitFrequencyType.value;
  
  if (type === 'daily') {
    elements.habitFrequencyCount.value = 7;
    elements.habitFrequencyCount.parentElement.style.display = 'none';
  } else {
    elements.habitFrequencyCount.parentElement.style.display = 'flex';
  }
}

function handleHabitSubmit(e) {
  e.preventDefault();
  
  const selectedIcon = document.querySelector('.icon-option.selected');
  const selectedColor = document.querySelector('.color-option.selected');
  
  const reminderInputs = elements.remindersContainer.querySelectorAll('.reminder-time');
  const reminders = Array.from(reminderInputs).map(input => ({
    time: input.value,
    enabled: true
  }));
  
  const habitData = {
    name: elements.habitName.value.trim(),
    description: elements.habitDescription.value.trim(),
    icon: selectedIcon ? selectedIcon.querySelector('use').getAttribute('href').split('#')[1] : 'acorn',
    color: selectedColor ? rgbToHex(selectedColor.style.backgroundColor) : '#6366f1',
    frequency: {
      type: elements.habitFrequencyType.value,
      count: parseInt(elements.habitFrequencyCount.value)
    },
    reminders
  };
  
  try {
    if (currentHabit) {
      updateHabit(currentHabit, habitData);
      showToast('습관이 수정되었습니다', 'success');
      
      // 리마인더 재스케줄링
      cancelHabitReminders(currentHabit);
      const habit = getHabits().find(h => h.id === currentHabit);
      scheduleHabitReminders(habit);
    } else {
      const habit = createHabit(habitData);
      showToast('습관이 추가되었습니다', 'success');
      
      // 리마인더 스케줄링
      scheduleHabitReminders(habit);
    }
    
    closeHabitModal();
    renderApp();
  } catch (error) {
    showToast(error.message, 'error');
  }
}

// ========== Habit Detail Modal ==========
function openHabitDetailModal(habitId) {
  const habit = getHabits().find(h => h.id === habitId);
  if (!habit) return;
  
  currentHabit = habitId;
  
  // 헤더
  elements.detailIcon.style.backgroundColor = habit.color;
  elements.detailIcon.innerHTML = `
    <svg width="32" height="32">
      <use href="assets/icons.svg#${habit.icon}"></use>
    </svg>
  `;
  elements.detailName.textContent = habit.name;
  elements.detailDescription.textContent = habit.description || '';
  
  // 로그 가져오기
  const logs = getHabitLogs(habitId);
  const stats = calculateHabitStats(logs, habit.frequency);
  
  // 그리드 탭
  renderDetailGrid(logs, stats);
  
  // 캘린더 탭
  initCalendar(logs);
  
  // 통계 탭
  renderStats(stats);
  
  // 버튼 텍스트
  elements.habitArchive.textContent = habit.archived ? '복원' : '보관';
  
  elements.habitDetailModal.classList.add('open');
}

function closeHabitDetailModal() {
  elements.habitDetailModal.classList.remove('open');
  currentHabit = null;
}

function renderDetailGrid(logs, stats) {
  elements.currentStreak.textContent = stats.currentStreak;
  elements.weekRate.textContent = stats.weekRate + '%';
  
  renderHabitGrid(elements.habitGrid, logs, 90, (date) => {
    toggleLog(currentHabit, date);
    openHabitDetailModal(currentHabit); // 새로고침
  });
}

function initCalendar(logs) {
  const { year, month } = getCurrentMonth();
  
  if (!calendarController) {
    calendarController = new CalendarController(
      null,
      elements.calendar,
      elements.calendarMonth,
      elements.calendarPrev,
      elements.calendarNext
    );
  }
  
  calendarController.setLogs(logs);
  calendarController.setOnDayClick((date) => {
    toggleLog(currentHabit, date);
    const updatedLogs = getHabitLogs(currentHabit);
    calendarController.setLogs(updatedLogs);
  });
}

function renderStats(stats) {
  elements.statTotal.textContent = stats.totalCompletions;
  elements.statCurrentStreak.textContent = stats.currentStreak;
  elements.statBestStreak.textContent = stats.bestStreak;
  elements.statCompletionRate.textContent = stats.completionRate + '%';
  
  // 업적
  elements.badges.innerHTML = '';
  stats.achievements.forEach(achievement => {
    const badge = document.createElement('div');
    badge.className = 'badge';
    if (achievement.earned) {
      badge.classList.add('earned');
    }
    
    badge.innerHTML = `
      <div class="badge-icon">${achievement.icon}</div>
      <div class="badge-name">${achievement.name}</div>
    `;
    
    elements.badges.appendChild(badge);
  });
}

function handleTabClick(e) {
  const tab = e.target;
  const tabName = tab.dataset.tab;
  
  // 탭 활성화
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  
  // 컨텐츠 표시
  document.querySelectorAll('.tab-content').forEach(content => {
    content.classList.remove('active');
  });
  document.getElementById(`tab-${tabName}`).classList.add('active');
}

// ========== Actions ==========
function handleToggleCompletion(habitId) {
  const today = getToday();
  toggleLog(habitId, today);
  
  const logs = getHabitLogs(habitId);
  const habit = getHabits().find(h => h.id === habitId);
  const stats = calculateHabitStats(logs, habit.frequency);
  
  if (logs.includes(today)) {
    showCompletionNotification(habit, stats.currentStreak);
    
    // 마일스톤 체크
    showStreakMilestone(habit, stats.currentStreak);
  }
  
  renderApp();
}

function handleDeleteHabit() {
  if (!currentHabit) return;
  
  const habit = getHabits().find(h => h.id === currentHabit);
  
  if (confirm(`'${habit.name}' 습관을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`)) {
    cancelHabitReminders(currentHabit);
    deleteHabit(currentHabit);
    showToast('습관이 삭제되었습니다', 'success');
    closeHabitDetailModal();
    renderApp();
  }
}

function handleArchiveHabit() {
  if (!currentHabit) return;
  
  const habit = toggleArchiveHabit(currentHabit);
  
  if (habit.archived) {
    showToast('습관이 보관되었습니다', 'success');
    cancelHabitReminders(currentHabit);
  } else {
    showToast('습관이 복원되었습니다', 'success');
    scheduleHabitReminders(habit);
  }
  
  closeHabitDetailModal();
  renderApp();
}

function handleEditHabit() {
  closeHabitDetailModal();
  openHabitModal(currentHabit);
}

// ========== Menu ==========
function openMenu() {
  elements.sideMenu.classList.add('open');
}

function closeMenu() {
  elements.sideMenu.classList.remove('open');
}

function handleExport() {
  const result = exportToJSON();
  
  if (result.success) {
    showToast(`데이터가 ${result.filename}로 내보내졌습니다`, 'success');
  } else {
    showToast('내보내기 실패: ' + result.error, 'error');
  }
  
  closeMenu();
}

function handleImport() {
  openImportDialog((result) => {
    if (result.success) {
      showToast(`${result.habitsCount}개의 습관을 가져왔습니다`, 'success');
      renderApp();
      
      // 리마인더 재스케줄링
      const habits = getActiveHabits();
      rescheduleAllReminders(habits);
    } else {
      showToast('가져오기 실패: ' + result.error, 'error');
    }
  });
  
  closeMenu();
}

function showArchivedHabits() {
  const archived = getArchivedHabits();
  
  if (archived.length === 0) {
    showToast('보관된 습관이 없습니다', 'info');
    return;
  }
  
  alert(`보관된 습관 (${archived.length}개):\n\n` + archived.map(h => `• ${h.name}`).join('\n'));
  closeMenu();
}

// ========== Theme ==========
function loadTheme() {
  const settings = getSettings();
  const theme = settings.theme || 'auto';
  
  applyTheme(theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.dataset.theme || 'light';
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  
  applyTheme(newTheme);
  updateSetting('theme', newTheme);
}

function applyTheme(theme) {
  if (theme === 'auto') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    theme = prefersDark ? 'dark' : 'light';
  }
  
  document.documentElement.dataset.theme = theme;
  
  // 아이콘 변경
  const icon = theme === 'dark' ? 'sun' : 'moon';
  if (elements.themeToggle) {
    elements.themeToggle.innerHTML = `
      <svg width="20" height="20">
        <use href="assets/icons.svg#${icon}"></use>
      </svg>
    `;
  }
}

// ========== Notifications ==========
async function initNotifications() {
  const settings = getSettings();
  
  if (settings.notifications) {
    const result = await requestNotificationPermission();
    
    if (result.granted) {
      const habits = getActiveHabits();
      rescheduleAllReminders(habits);
    }
  }
}

// ========== Toast ==========
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  elements.toastContainer.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ========== Service Worker ==========
async function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration);
    } catch (error) {
      console.error('Service Worker registration failed:', error);
    }
  }
}

// ========== App Start ==========
// Wait for DOM to be ready
function startApp() {
  try {
    console.log('Starting app...');
    init();
  } catch (error) {
    console.error('Failed to start app:', error);
    
    // Show error message to user
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #fee;
      border: 1px solid #fcc;
      padding: 20px;
      border-radius: 8px;
      color: #c33;
      z-index: 10000;
      max-width: 400px;
      text-align: center;
    `;
    errorDiv.innerHTML = `
      <h3>앱 로딩 오류</h3>
      <p>JavaScript 모듈을 로드하는 중 오류가 발생했습니다.</p>
      <p>브라우저 콘솔을 확인하거나 페이지를 새로고침해주세요.</p>
      <button onclick="location.reload()" style="margin-top: 10px; padding: 8px 16px;">새로고침</button>
    `;
    document.body.appendChild(errorDiv);
  }
}

// Multiple ways to ensure DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  // DOM is already ready
  setTimeout(startApp, 0);
}

