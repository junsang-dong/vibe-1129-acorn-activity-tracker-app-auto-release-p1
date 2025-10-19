// Storage Module - localStorage 관리
// 모든 데이터 영속성 로직을 담당

const STORAGE_KEYS = {
  HABITS: 'acorn_habits',
  LOGS: 'acorn_logs',
  SETTINGS: 'acorn_settings',
  VERSION: 'acorn_version'
};

const CURRENT_VERSION = '1.0.0';

/**
 * localStorage에서 데이터 읽기
 */
export function getHabits() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.HABITS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load habits:', error);
    return [];
  }
}

/**
 * 습관 데이터 저장
 */
export function saveHabits(habits) {
  try {
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(habits));
    return true;
  } catch (error) {
    console.error('Failed to save habits:', error);
    return false;
  }
}

/**
 * 로그 데이터 읽기
 * 형식: { habitId: ['2025-10-19', '2025-10-18', ...], ... }
 */
export function getLogs() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.LOGS);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Failed to load logs:', error);
    return {};
  }
}

/**
 * 로그 데이터 저장
 */
export function saveLogs(logs) {
  try {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
    return true;
  } catch (error) {
    console.error('Failed to save logs:', error);
    return false;
  }
}

/**
 * 특정 습관의 로그 가져오기
 */
export function getHabitLogs(habitId) {
  const logs = getLogs();
  return logs[habitId] || [];
}

/**
 * 특정 습관에 로그 추가
 */
export function addLog(habitId, date) {
  const logs = getLogs();
  
  if (!logs[habitId]) {
    logs[habitId] = [];
  }
  
  // 중복 방지
  if (!logs[habitId].includes(date)) {
    logs[habitId].push(date);
    logs[habitId].sort().reverse(); // 최신순 정렬
  }
  
  return saveLogs(logs);
}

/**
 * 특정 습관의 로그 제거
 */
export function removeLog(habitId, date) {
  const logs = getLogs();
  
  if (logs[habitId]) {
    logs[habitId] = logs[habitId].filter(d => d !== date);
  }
  
  return saveLogs(logs);
}

/**
 * 특정 날짜에 완료 여부 토글
 */
export function toggleLog(habitId, date) {
  const logs = getHabitLogs(habitId);
  
  if (logs.includes(date)) {
    return removeLog(habitId, date);
  } else {
    return addLog(habitId, date);
  }
}

/**
 * 설정 읽기
 */
export function getSettings() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : getDefaultSettings();
  } catch (error) {
    console.error('Failed to load settings:', error);
    return getDefaultSettings();
  }
}

/**
 * 기본 설정
 */
function getDefaultSettings() {
  return {
    theme: 'auto', // 'light', 'dark', 'auto'
    notifications: false,
    firstRun: true,
    language: 'ko'
  };
}

/**
 * 설정 저장
 */
export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Failed to save settings:', error);
    return false;
  }
}

/**
 * 특정 설정 업데이트
 */
export function updateSetting(key, value) {
  const settings = getSettings();
  settings[key] = value;
  return saveSettings(settings);
}

/**
 * 모든 데이터 내보내기 (JSON)
 */
export function exportData() {
  const data = {
    version: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    habits: getHabits(),
    logs: getLogs(),
    settings: getSettings()
  };
  
  return JSON.stringify(data, null, 2);
}

/**
 * 데이터 가져오기 (JSON)
 */
export function importData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    
    // 버전 확인
    if (!data.version) {
      throw new Error('Invalid data format: missing version');
    }
    
    // 데이터 복원
    if (data.habits) {
      saveHabits(data.habits);
    }
    
    if (data.logs) {
      saveLogs(data.logs);
    }
    
    if (data.settings) {
      // 기존 설정과 병합
      const currentSettings = getSettings();
      const mergedSettings = { ...currentSettings, ...data.settings };
      saveSettings(mergedSettings);
    }
    
    return {
      success: true,
      habitsCount: data.habits?.length || 0,
      logsCount: Object.keys(data.logs || {}).length
    };
  } catch (error) {
    console.error('Failed to import data:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 모든 데이터 삭제 (초기화)
 */
export function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEYS.HABITS);
    localStorage.removeItem(STORAGE_KEYS.LOGS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    return true;
  } catch (error) {
    console.error('Failed to clear data:', error);
    return false;
  }
}

/**
 * 특정 습관 삭제
 */
export function deleteHabit(habitId) {
  // 습관 목록에서 제거
  const habits = getHabits();
  const updatedHabits = habits.filter(h => h.id !== habitId);
  saveHabits(updatedHabits);
  
  // 로그도 제거
  const logs = getLogs();
  delete logs[habitId];
  saveLogs(logs);
  
  return true;
}

/**
 * 스토리지 용량 확인
 */
export function getStorageInfo() {
  const habits = JSON.stringify(getHabits()).length;
  const logs = JSON.stringify(getLogs()).length;
  const settings = JSON.stringify(getSettings()).length;
  const total = habits + logs + settings;
  
  return {
    habits: formatBytes(habits),
    logs: formatBytes(logs),
    settings: formatBytes(settings),
    total: formatBytes(total),
    bytes: total
  };
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

/**
 * 마이그레이션 (버전 업그레이드 시)
 */
export function migrateData() {
  const storedVersion = localStorage.getItem(STORAGE_KEYS.VERSION);
  
  if (storedVersion === CURRENT_VERSION) {
    return; // 이미 최신 버전
  }
  
  // 여기에 버전별 마이그레이션 로직 추가
  // 예: v0.9 -> v1.0 마이그레이션
  
  localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);
}

// 앱 시작 시 마이그레이션 실행
migrateData();

