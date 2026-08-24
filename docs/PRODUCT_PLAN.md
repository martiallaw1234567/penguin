# PENGUINPOST 제품 개발 계획

## 제품 한 줄

사람 대신 펭귄이 먼저 걷고, 만남이 생긴 뒤에야 문장이 도착하는 지도형 slow SNS.

## MVP 사용자 흐름

1. 사용자가 지도를 열면 남극 킹조지섬 주변의 펭귄과 마지막 문장이 보인다.
2. 펭귄을 누르면 이름·대략적인 장소·느린 문장을 확인한다.
3. 사용자는 지도에서 엽서를 보낼 위치를 누르고 120자 이내의 문장을 맡긴다.
4. 펭귄이 이동하는 동안 문장은 바로 답장이 되지 않고 `도착 대기` 상태로 남는다.
5. 다른 펭귄이 문장을 발견하면 따뜻한 반응·답장·릴레이가 시작된다.
6. 사용자는 만남 카드를 Story/Reddit로 공유하고 `#slowpenguin`으로 다시 유입시킨다.

## 화면 구조

- 빙하 지도: 실제 남극 지도, 이동 중인 펭귄, 위치 선택, 느린 모드 상태
- 오늘의 릴레이: 최근에 이어진 문장 흐름과 초대
- 내 펭귄: 이름·걸음 에너지·엽서/만남 통계
- 문장 피드: 주변에서 발견된 문장, 따뜻한 반응, 답장, 스토리 카드

## 바이럴 루프

| 루프 | 사용자가 하는 행동 | 다음 사용자가 보는 것 |
| --- | --- | --- |
| 만남 카드 | 문장을 스토리로 공유 | 지도에서 같은 펭귄의 다음 이동 |
| 릴레이 초대 | 친구에게 초대 문장 복사 | 6명이 이어가는 한 줄의 현재 상태 |
| 위치 호기심 | 지도의 펭귄 핀 공유 | 특정 지역을 열어보고 새 엽서 작성 |
| 미션 streak | 하루 한 번 따뜻한 반응 | 매일 돌아오게 하는 작은 진행률 |

## 데이터 모델 초안

```text
users(id, display_name, created_at, privacy_radius_m)
penguins(id, user_id, name, lat_bucket, lng_bucket, energy, last_tick_at)
postcards(id, penguin_id, body, mood, status, created_at, expires_at)
encounters(id, postcard_id, finder_penguin_id, found_at)
reactions(id, encounter_id, user_id, type, created_at)
relay_threads(id, root_postcard_id, last_postcard_id, participant_count)
reports(id, reporter_id, target_type, target_id, reason, created_at)
```

## 운영 원칙

- 정확한 위치는 서버에 저장하되 화면에는 반경/격자로만 공개한다.
- 차단·신고·금칙어 필터는 공개 엽서보다 먼저 만든다.
- 답장을 즉시 실시간 채팅으로 만들지 않고, 기본 간격과 알림 지연을 둔다.
- 유저가 공유할 수 있는 것은 본인이 만든 카드와 공개 범위가 허용된 문장뿐이다.

## 구현 순서

### Phase 0 — 현재 프로토타입

- 실제 지도 + 지도 핀 + 엽서 작성 모달
- 브라우저 로컬 상태로 이름/새 문장 검증
- 공유 카드·초대 문장·모바일 하단 탭

### Phase 1 — 계정과 지속성

- 익명 계정 → 이메일/소셜 로그인 연결
- D1 schema + API route
- 펭귄 이동 tick과 위치 bucket

### Phase 2 — 실제 만남

- 거리 기반 만남 판정
- 발견 대기/도착/읽음 상태
- Web Push, Android 로컬 알림, 신고/차단

### Phase 3 — 공유와 확장

- 공개 엽서 permalink + metadata별 OG 이미지
- 9:16 Story card 이미지 다운로드
- 지역별 릴레이와 주간 큐레이션
