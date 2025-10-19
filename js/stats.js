// Statistics Module - 스트릭 및 통계 계산

/**
 * 날짜를 YYYY-MM-DD 형식으로 변환
 */
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 오늘 날짜 (YYYY-MM-DD)
 */
export function getToday() {
  return formatDate(new Date());
}

/**
 * 어제 날짜
 */
export function getYesterday() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatDate(yesterday);
}

/**
 * N일 전 날짜
 */
export function getDaysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return formatDate(date);
}

/**
 * 두 날짜 사이의 일수 차이
 */
export function daysDifference(date1, date2) {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2 - d1);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * 현재 스트릭 계산
 * @param {Array<string>} logs - 완료한 날짜 배열 (YYYY-MM-DD)
 * @param {Object} frequency - { type: 'daily' | 'weekly', count: number }
 * @returns {number} 현재 연속 일수
 */
export function calculateCurrentStreak(logs, frequency = { type: 'daily', count: 7 }) {
  if (!logs || logs.length === 0) return 0;
  
  const sortedLogs = [...logs].sort().reverse(); // 최신순 정렬
  const today = getToday();
  const yesterday = getYesterday();
  
  // 오늘이나 어제에 완료하지 않았으면 스트릭 끊김
  if (!sortedLogs.includes(today) && !sortedLogs.includes(yesterday)) {
    return 0;
  }
  
  if (frequency.type === 'daily') {
    return calculateDailyStreak(sortedLogs);
  } else {
    return calculateWeeklyStreak(sortedLogs, frequency.count);
  }
}

/**
 * 매일 스트릭 계산
 */
function calculateDailyStreak(sortedLogs) {
  let streak = 0;
  const today = getToday();
  let currentDate = today;
  
  // 오늘부터 역순으로 확인
  while (sortedLogs.includes(currentDate)) {
    streak++;
    const date = new Date(currentDate);
    date.setDate(date.getDate() - 1);
    currentDate = formatDate(date);
  }
  
  return streak;
}

/**
 * 주간 목표 스트릭 계산
 * @param {Array<string>} sortedLogs - 정렬된 로그
 * @param {number} weeklyGoal - 주당 목표 횟수
 */
function calculateWeeklyStreak(sortedLogs, weeklyGoal = 5) {
  let streak = 0;
  const today = new Date();
  let weekStart = getWeekStart(today);
  
  while (true) {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    const completionsInWeek = sortedLogs.filter(log => {
      const logDate = new Date(log);
      return logDate >= weekStart && logDate <= weekEnd;
    }).length;
    
    if (completionsInWeek >= weeklyGoal) {
      streak++;
      // 이전 주로 이동
      weekStart.setDate(weekStart.getDate() - 7);
    } else {
      break;
    }
  }
  
  return streak;
}

/**
 * 주의 시작일 구하기 (월요일)
 */
function getWeekStart(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // 월요일 기준
  return new Date(d.setDate(diff));
}

/**
 * 최고 스트릭 계산
 */
export function calculateBestStreak(logs, frequency = { type: 'daily', count: 7 }) {
  if (!logs || logs.length === 0) return 0;
  
  const sortedLogs = [...logs].sort();
  
  if (frequency.type === 'daily') {
    let maxStreak = 0;
    let currentStreak = 1;
    
    for (let i = 1; i < sortedLogs.length; i++) {
      const prevDate = new Date(sortedLogs[i - 1]);
      const currDate = new Date(sortedLogs[i]);
      const diff = daysDifference(prevDate, currDate);
      
      if (diff === 1) {
        currentStreak++;
      } else {
        maxStreak = Math.max(maxStreak, currentStreak);
        currentStreak = 1;
      }
    }
    
    return Math.max(maxStreak, currentStreak);
  } else {
    // 주간 목표의 경우
    return calculateWeeklyStreakBest(sortedLogs, frequency.count);
  }
}

/**
 * 주간 목표 최고 스트릭
 */
function calculateWeeklyStreakBest(sortedLogs, weeklyGoal) {
  const weeks = new Map();
  
  // 각 주별로 완료 횟수 계산
  sortedLogs.forEach(log => {
    const date = new Date(log);
    const weekStart = getWeekStart(date);
    const weekKey = formatDate(weekStart);
    weeks.set(weekKey, (weeks.get(weekKey) || 0) + 1);
  });
  
  // 연속된 성공 주 계산
  const successfulWeeks = Array.from(weeks.entries())
    .filter(([_, count]) => count >= weeklyGoal)
    .map(([week]) => week)
    .sort();
  
  if (successfulWeeks.length === 0) return 0;
  
  let maxStreak = 1;
  let currentStreak = 1;
  
  for (let i = 1; i < successfulWeeks.length; i++) {
    const prevWeek = new Date(successfulWeeks[i - 1]);
    const currWeek = new Date(successfulWeeks[i]);
    const daysDiff = daysDifference(prevWeek, currWeek);
    
    if (daysDiff === 7) {
      currentStreak++;
    } else {
      maxStreak = Math.max(maxStreak, currentStreak);
      currentStreak = 1;
    }
  }
  
  return Math.max(maxStreak, currentStreak);
}

/**
 * 특정 기간의 완료율 계산
 * @param {Array<string>} logs - 완료 로그
 * @param {number} days - 기간 (일)
 * @returns {number} 완료율 (0-100)
 */
export function calculateCompletionRate(logs, days = 30) {
  if (!logs || logs.length === 0) return 0;
  
  const startDate = getDaysAgo(days - 1);
  const today = getToday();
  
  const completedDays = logs.filter(log => log >= startDate && log <= today).length;
  
  return Math.round((completedDays / days) * 100);
}

