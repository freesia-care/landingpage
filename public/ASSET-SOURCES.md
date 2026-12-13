# 이미지 출처

## freesia-lounge-ai-v1.png (시설 소개용 예시)

- 생성: OpenAI 내장 image_gen 도구 / built-in 모드
- 날짜: 2026-11-17
- 1672×941 PNG. 프리지아 브랜드를 표현한 가상의 라운지이며 실제 시설 사진·조감도가 아닙니다.
- 화면과 alt에 AI 생성 및 실제 시설 아님을 명시합니다.
- 프로젝트에 복사했으며 원본과 이전 Unsplash 사진도 보존합니다.
- Next.js Image가 화면 크기별 최적화를 제공합니다.

### 최종 생성 프롬프트

```text
Use case: photorealistic-natural.
Asset type: wide website hero background for Freesia, a Korean premium senior care residence preparing to open. This is an imagined brand concept, not documentation of an existing facility.
Primary request: Create one exceptionally refined, photorealistic architectural interior photograph of a warm, dignified communal lounge with a quiet garden view. Premium yet approachable residential hospitality, serene and lived-in without people.
Scene: a spacious Korean contemporary lounge, floor-to-ceiling windows on the right showing a small leafy courtyard, pale oak floor and cabinetry, ivory plaster walls, comfortable upholstered armchairs with supportive arms, one deep olive sofa, low round wooden tables, a few restrained yellow freesia flowers in a ceramic vase. Clear wide circulation paths, level floor, softened furniture edges. No hospital equipment.
Composition: landscape 16:9, architectural camera at eye level, natural straight verticals. Most furniture and the garden on the middle and right. The left 40 percent should be calm shaded warm wall and a subtle plant silhouette, low visual complexity and darker midtones suitable for white Korean website headline overlay. Preserve a pleasing center crop for narrow mobile screens. Room details, floor, and furniture remain visible rather than giant empty ceiling. Full bleed image.
Lighting: believable soft morning sunlight, delicate shadows, warm natural materials, quiet luxury, filmic editorial architectural photography. Balanced exposure, no dramatic gold cast, no artificial glow.
Palette: warm ivory, deep muted olive green, warm brown oak, tiny yellow accent.
Text: none. No words, no signage, no logo, no watermark, no borders. Do not reproduce a known care facility or real brand interior. Avoid marble excess, chandeliers, clinical whiteness, futuristic decor, fisheye, people, hospital beds, inaccessible steps.
```

아래 Unsplash 이미지는 이전 히어로이며 현재 화면에서 사용하지 않습니다.


## interior-reference.jpg

- 사진: Cozy living room with neutral tones and natural light
- 작가: EZcurtain Life
- 원본 페이지: https://unsplash.com/photos/cozy-living-room-with-neutral-tones-and-natural-light-srzKmNLovaQ
- 이미지: https://images.unsplash.com/photo-1754613389158-3b13a051a81a
- 사용 조건: 원본 페이지에서 Free to use under the Unsplash License 확인 (2026-11-17)
- 용도: 개원 전 디자인의 분위기 참고 이미지. 프리지아 실제 시설 사진이 아님.
- 화면과 alt에 실제 시설이 아님을 명시했으며 출처 링크를 제공합니다.
- 2000px, JPEG, 약 556KB. 승인된 실제 시설 이미지가 확보되면 교체합니다.

## freesia.svg

이 프로젝트에서 제작한 식물 모티프 브랜드 일러스트. 실제 시설·조감도가 아닙니다.

## 제공된 로고·CI (2026-11-23)

- `brand/freesia-logo.png`: 사용자가 첨부한 `logo_eng_a3_txt.png` (2048×686), 헤더·푸터.
- `brand/freesia-ci.png`: 사용자가 첨부한 `logo_프리지아 시니어 리빙.png` (1254×1254), 브랜드 소개.
- 원본을 그대로 복사했으며 이미지 생성·색상 변경·배경 제거를 하지 않았습니다. 흰 여백은 CSS 프레임으로만 처리합니다.
- 기본색: 올리브 #414C35, 골드 #BA995C.

## 이전 홈페이지 (2026-11-27)

사용자가 지정한 투명 PNG 원본 FREESIA_01_top_left_flower_transparent_3200.png를 brand/freesia-flower.png에 복사했다. 이전 로고와 아이콘은 이 꽃 심벌을 사용했다. 당시 색상은 그린 #006241, 옐로우 #F4CD42, 잎 연두 #9BCB54이다.

## 프리지아 음성 홈페이지 (2026-12-13)

- 01. 수정본.pdf 2~4쪽에서 집과 꽃 심벌(mark.png), 국문(kr.png), 영문(en.png)을 추출했다. PDF 지정색은 #263522와 #FFDF00이다. 어두운 사진 위에는 초록 부분만 흰색으로 바꾼 en-light.png를 쓴다.
- walk.webp와 bloom.webp는 OpenAI image_gen으로 만든 모녀의 산책 장면과 프리지아 꽃 이미지다. 실제 입소자나 시설을 촬영한 사진이 아니다.
