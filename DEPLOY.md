# 배포 가이드

## GitHub Pages 배포 (자동)

### 1단계: GitHub 저장소 생성

1. GitHub에서 새 저장소 생성
2. 로컬 프로젝트를 Git 저장소로 초기화:

```bash
cd vibe-1129-acorn-activity-tracker-app-auto-release-p1
git init
git add .
git commit -m "Initial commit: Acorn Activity Tracker v1.0.0"
```

3. 원격 저장소 연결 및 푸시:

```bash
git remote add origin https://github.com/YOUR_USERNAME/acorn-tracker.git
git branch -M main
git push -u origin main
```

### 2단계: GitHub Pages 활성화

1. 저장소의 **Settings** 탭으로 이동
2. 왼쪽 메뉴에서 **Pages** 선택
3. **Source**에서:
   - **Deploy from a branch** 선택
   - Branch: `main`
   - Folder: `/ (root)`
4. **Save** 클릭

### 3단계: GitHub Actions 권한 설정

1. **Settings** > **Actions** > **General**로 이동
2. **Workflow permissions**에서:
   - "Read and write permissions" 선택
   - "Allow GitHub Actions to create and approve pull requests" 체크
3. **Save** 클릭

### 4단계: 배포 확인

- 몇 분 후 `https://YOUR_USERNAME.github.io/acorn-tracker/`에서 앱 확인
- Actions 탭에서 배포 상태 확인 가능

---

## 수동 배포

GitHub Actions를 사용하지 않으려면:

1. **Settings** > **Pages**로 이동
2. Source를 "Deploy from a branch"로 설정
3. Branch: `main`, Folder: `/ (root)`
4. 푸시할 때마다 자동 배포됨

---

## PWA 아이콘 설정

현재 placeholder PNG 파일을 실제 아이콘으로 교체하세요:

### 방법 1: 온라인 도구 사용

1. [RealFaviconGenerator](https://realfavicongenerator.net/) 방문
2. 로고 이미지 업로드 (최소 512x512 PNG)
3. PWA 아이콘 생성
4. 다운로드한 파일을 `assets/` 폴더에 복사:
   - `icon-192.png`
   - `icon-512.png`

### 방법 2: 직접 생성

도구 (Photoshop, GIMP, Figma 등)를 사용해 다음 크기로 생성:
- 192x192px → `assets/icon-192.png`
- 512x512px → `assets/icon-512.png`

**디자인 팁**:
- 간단하고 인식 가능한 디자인
- 투명 배경 또는 단색 배경
- 중요한 요소는 중앙에 배치
- Safe area: 중앙 80% 영역 사용

---

## 커스텀 도메인 설정 (선택사항)

1. 도메인 제공업체에서 DNS 설정:
   ```
   Type: A
   Name: @
   Value: 185.199.108.153
         185.199.109.153
         185.199.110.153
         185.199.111.153
   ```

2. 또는 CNAME 레코드:
   ```
   Type: CNAME
   Name: www
   Value: YOUR_USERNAME.github.io
   ```

3. 저장소 루트에 `CNAME` 파일 생성:
   ```
   your-domain.com
   ```

4. GitHub Pages 설정에서 Custom domain 입력

---

## HTTPS 설정

GitHub Pages는 자동으로 HTTPS를 제공합니다:

1. **Settings** > **Pages**로 이동
2. **Enforce HTTPS** 체크박스 활성화
3. SSL 인증서가 자동으로 발급됨 (몇 분 소요)

---

## 환경별 설정

### 개발 환경

```bash
# 로컬 서버 실행
python3 -m http.server 8000
# 또는
npx http-server -p 8000

# 브라우저에서 열기
open http://localhost:8000
```

### 프로덕션 환경

- GitHub Pages는 정적 파일을 CDN을 통해 제공
- Service Worker가 오프라인 캐싱 제공
- PWA로 설치 가능

---

## 성능 최적화

### 1. 이미지 최적화
- PNG 파일을 [TinyPNG](https://tinypng.com/)로 압축
- WebP 포맷 사용 고려

### 2. 캐싱 전략
- Service Worker가 자동으로 캐싱 처리
- 버전 업데이트 시 `sw.js`의 `CACHE_NAME` 변경

### 3. 번들링 (선택사항)
현재는 ES Modules를 사용하지만, 더 나은 성능을 원한다면:
```bash
npm install -D vite
# vite.config.js 설정 후
npm run build
```

---

## 모니터링

### Lighthouse 점수 확인

```bash
npm install -g lighthouse
lighthouse https://YOUR_USERNAME.github.io/acorn-tracker/ --view
```

### Google Search Console 등록

1. [Google Search Console](https://search.google.com/search-console) 방문
2. 사이트 추가
3. 소유권 확인
4. 색인 생성 요청

---

## 문제 해결

### 앱이 로드되지 않음
- 브라우저 콘솔에서 오류 확인
- Service Worker 캐시 삭제: DevTools > Application > Clear storage

### PWA 설치 배너가 나타나지 않음
- HTTPS 사용 확인
- `manifest.json` 유효성 검사
- Service Worker 등록 확인

### 리마인더가 작동하지 않음
- 브라우저 알림 권한 확인
- HTTPS 환경에서만 작동
- 백그라운드 알림은 일부 브라우저에서 제한적

### GitHub Actions 실패
- Repository Settings > Actions > General에서 권한 확인
- Workflow 파일의 YAML 문법 검사

---

## 추가 리소스

- [GitHub Pages 문서](https://docs.github.com/en/pages)
- [PWA 가이드](https://web.dev/progressive-web-apps/)
- [Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)

---

배포 관련 질문이 있으시면 [Issues](../../issues)에 문의해주세요!

