# 프리지아 요양원

미래복지요양센터의 공개 메뉴 구조를 프리지아의 개원 준비 상태에 맞게 구성한 반응형 홈페이지다. 상단 메뉴 다섯 그룹에서 요양원 소개, 입소 안내, 돌봄 서비스, 봉사와 후원, 소식과 자료를 제공한다.

## 로컬 실행

Node.js 26.8.1에서 검증한다. 설치된 의존성으로 다음 명령을 실행한다.

```sh
npm run dev -- --hostname 127.0.0.1
```

기존 단일 파일 `freesia.html`은 개편 전 랜딩 스냅샷이다. 현재 홈페이지의 홈은 http://localhost:3000, 직원 관리는 http://localhost:3000/staff 에서 열 수 있다. 빌드는 `npm run build`, 타입 검사는 `npm run typecheck`, 상담 API 테스트는 `npm test`를 사용한다.

## 직원 관리

직원 로그인 비밀번호는 로컬 전용 `.env.local`의 `FREESIA_STAFF_PASSWORD`에 저장한다. 새 환경에서 사용할 때는 16자 이상으로 설정한다. 기본 저장소는 `.freesia-data/content.sqlite`이며 `FREESIA_DATA_DIR`로 영속 디렉터리를 지정할 수 있다. 게시물·첨부·식단·공개 대기 명단이 이 저장소에 들어간다.

공지, 소식지, 월간계획, 자료실, 채용, 앨범을 게시한다. 날짜별 식단과 성별 대기 명단을 갱신한다. 홈의 공지·앨범·채용 링크는 게시한 자료에 연결된다.

## 기관 정보와 자료

메뉴는 `app/navigation.ts`, 기관 연락처와 공식 채널은 `app/site.ts`, 공개 안내 본문은 `app/[section]`에서 관리한다. 사용자 제공 PDF에서 추출한 로고는 `public/brand/`의 mark, kr, en, en-light PNG 파일이다. 라운지는 AI 공간 예시이며 실제 시설 사진은 기관 확인 후 교체한다. 비용·개원 날짜·운영 일정 등 기관 확인이 필요한 자료는 확정 전 상태로 안내한다.

상담 폼과 수신 API는 `.env.example`의 상담 관련 설정, 수신처, 동의 문구가 갖춰지면 활성화된다. 수신처가 같은 requestId로 성공을 확인해야 접수 완료로 표시한다. 검색 공개는 SITE_PUBLIC과 실제 HTTPS SITE_URL을 함께 설정할 때 활성화된다. 상세 원본 분석은 MIRAESC-SPEC.md에 있다.
