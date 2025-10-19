# 🌰 Acorn Activity Tracker

습관을 추적하고 일일 진행 상황을 명확하고 직관적으로 확인하세요. 목표를 향해 나아가는 동안 동기를 유지하고 일관성을 유지하세요.

## ✨ 주요 기능

- **타일형 그리드 트래킹**: 직관적인 타일 기반 그리드 차트로 진행 상황 모니터링
- **습관 커스터마이징**: 이름, 설명, 아이콘, 색상을 빠르고 쉽게 설정
- **연속 기록(스트릭)**: 습관을 얼마나 자주 완료하고 싶은지 설정하고 연속 기록이 증가하는 것을 확인
- **리마인더**: 지정된 시간에 알림을 받아 완료를 놓치지 마세요
- **여러 테마**: 다양한 테마 중에서 선택하고 다크/라이트 모드 전환
- **캘린더**: 과거 완료 기록을 빠르고 쉽게 관리
- **보관함**: 대시보드를 어지럽히지 않고 휴식이 필요한 습관을 보관
- **가져오기/내보내기**: 데이터를 파일로 내보내고 언제든지 복원
- **개인정보 보호**: 모든 데이터는 귀하의 것이며 브라우저에 저장됩니다

## 🚀 빠른 시작

### 5분 안에 시작하기

```bash
# 로컬 서버 실행
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

자세한 사용법은 [빠른 시작 가이드](QUICK_START.md)를 참조하세요.

### GitHub Pages로 배포

1. 이 저장소를 GitHub에 푸시
2. Settings > Pages로 이동
3. Source를 "Deploy from a branch" 선택
4. Branch를 "main"으로 선택하고 폴더를 "/ (root)" 선택
5. Save를 클릭하면 몇 분 후 사이트가 배포됩니다

### 로컬 개발

1. 저장소 클론
```bash
git clone <repository-url>
cd vibe-1129-acorn-activity-tracker-app-auto-release-p1
```

2. 간단한 HTTP 서버로 실행
```bash
# Python 3
python -m http.server 8000

# Node.js (http-server 필요)
npx http-server -p 8000
```

3. 브라우저에서 `http://localhost:8000` 열기

## 🛠 기술 스택

- **HTML5**: 시맨틱 마크업
- **CSS3**: 모던 스타일링, CSS Grid, Flexbox
- **Vanilla JavaScript**: ES Modules, 외부 프레임워크 없음
- **localStorage**: 클라이언트 측 데이터 저장
- **Service Worker**: PWA 오프라인 지원
- **Notification API**: 브라우저 알림

## 📁 프로젝트 구조

```
/
├── index.html              # 메인 HTML 파일
├── manifest.json           # PWA 매니페스트
├── sw.js                   # Service Worker
├── css/
│   └── styles.css          # 메인 스타일시트
├── js/
│   ├── app.js              # 메인 앱 엔트리포인트
│   ├── storage.js          # localStorage 관리
│   ├── habits.js           # 습관 관리 로직
│   ├── calendar.js         # 캘린더 기능
│   ├── stats.js            # 통계 및 스트릭 계산
│   ├── notifications.js    # 리마인더 기능
│   └── export-import.js    # 데이터 가져오기/내보내기
├── assets/
│   └── icons.svg           # SVG 아이콘 스프라이트
└── README.md
```

## 📊 데이터 모델

### Habit
```javascript
{
  id: string,           // UUID
  name: string,         // 습관 이름
  description: string,  // 설명
  color: string,        // 색상 코드
  icon: string,         // 아이콘 ID
  frequency: {
    type: 'daily' | 'weekly',
    count: number       // 주당 목표 횟수
  },
  reminders: [{
    time: string,       // HH:mm
    enabled: boolean
  }],
  createdAt: string,    // ISO 날짜
  archived: boolean
}
```

### Logs
```javascript
{
  [habitId]: [
    'YYYY-MM-DD',       // 완료한 날짜 배열
    ...
  ]
}
```

## 🎨 디자인 철학

- **모바일 우선**: 스마트폰에서 완벽하게 작동
- **접근성**: 키보드 탐색, 스크린 리더 지원
- **색약 친화**: 구분 가능한 색상 팔레트
- **직관적 UX**: 최소한의 클릭으로 작업 완료

## 📝 CHANGELOG

변경 사항은 [CHANGELOG.md](CHANGELOG.md)를 참조하세요.

## 📚 문서

- [빠른 시작 가이드](QUICK_START.md) - 5분 안에 시작하기
- [배포 가이드](DEPLOY.md) - GitHub Pages 배포 방법
- [기여 가이드](CONTRIBUTING.md) - 프로젝트 기여 방법
- [변경 이력](CHANGELOG.md) - 버전별 변경사항

## 🤝 기여하기

기여는 언제나 환영합니다! [기여 가이드](CONTRIBUTING.md)를 확인해주세요.

## 📄 라이선스

MIT License - 자유롭게 사용, 수정, 배포할 수 있습니다.

## ⭐ Star History

이 프로젝트가 도움이 되었다면 ⭐️를 눌러주세요!

## 🙏 크레딧

[HabitKit](https://www.habitkit.app/)에서 영감을 받아 제작되었습니다.

---

Made with ❤️ and ☕️

