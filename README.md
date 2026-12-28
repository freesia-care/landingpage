# 프리지아 요양원 개원 전 랜딩페이지

`landing/preopen` 브랜치의 첫 화면은 개원 소식, 돌봄 철학, 방문과 입소에 관한 질문을 한 페이지에 담습니다. 정식 홈페이지와 직원 관리는 별도 `main` 브랜치에서 유지합니다. 이 버전에서는 기존 메뉴와 직원 관리 주소를 홈으로 임시 이동합니다.

## 로컬 실행

Node.js 26.8.1과 프로젝트 의존성이 준비된 환경에서 아래 명령으로 실행합니다.

```sh
npm run dev -- --hostname 127.0.0.1 --port 3001
```

- 랜딩페이지는 http://127.0.0.1:3001 에서 확인합니다.
- 정식 홈페이지는 기존 작업 폴더에서 http://127.0.0.1:3000 으로 실행합니다.
- `npm run typecheck`와 `npm test`로 타입과 상담 API를 검증합니다.

## 콘텐츠

개원 안내는 `app/page.tsx`, 디자인은 `app/preopen.module.css`, 공식 연락처와 주소는 `app/site.ts`에서 관리합니다. 꽃과 산책 장면은 AI 연출 이미지입니다. 실제 시설 및 입소자 사진은 사용하지 않았습니다.

## 입소상담

랜딩의 개원 안내에서 입소상담을 열거나 `/admission/consultation`으로 접속합니다. 개발 서버에서는 랜딩 전용 DB와 관리자 설정이 있으면 가상 정보로 접수를 시험할 수 있습니다. `/admin`에서 통화 희망 일시와 상세 내용을 확인하고 상담 완료 또는 대기로 변경합니다.

운영 접수에는 `SITE_URL`, `PREOPEN_DATABASE_URL`, `PREOPEN_ADMIN_PASSWORD`와 함께 `CONSULTATION_STORAGE=postgres`, 수집 주체 `CONSULTATION_CONTROLLER`, 보유 기간 `CONSULTATION_RETENTION`, 동의 버전 `CONSULTATION_CONSENT_VERSION`을 지정하고 `CONSULTATION_ENABLED=true`로 설정합니다. 건강정보가 포함된 신청은 `opening_consultations`에 저장됩니다. 상담 완료 시에도 기록은 보존되며 보유 기간에 따른 파기는 별도로 진행합니다.

## 개원 알림

알림 신청과 관리자 인증에는 PostgreSQL을 사용합니다. 별도 DB에 연결하는 `PREOPEN_DATABASE_URL`과 16자 이상의 독립 비밀번호 `PREOPEN_ADMIN_PASSWORD`를 로컬 환경에 설정합니다. 정식 홈페이지의 DB나 비밀번호를 공유하지 않습니다. 첫 접근 시 랜딩 관리용 테이블를 초기화하므로 테이블 생성 권한이 필요합니다. 연결 설정이 없으면 신청 폼과 로그인이 잠깁니다.

개발 모드는 localhost 또는 127.0.0.1에서 가상 번호로만 테스트합니다. `/admin`에 로그인하면 한국 시간 기준 신청 통계, 번호 검색, 발송 대기 목록 CSV 다운로드, 수동 발송 상태 변경, 신청 철회를 이용할 수 있습니다. 신청 철회는 전화번호와 해당 동의 기록을 삭제합니다. 실제 문자 발송과 보유 기간 만료에 따른 자동 파기는 구현하지 않았습니다.

운영 시 `SITE_URL`에는 경로와 끝 슬래시가 없는 HTTPS 원본을 사용합니다. 신청 접수는 수집 주체 `PREOPEN_CONTROLLER`, 보유 기간 `PREOPEN_RETENTION`, 동의 문구 버전 `PREOPEN_CONSENT_VERSION`을 설정하고 `PREOPEN_ENABLED=true`로 명시해야 열립니다. 동의 문구 변경 시 버전을 올립니다. 사이트 검색 공개는 `SITE_PUBLIC`과 실제 HTTPS `SITE_URL`이 모두 설정된 경우에만 활성화됩니다.

`node --experimental-strip-types --test tests/opening.test.ts`로 알림 기능을 검사합니다. PostgreSQL 통합 테스트에는 전용 테스트 DB의 `PREOPEN_TEST_DATABASE_URL`과 스키마 생성 권한이 필요합니다. 테스트는 무작위 스키마에서 실행한 뒤 전체 트랜잭션을 롤백합니다.
