# 쉬어 🌙 — PWA 배포 가이드

## 파일 구조
```
sueo-pwa/
├── index.html          ← 앱 본체
├── manifest.json       ← PWA 설정
├── sw.js               ← Service Worker (오프라인 캐시)
├── icons/
│   ├── icon-72x72.png
│   ├── icon-96x96.png
│   ├── icon-128x128.png
│   ├── icon-144x144.png
│   ├── icon-152x152.png
│   ├── icon-192x192.png
│   ├── icon-384x384.png
│   ├── icon-512x512.png
│   ├── icon-maskable-192x192.png
│   └── icon-maskable-512x512.png
└── README.md
```

---

## 배포 방법 (3가지)

### 방법 1: GitHub Pages (무료, 추천) ⭐

1. GitHub 계정 만들기 → github.com
2. 새 저장소 생성 (예: `sueo-app`)
3. 이 폴더의 모든 파일을 업로드
4. Settings → Pages → Branch: main → Save
5. `https://[사용자명].github.io/sueo-app/` 으로 접속 완료

> 📱 안드로이드 크롬에서 접속 → 주소창 오른쪽 메뉴 → "홈 화면에 추가" → 앱 설치 완료

---

### 방법 2: Netlify (무료, 가장 쉬움)

1. netlify.com 접속 → 회원가입
2. 대시보드에서 sueo-pwa 폴더를 드래그 앤 드롭
3. 자동 배포 → `https://랜덤이름.netlify.app` 주소 생성
4. (선택) 도메인 설정 가능

---

### 방법 3: 로컬에서 테스트

터미널에서 sueo-pwa 폴더 안:
```bash
# Python 있을 경우
python3 -m http.server 8080

# Node.js 있을 경우
npx serve .
```
→ `http://localhost:8080` 접속

> ⚠️ Service Worker는 HTTPS 또는 localhost에서만 동작합니다.
> 로컬 파일을 file:// 로 열면 SW가 등록되지 않습니다.

---

## 안드로이드 설치 방법

1. 크롬으로 배포된 URL 접속
2. **자동 설치 배너**가 하단에 뜸 → "설치" 탭
3. 또는: 크롬 메뉴(⋮) → "홈 화면에 추가" → "추가"
4. 홈 화면에 🌙 아이콘 생성 → 탭하면 전체화면으로 실행

---

## PWA 기능 목록

| 기능 | 지원 여부 |
|------|-----------|
| 오프라인 동작 | ✅ Service Worker 캐시 |
| 홈 화면 설치 | ✅ manifest.json |
| 전체화면 실행 | ✅ display: standalone |
| 앱 아이콘 | ✅ 10종 사이즈 |
| 스플래시 화면 | ✅ background_color |
| 상태 유지 | ✅ localStorage 자동 저장 |
| 딥링크 (모드 바로 시작) | ✅ ?mode=self / pomo / flow |
| 앱 업데이트 알림 | ✅ SW updatefound 이벤트 |
| 마스크 아이콘 (안드로이드) | ✅ purpose: maskable |
| iOS Safari 지원 | ✅ apple-mobile-web-app-capable |

---

## 딥링크 사용법

앱 아이콘 길게 누르면 바로가기 메뉴:
- **자율 휴식 시작** → `?mode=self`
- **뽀모도로 시작** → `?mode=pomo`
- **플로우타임 시작** → `?mode=flow`

---

## Google Play 스토어 등록 (선택)

PWA를 Play 스토어에 올리려면 Trusted Web Activity (TWA) 방식 사용:
```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://[배포URL]/manifest.json
bubblewrap build
```
→ .apk 생성 → Play Console에 업로드

---

Made with 🌙 by 수석교사 최연호
