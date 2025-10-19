// Export/Import Module - 데이터 가져오기/내보내기

import { exportData, importData } from './storage.js';

/**
 * JSON 파일로 내보내기
 */
export function exportToJSON() {
  try {
    const jsonData = exportData();
    const blob = new Blob([jsonData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `acorn-tracker-backup-${timestamp}.json`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return {
      success: true,
      filename
    };
  } catch (error) {
    console.error('Export failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * JSON 파일에서 가져오기
 */
export function importFromJSON(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('파일이 선택되지 않았습니다'));
      return;
    }
    
    if (file.type !== 'application/json') {
      reject(new Error('JSON 파일만 가져올 수 있습니다'));
      return;
    }
    
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const jsonString = e.target.result;
        const result = importData(jsonString);
        
        if (result.success) {
          resolve(result);
        } else {
          reject(new Error(result.error));
        }
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('파일을 읽을 수 없습니다'));
    };
    
    reader.readAsText(file);
  });
}

/**
 * CSV로 내보내기 (습관 목록)
 */
export function exportHabitsToCSV(habits) {
  try {
    let csv = '이름,설명,색상,아이콘,생성일,보관 여부\n';
    
    habits.forEach(habit => {
      const row = [
        escapeCSV(habit.name),
        escapeCSV(habit.description),
        habit.color,
        habit.icon,
        habit.createdAt,
        habit.archived ? '예' : '아니오'
      ];
      csv += row.join(',') + '\n';
    });
    
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `acorn-tracker-habits-${timestamp}.csv`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return {
      success: true,
      filename
    };
  } catch (error) {
    console.error('CSV export failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

function escapeCSV(str) {
  if (!str) return '';
  str = String(str);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

/**
 * 로그를 CSV로 내보내기
 */
export function exportLogsToCSV(habit, logs) {
  try {
    let csv = '날짜,습관,완료 여부\n';
    
    logs.forEach(date => {
      csv += `${date},${escapeCSV(habit.name)},완료\n`;
    });
    
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `${habit.name}-logs-${timestamp}.csv`;
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    return {
      success: true,
      filename
    };
  } catch (error) {
    console.error('CSV export failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 파일 선택 대화상자 열기
 */
export function openImportDialog(onImport) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'application/json';
  
  input.onchange = async (e) => {
    const file = e.target.files[0];
    
    if (file) {
      try {
        const result = await importFromJSON(file);
        onImport(result);
      } catch (error) {
        onImport({ success: false, error: error.message });
      }
    }
  };
  
  input.click();
}

/**
 * 데이터를 클립보드에 복사
 */
export async function copyDataToClipboard() {
  try {
    const jsonData = exportData();
    await navigator.clipboard.writeText(jsonData);
    return {
      success: true
    };
  } catch (error) {
    console.error('Copy to clipboard failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 클립보드에서 데이터 가져오기
 */
export async function pasteDataFromClipboard() {
  try {
    const jsonString = await navigator.clipboard.readText();
    const result = importData(jsonString);
    return result;
  } catch (error) {
    console.error('Paste from clipboard failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * 마크다운으로 습관 목록 내보내기
 */
export function exportToMarkdown(habits, logs) {
  let markdown = '# 🌰 Acorn Tracker - 습관 목록\n\n';
  markdown += `생성일: ${new Date().toLocaleDateString('ko-KR')}\n\n`;
  markdown += `총 습관 수: ${habits.length}\n\n`;
  markdown += '---\n\n';
  
  habits.forEach(habit => {
    markdown += `## ${habit.icon || '📌'} ${habit.name}\n\n`;
    
    if (habit.description) {
      markdown += `${habit.description}\n\n`;
    }
    
    const habitLogs = logs[habit.id] || [];
    markdown += `- 총 완료: ${habitLogs.length}회\n`;
    markdown += `- 생성일: ${new Date(habit.createdAt).toLocaleDateString('ko-KR')}\n`;
    
    if (habit.frequency) {
      const freqText = habit.frequency.type === 'daily' 
        ? '매일' 
        : `주 ${habit.frequency.count}회`;
      markdown += `- 목표: ${freqText}\n`;
    }
    
    if (habit.archived) {
      markdown += `- 상태: 보관됨\n`;
    }
    
    markdown += '\n';
  });
  
  const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `acorn-tracker-${timestamp}.md`;
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  return {
    success: true,
    filename
  };
}

/**
 * 통계를 텍스트로 내보내기
 */
export function exportStatsToText(habits, logs, stats) {
  let text = '=== Acorn Tracker 통계 ===\n\n';
  text += `생성일: ${new Date().toISOString()}\n\n`;
  text += `총 습관 수: ${habits.length}\n`;
  text += `활성 습관: ${habits.filter(h => !h.archived).length}\n`;
  text += `보관된 습관: ${habits.filter(h => h.archived).length}\n\n`;
  
  habits.forEach(habit => {
    const habitLogs = logs[habit.id] || [];
    const habitStats = stats[habit.id] || {};
    
    text += `\n${habit.name}\n`;
    text += '-'.repeat(habit.name.length + 2) + '\n';
    text += `총 완료: ${habitLogs.length}회\n`;
    text += `현재 스트릭: ${habitStats.currentStreak || 0}일\n`;
    text += `최고 스트릭: ${habitStats.bestStreak || 0}일\n`;
    text += `완료율: ${habitStats.completionRate || 0}%\n`;
  });
  
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const timestamp = new Date().toISOString().split('T')[0];
  const filename = `acorn-tracker-stats-${timestamp}.txt`;
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  
  return {
    success: true,
    filename
  };
}

