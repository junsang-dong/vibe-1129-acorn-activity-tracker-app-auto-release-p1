// Calendar Module - 캘린더 및 그리드 UI 렌더링

import { generateGridData, generateCalendarData, getToday } from './stats.js';

/**
 * 습관 그리드 렌더링
 */
export function renderHabitGrid(container, logs, days = 90, onTileClick) {
  if (!container) return;
  
  const gridData = generateGridData(logs, days);
  container.innerHTML = '';
  
  gridData.forEach(tile => {
    const tileElement = document.createElement('div');
    tileElement.className = 'grid-tile';
    
    if (tile.completed) {
      tileElement.classList.add('completed');
    }
    
    if (tile.isToday) {
      tileElement.classList.add('today');
    }
    
    tileElement.title = tile.date;
    tileElement.dataset.date = tile.date;
    
    if (onTileClick) {
      tileElement.addEventListener('click', (e) => {
        e.stopPropagation();
        onTileClick(tile.date);
      });
    }
    
    container.appendChild(tileElement);
  });
}

/**
 * 캘린더 렌더링
 */
export function renderCalendar(container, year, month, logs, onDayClick) {
  if (!container) return;
  
  const calendarData = generateCalendarData(year, month, logs);
  container.innerHTML = '';
  
  // 요일 헤더
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  weekdays.forEach(day => {
    const weekdayElement = document.createElement('div');
    weekdayElement.className = 'calendar-weekday';
    weekdayElement.textContent = day;
    container.appendChild(weekdayElement);
  });
  
  // 날짜 셀
  calendarData.forEach(day => {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    dayElement.textContent = day.day;
    dayElement.dataset.date = day.date;
    
    if (!day.isCurrentMonth) {
      dayElement.classList.add('disabled');
    }
    
    if (day.completed) {
      dayElement.classList.add('completed');
    }
    
    if (day.isToday) {
      dayElement.classList.add('today');
    }
    
    if (day.isCurrentMonth && onDayClick) {
      dayElement.addEventListener('click', (e) => {
        e.stopPropagation();
        onDayClick(day.date);
      });
    }
    
    container.appendChild(dayElement);
  });
}

/**
 * 캘린더 월 이름 가져오기
 */
export function getMonthName(year, month) {
  const date = new Date(year, month, 1);
  return `${year}년 ${month + 1}월`;
}

/**
 * 이전 달
 */
export function getPreviousMonth(year, month) {
  if (month === 0) {
    return { year: year - 1, month: 11 };
  }
  return { year, month: month - 1 };
}

/**
 * 다음 달
 */
export function getNextMonth(year, month) {
  if (month === 11) {
    return { year: year + 1, month: 0 };
  }
  return { year, month: month + 1 };
}

/**
 * 현재 월
 */
export function getCurrentMonth() {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth()
  };
}

/**
 * 캘린더 컨트롤러 클래스
 */
export class CalendarController {
  constructor(container, calendarElement, monthElement, prevButton, nextButton) {
    this.container = container;
    this.calendarElement = calendarElement;
    this.monthElement = monthElement;
    this.prevButton = prevButton;
    this.nextButton = nextButton;
    
    const { year, month } = getCurrentMonth();
    this.currentYear = year;
    this.currentMonth = month;
    
    this.logs = [];
    this.onDayClick = null;
    
    this.initEventListeners();
  }
  
  initEventListeners() {
    if (this.prevButton) {
      this.prevButton.addEventListener('click', () => this.previousMonth());
    }
    
    if (this.nextButton) {
      this.nextButton.addEventListener('click', () => this.nextMonth());
    }
  }
  
  setLogs(logs) {
    this.logs = logs;
    this.render();
  }
  
  setOnDayClick(callback) {
    this.onDayClick = callback;
  }
  
  render() {
    if (this.monthElement) {
      this.monthElement.textContent = getMonthName(this.currentYear, this.currentMonth);
    }
    
    renderCalendar(
      this.calendarElement,
      this.currentYear,
      this.currentMonth,
      this.logs,
      this.onDayClick
    );
  }
  
  previousMonth() {
    const { year, month } = getPreviousMonth(this.currentYear, this.currentMonth);
    this.currentYear = year;
    this.currentMonth = month;
    this.render();
  }
  
  nextMonth() {
    const { year, month } = getNextMonth(this.currentYear, this.currentMonth);
    this.currentYear = year;
    this.currentMonth = month;
    this.render();
  }
  
  goToToday() {
    const { year, month } = getCurrentMonth();
    this.currentYear = year;
    this.currentMonth = month;
    this.render();
  }
}

/**
 * 히트맵 색상 계산 (완료 횟수에 따라)
 */
export function getHeatmapColor(count, maxCount) {
  if (count === 0) return 'var(--color-bg-tertiary)';
  
  const intensity = Math.min(count / maxCount, 1);
  
  if (intensity < 0.25) return '#c6e48b';
  if (intensity < 0.5) return '#7bc96f';
  if (intensity < 0.75) return '#239a3b';
  return '#196127';
}

/**
 * 연간 히트맵 생성 (GitHub 스타일)
 */
export function generateYearHeatmap(logs, year) {
  const heatmapData = [];
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31);
  
  // 로그를 날짜별 카운트로 변환
  const logCounts = {};
  logs.forEach(date => {
    if (date.startsWith(String(year))) {
      logCounts[date] = (logCounts[date] || 0) + 1;
    }
  });
  
  const maxCount = Math.max(...Object.values(logCounts), 1);
  
  // 연초 첫 번째 일요일부터 시작하도록 조정
  const startDay = startDate.getDay();
  const adjustedStart = new Date(startDate);
  adjustedStart.setDate(adjustedStart.getDate() - startDay);
  
  let currentDate = new Date(adjustedStart);
  
  while (currentDate <= endDate) {
    const dateStr = formatDateForHeatmap(currentDate);
    const count = logCounts[dateStr] || 0;
    
    heatmapData.push({
      date: dateStr,
      count,
      color: getHeatmapColor(count, maxCount),
      isCurrentYear: currentDate.getFullYear() === year
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return heatmapData;
}

function formatDateForHeatmap(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * 히트맵 렌더링
 */
export function renderHeatmap(container, heatmapData) {
  if (!container) return;
  
  container.innerHTML = '';
  
  // 주 단위로 그룹화
  const weeks = [];
  let currentWeek = [];
  
  heatmapData.forEach(day => {
    currentWeek.push(day);
    
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });
  
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }
  
  // 렌더링
  weeks.forEach(week => {
    const weekElement = document.createElement('div');
    weekElement.className = 'heatmap-week';
    
    week.forEach(day => {
      const dayElement = document.createElement('div');
      dayElement.className = 'heatmap-day';
      dayElement.style.backgroundColor = day.color;
      dayElement.title = `${day.date}: ${day.count}회`;
      dayElement.dataset.date = day.date;
      dayElement.dataset.count = day.count;
      
      weekElement.appendChild(dayElement);
    });
    
    container.appendChild(weekElement);
  });
}

