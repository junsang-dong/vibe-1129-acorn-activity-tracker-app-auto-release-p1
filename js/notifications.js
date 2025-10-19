// Notifications Module - 리마인더 및 알림 관리

/**
 * 알림 권한 요청
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    return {
      granted: false,
      reason: '이 브라우저는 알림을 지원하지 않습니다'
    };
  }
  
  if (Notification.permission === 'granted') {
    return { granted: true };
  }
  
  if (Notification.permission === 'denied') {
    return {
      granted: false,
      reason: '알림 권한이 거부되었습니다. 브라우저 설정에서 권한을 허용해주세요.'
    };
  }
  
  try {
    const permission = await Notification.requestPermission();
    return {
      granted: permission === 'granted',
      reason: permission === 'denied' ? '알림 권한이 거부되었습니다' : null
    };
  } catch (error) {
    return {
      granted: false,
      reason: '알림 권한 요청 중 오류가 발생했습니다'
    };
  }
}

/**
 * 알림 권한 상태 확인
 */
export function checkNotificationPermission() {
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  
  return Notification.permission; // 'granted', 'denied', 'default'
}

/**
 * 즉시 알림 표시
 */
export function showNotification(title, options = {}) {
  if (!('Notification' in window)) {
    console.warn('Notifications not supported');
    return null;
  }
  
  if (Notification.permission !== 'granted') {
    console.warn('Notification permission not granted');
    return null;
  }
  
  const defaultOptions = {
    icon: '/assets/icon-192.png',
    badge: '/assets/icon-192.png',
    vibrate: [200, 100, 200],
    tag: 'acorn-tracker',
    requireInteraction: false
  };
  
  const notification = new Notification(title, {
    ...defaultOptions,
    ...options
  });
  
  return notification;
}

/**
 * 습관 리마인더 알림
 */
export function showHabitReminder(habit) {
  return showNotification(`⏰ ${habit.name}`, {
    body: habit.description || '습관을 완료할 시간입니다!',
    tag: `habit-${habit.id}`,
    data: { habitId: habit.id }
  });
}

/**
 * 리마인더 스케줄링 (setTimeout 기반)
 */
const scheduledReminders = new Map();

export function scheduleReminder(habit, time) {
  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);
  
  // 이미 지난 시간이면 다음날로
  if (scheduledTime <= now) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }
  
  const delay = scheduledTime.getTime() - now.getTime();
  
  const timeoutId = setTimeout(() => {
    showHabitReminder(habit);
    // 다음날 같은 시간에 다시 스케줄
    scheduleReminder(habit, time);
  }, delay);
  
  const key = `${habit.id}-${time}`;
  scheduledReminders.set(key, timeoutId);
  
  return timeoutId;
}

/**
 * 리마인더 취소
 */
export function cancelReminder(habitId, time) {
  const key = `${habitId}-${time}`;
  const timeoutId = scheduledReminders.get(key);
  
  if (timeoutId) {
    clearTimeout(timeoutId);
    scheduledReminders.delete(key);
    return true;
  }
  
  return false;
}

/**
 * 모든 리마인더 취소
 */
export function cancelAllReminders() {
  scheduledReminders.forEach(timeoutId => clearTimeout(timeoutId));
  scheduledReminders.clear();
}

/**
 * 습관의 모든 리마인더 스케줄링
 */
export function scheduleHabitReminders(habit) {
  if (!habit.reminders || habit.reminders.length === 0) {
    return;
  }
  
  habit.reminders.forEach(reminder => {
    if (reminder.enabled) {
      scheduleReminder(habit, reminder.time);
    }
  });
}

/**
 * 습관의 모든 리마인더 취소
 */
export function cancelHabitReminders(habitId) {
  const keys = Array.from(scheduledReminders.keys());
  keys.forEach(key => {
    if (key.startsWith(`${habitId}-`)) {
      const timeoutId = scheduledReminders.get(key);
      clearTimeout(timeoutId);
      scheduledReminders.delete(key);
    }
  });
}

/**
 * 모든 습관의 리마인더 재스케줄링
 */
export function rescheduleAllReminders(habits) {
  cancelAllReminders();
  
  habits.forEach(habit => {
    if (!habit.archived) {
      scheduleHabitReminders(habit);
    }
  });
}

/**
 * 테스트 알림 (즉시)
 */
export function sendTestNotification() {
  return showNotification('🌰 Acorn Tracker', {
    body: '알림이 정상적으로 작동합니다!',
    tag: 'test-notification'
  });
}

/**
 * 완료 축하 알림
 */
export function showCompletionNotification(habit, streak) {
  let body = `${habit.name}을(를) 완료했습니다!`;
  
  if (streak > 1) {
    body += ` 🔥 ${streak}일 연속!`;
  }
  
  return showNotification('✅ 완료!', {
    body,
    tag: `completion-${habit.id}`
  });
}

/**
 * 스트릭 이정표 알림
 */
export function showStreakMilestone(habit, streak) {
  const milestones = [7, 30, 50, 100, 365];
  
  if (!milestones.includes(streak)) {
    return null;
  }
  
  let emoji = '🎉';
  let message = `축하합니다! ${streak}일 연속 달성!`;
  
  if (streak === 7) {
    emoji = '🔥';
    message = '1주일 연속 달성!';
  } else if (streak === 30) {
    emoji = '⭐';
    message = '30일 연속 달성!';
  } else if (streak === 100) {
    emoji = '💯';
    message = '100일 연속 달성!';
  } else if (streak === 365) {
    emoji = '🏆';
    message = '1년 연속 달성!';
  }
  
  return showNotification(`${emoji} ${habit.name}`, {
    body: message,
    tag: `milestone-${habit.id}-${streak}`,
    requireInteraction: true
  });
}

/**
 * iCalendar (.ics) 파일 생성 (리마인더 대안)
 */
export function generateICalendar(habit) {
  const reminders = habit.reminders || [];
  
  if (reminders.length === 0) {
    return null;
  }
  
  let ical = 'BEGIN:VCALENDAR\n';
  ical += 'VERSION:2.0\n';
  ical += 'PRODID:-//Acorn Tracker//Habit Reminder//EN\n';
  ical += 'CALSCALE:GREGORIAN\n';
  
  reminders.forEach((reminder, index) => {
    const [hours, minutes] = reminder.time.split(':');
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
    
    ical += 'BEGIN:VEVENT\n';
    ical += `UID:habit-${habit.id}-reminder-${index}@acorn-tracker\n`;
    ical += `DTSTAMP:${formatICalDate(now)}\n`;
    ical += `DTSTART:${formatICalDate(startDate)}\n`;
    ical += `RRULE:FREQ=DAILY\n`;
    ical += `SUMMARY:${habit.name}\n`;
    ical += `DESCRIPTION:${habit.description || '습관을 완료할 시간입니다!'}\n`;
    ical += 'BEGIN:VALARM\n';
    ical += 'TRIGGER:-PT0M\n';
    ical += 'ACTION:DISPLAY\n';
    ical += `DESCRIPTION:${habit.name}\n`;
    ical += 'END:VALARM\n';
    ical += 'END:VEVENT\n';
  });
  
  ical += 'END:VCALENDAR';
  
  return ical;
}

function formatICalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}T${hours}${minutes}${seconds}`;
}

/**
 * iCalendar 파일 다운로드
 */
export function downloadICalendar(habit) {
  const icalContent = generateICalendar(habit);
  
  if (!icalContent) {
    return false;
  }
  
  const blob = new Blob([icalContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${habit.name}-reminders.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  return true;
}