/**
 * 이번 주 완료율
 */
export function getWeekCompletionRate(logs, frequency = { type: 'daily', count: 7 }) {
  const today = new Date();
  const weekStart = getWeekStart(today);
  const weekStartStr = formatDate(weekStart);
  const todayStr = getToday();
  
  const completionsThisWeek = logs.filter(log => log >= weekStartStr && log <= todayStr).length;
  
  const goal = frequency.type === 'daily' ? 7 : frequency.count;
  const rate = Math.round((completionsThisWeek / goal) * 100);
  
  return Math.min(rate, 100);
}

/**
 * 최근 30일 완료 횟수
 */
export function getCompletionsLast30Days(logs) {
  const startDate = getDaysAgo(29);
  const today = getToday();
  
  return logs.filter(log => log >= startDate && log <= today).length;
}

/**
 * 총 완료 횟수
 */
export function getTotalCompletions(logs) {
  return logs ? logs.length : 0;
}

/**
 * 업적 계산
 * @param {Array<string>} logs - 완료 로그
 * @returns {Array} 획득한 업적 목록
 */
export function calculateAchievements(logs, currentStreak, bestStreak) {
  const achievements = [];
  const totalCompletions = getTotalCompletions(logs);
  
  // 완료 횟수 기반 업적
  if (totalCompletions >= 1) {
    achievements.push({
      id: 'first-step',
      name: '첫 걸음',
      icon: '🌱',
      earned: true
    });
  }
  
  if (totalCompletions >= 10) {
    achievements.push({
      id: 'bronze',
      name: '브론즈',
      icon: '🥉',
      earned: true
    });
  }
  
  if (totalCompletions >= 50) {
    achievements.push({
      id: 'silver',
      name: '실버',
      icon: '🥈',
      earned: true
    });
  }
  
  if (totalCompletions >= 100) {
    achievements.push({
      id: 'gold',
      name: '골드',
      icon: '🥇',
      earned: true
    });
  }
  
  // 스트릭 기반 업적
  if (bestStreak >= 7) {
    achievements.push({
      id: 'week-warrior',
      name: '7일 연속',
      icon: '🔥',
      earned: true
    });
  }
  
  if (bestStreak >= 30) {
    achievements.push({
      id: 'month-master',
      name: '30일 연속',
      icon: '⭐',
      earned: true
    });
  }
  
  if (bestStreak >= 100) {
    achievements.push({
      id: 'century',
      name: '100일 연속',
      icon: '💯',
      earned: true
    });
  }
  
  // 미획득 업적도 표시
  const allAchievements = [
    { id: 'first-step', name: '첫 걸음', icon: '🌱', requirement: 1 },
    { id: 'bronze', name: '브론즈', icon: '🥉', requirement: 10 },
    { id: 'silver', name: '실버', icon: '🥈', requirement: 50 },
    { id: 'gold', name: '골드', icon: '🥇', requirement: 100 },
    { id: 'week-warrior', name: '7일 연속', icon: '🔥', requirement: 7 },
    { id: 'month-master', name: '30일 연속', icon: '⭐', requirement: 30 },
    { id: 'century', name: '100일 연속', icon: '💯', requirement: 100 }
  ];
  
  return allAchievements.map(achievement => ({
    ...achievement,
    earned: achievements.some(a => a.id === achievement.id)
  }));
}

/**
 * 습관의 전체 통계 계산
 */
export function calculateHabitStats(logs, frequency) {
  const currentStreak = calculateCurrentStreak(logs, frequency);
  const bestStreak = calculateBestStreak(logs, frequency);
  const totalCompletions = getTotalCompletions(logs);
  const completionRate = calculateCompletionRate(logs, 30);
  const weekRate = getWeekCompletionRate(logs, frequency);
  const achievements = calculateAchievements(logs, currentStreak, bestStreak);
  
  return {
    currentStreak,
    bestStreak,
    totalCompletions,
    completionRate,
    weekRate,
    achievements
  };
}

/**
 * 최근 N일의 그리드 데이터 생성
 */
export function generateGridData(logs, days = 90) {
  const gridData = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = formatDate(date);
    
    gridData.push({
      date: dateStr,
      completed: logs.includes(dateStr),
      isToday: dateStr === getToday()
    });
  }
  
  return gridData;
}

/**
 * 캘린더 데이터 생성 (특정 월)
 */
export function generateCalendarData(year, month, logs) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const calendarData = [];
  
  // 시작 요일 계산 (0 = 일요일, 1 = 월요일, ...)
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  
  // 이전 달의 빈 칸
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    const day = prevMonthLastDay - i;
    const date = new Date(year, month - 1, day);
    calendarData.push({
      date: formatDate(date),
      day,
      isCurrentMonth: false,
      completed: false
    });
  }
  
  // 현재 달
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateStr = formatDate(date);
    calendarData.push({
      date: dateStr,
      day,
      isCurrentMonth: true,
      completed: logs.includes(dateStr),
      isToday: dateStr === getToday()
    });
  }
  
  // 다음 달의 빈 칸 (6주 그리드 완성)
  const remainingCells = 42 - calendarData.length; // 6 rows * 7 days
  for (let day = 1; day <= remainingCells; day++) {
    const date = new Date(year, month + 1, day);
    calendarData.push({
      date: formatDate(date),
      day,
      isCurrentMonth: false,
      completed: false
    });
  }
  
  return calendarData;
}

