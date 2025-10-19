// Habits Module - 습관 관리 로직

import { getHabits, saveHabits, deleteHabit as deleteHabitStorage } from './storage.js';

/**
 * UUID 생성
 */
function generateId() {
  return 'habit_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

/**
 * 새 습관 생성
 */
export function createHabit(data) {
  const habit = {
    id: generateId(),
    name: data.name,
    description: data.description || '',
    color: data.color || '#6366f1',
    icon: data.icon || 'acorn',
    frequency: data.frequency || { type: 'daily', count: 7 },
    reminders: data.reminders || [],
    createdAt: new Date().toISOString(),
    archived: false
  };
  
  const habits = getHabits();
  habits.push(habit);
  saveHabits(habits);
  
  return habit;
}

/**
 * 습관 업데이트
 */
export function updateHabit(habitId, updates) {
  const habits = getHabits();
  const index = habits.findIndex(h => h.id === habitId);
  
  if (index === -1) {
    throw new Error('Habit not found');
  }
  
  habits[index] = {
    ...habits[index],
    ...updates,
    id: habitId, // ID는 변경 불가
    createdAt: habits[index].createdAt // 생성일은 유지
  };
  
  saveHabits(habits);
  return habits[index];
}

/**
 * 습관 삭제
 */
export function deleteHabit(habitId) {
  return deleteHabitStorage(habitId);
}

/**
 * 습관 보관/복원
 */
export function toggleArchiveHabit(habitId) {
  const habits = getHabits();
  const habit = habits.find(h => h.id === habitId);
  
  if (!habit) {
    throw new Error('Habit not found');
  }
  
  return updateHabit(habitId, { archived: !habit.archived });
}

/**
 * 특정 습관 가져오기
 */
export function getHabit(habitId) {
  const habits = getHabits();
  return habits.find(h => h.id === habitId);
}

/**
 * 활성 습관 목록 (보관되지 않은)
 */
export function getActiveHabits() {
  const habits = getHabits();
  return habits.filter(h => !h.archived);
}

/**
 * 보관된 습관 목록
 */
export function getArchivedHabits() {
  const habits = getHabits();
  return habits.filter(h => h.archived);
}

/**
 * 습관 검색
 */
export function searchHabits(query) {
  const habits = getHabits();
  const lowerQuery = query.toLowerCase();
  
  return habits.filter(habit => 
    habit.name.toLowerCase().includes(lowerQuery) ||
    habit.description.toLowerCase().includes(lowerQuery)
  );
}

/**
 * 습관 정렬
 */
export function sortHabits(habits, sortBy = 'createdAt', order = 'desc') {
  const sorted = [...habits];
  
  sorted.sort((a, b) => {
    let compareA, compareB;
    
    switch (sortBy) {
      case 'name':
        compareA = a.name.toLowerCase();
        compareB = b.name.toLowerCase();
        break;
      case 'createdAt':
        compareA = new Date(a.createdAt);
        compareB = new Date(b.createdAt);
        break;
      default:
        return 0;
    }
    
    if (order === 'asc') {
      return compareA > compareB ? 1 : -1;
    } else {
      return compareA < compareB ? 1 : -1;
    }
  });
  
  return sorted;
}

/**
 * 습관 유효성 검사
 */
export function validateHabit(data) {
  const errors = [];
  
  if (!data.name || data.name.trim() === '') {
    errors.push('습관 이름은 필수입니다');
  }
  
  if (data.name && data.name.length > 50) {
    errors.push('습관 이름은 50자를 초과할 수 없습니다');
  }
  
  if (data.description && data.description.length > 200) {
    errors.push('설명은 200자를 초과할 수 없습니다');
  }
  
  if (data.color && !/^#[0-9A-F]{6}$/i.test(data.color)) {
    errors.push('올바른 색상 코드가 아닙니다');
  }
  
  if (data.frequency) {
    if (!['daily', 'weekly'].includes(data.frequency.type)) {
      errors.push('올바른 빈도 유형이 아닙니다');
    }
    
    if (data.frequency.count < 1 || data.frequency.count > 7) {
      errors.push('빈도는 1-7 사이여야 합니다');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * 기본 아이콘 목록
 */
export const AVAILABLE_ICONS = [
  'acorn',
  'fitness',
  'book',
  'water',
  'meditation',
  'music',
  'heart',
  'coffee',
  'food',
  'sleep',
  'run',
  'study',
  'paint',
  'language'
];

/**
 * 기본 색상 팔레트
 */
export const AVAILABLE_COLORS = [
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#ef4444', // Red
  '#f59e0b', // Amber
  '#10b981', // Green
  '#14b8a6', // Teal
  '#3b82f6', // Blue
  '#06b6d4', // Cyan
  '#6366f1', // Indigo
  '#84cc16', // Lime
  '#f97316', // Orange
];

/**
 * 습관 복제
 */
export function duplicateHabit(habitId) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    throw new Error('Habit not found');
  }
  
  const newHabit = {
    ...habit,
    id: generateId(),
    name: `${habit.name} (복사본)`,
    createdAt: new Date().toISOString(),
    archived: false
  };
  
  const habits = getHabits();
  habits.push(newHabit);
  saveHabits(habits);
  
  return newHabit;
}

/**
 * 리마인더 추가
 */
export function addReminder(habitId, time) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    throw new Error('Habit not found');
  }
  
  const reminders = habit.reminders || [];
  
  // 중복 체크
  if (reminders.some(r => r.time === time)) {
    throw new Error('이미 같은 시간에 리마인더가 있습니다');
  }
  
  reminders.push({
    time,
    enabled: true
  });
  
  return updateHabit(habitId, { reminders });
}

/**
 * 리마인더 제거
 */
export function removeReminder(habitId, time) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    throw new Error('Habit not found');
  }
  
  const reminders = (habit.reminders || []).filter(r => r.time !== time);
  
  return updateHabit(habitId, { reminders });
}

/**
 * 리마인더 토글
 */
export function toggleReminder(habitId, time) {
  const habit = getHabit(habitId);
  
  if (!habit) {
    throw new Error('Habit not found');
  }
  
  const reminders = (habit.reminders || []).map(r => {
    if (r.time === time) {
      return { ...r, enabled: !r.enabled };
    }
    return r;
  });
  
  return updateHabit(habitId, { reminders });
}

