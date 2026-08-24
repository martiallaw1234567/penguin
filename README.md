# PENGUINPOST

남극 킹조지섬에서 나의 펭귄을 키우고, 우연한 만남과 한 줄의 릴레이를 이어가는 slow SNS 게임입니다.

## 지금 들어간 것

- OpenStreetMap 기반 실제 남극 지도와 킹조지섬 주변을 걷는 펭귄 마커
- 지도 클릭 → 산책 신호 → 펭귄 이동 → 근접 만남 → 기록/릴레이로 이어지는 핵심 게임 루프
- 모바일 하단 탭과 단일 엽서 작성 시트로 웹·Android 동일 경험
- 한 줄 엽서 작성·로컬 저장되는 펭귄 이름·따뜻한 반응·답장 프리필
- `느린 만남 기록`, 이번 주 릴레이, 산책 에너지 등 재방문을 만드는 느린 소통 장치
- Instagram Story/Reddit 공유를 염두에 둔 공유 카드와 `#slowpenguin` 루프
- PWA manifest/service worker와 Capacitor Android 래퍼 설정
- GPT 이미지 생성으로 만든 실사풍 펭귄 컷아웃·남극 현장 사진·OG 공유 카드

## 실행

```bash
npm install
npm run dev
```

프로덕션 산출물은 아래 명령으로 확인합니다.

```bash
npm run build
npm run lint
```

`npm run build`는 Vinext SSR 산출물과 함께 `dist/client/index.html`을 만들어 Capacitor가 그대로 사용할 수 있는 웹 루트를 준비합니다.

## Android

Android Studio와 Android SDK가 설치된 환경에서 다음을 실행합니다.

```bash
npm run mobile:add       # 최초 1회: android/ 네이티브 프로젝트 생성
npm run mobile:sync      # 웹 빌드 후 Android 프로젝트 동기화
npm run mobile:open      # Android Studio 열기
```

현재 앱 데이터는 MVP 검증을 위해 브라우저 `localStorage`에 저장됩니다. 다음 단계에서 계정·동기화·실제 유저별 펭귄을 위해 인증과 D1 저장소를 붙입니다.

## 제품 루프

1. 남극 지도에서 산책 신호를 남긴다.
2. 나의 펭귄이 신호 주변을 천천히 걷는다.
3. 다른 펭귄과 가까워지면 한 줄이 만남 기록으로 남는다.
4. 엽서와 릴레이를 공유해 다음 펭귄을 초대한다.

## 지도와 이미지

- 지도 타일: OpenStreetMap 타일 서버를 사용하며 앱 화면에 attribution을 표시합니다.
- `public/penguin-realistic.png`: GPT 이미지 생성으로 만든 실사풍 투명 펭귄 컷아웃
- `public/antarctica-penguin-hero.png`: 남극 해빙 위를 걷는 실사풍 현장 사진
- `public/og.png`: GPT 이미지 생성으로 만든 16:9 소셜 공유 카드

## 다음 제품 단계

1. 로그인/익명 계정과 위치 프라이버시 반경(정확한 위치 대신 격자·반경 노출)
2. D1에 penguins, postcards, encounters, reactions, relay_threads 저장
3. 서버 tick으로 펭귄 이동·만남 판정, moderation/신고/차단 추가
4. 실제 만남 발생 시 Web Push와 앱 알림, 오프라인 큐/재전송
5. 친구 초대 링크와 공개 엽서 permalink, 공유용 9:16 이미지 다운로드

## GitHub 연결

이 디렉터리는 `martiallaw1234567/penguin` 저장소를 기준으로 관리합니다.

```bash
git remote add origin https://github.com/martiallaw1234567/penguin.git
git push -u origin main
```
