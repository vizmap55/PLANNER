# PLANNER

날짜별로 할 일을 계획하고 진행 상황을 한눈에 관리하는 **달력 + 칸반보드 스케줄 관리 앱**입니다.
프론트엔드부터 배포까지 풀스택 전 과정을 직접 만들어 보며 학습하는 프로젝트입니다.

## 주요 기능

- **월간 달력**: 로그인하면 이번 달 달력이 먼저 보입니다. 날짜마다 할 일을 2개까지 미리 보여 주고, 더 있으면 "+N개 더"로 알려 줍니다.
- **날짜 모달**: 달력에서 날짜를 누르면 작은 창이 열리고, 그 자리에서 할 일을 추가·수정·삭제하고 완료 체크를 할 수 있습니다.
- **날짜 페이지**: 그날의 할 일 목록과 4칸 칸반보드(할 일 / 진행 중 / 보류 / 완료)를 함께 봅니다.
- **드래그 앤 드롭**: 카드를 끌어서 원하는 칸, 원하는 위치에 놓습니다. 모바일에서는 길게 누른 뒤 끕니다.
- **완료 체크**: 체크하면 "완료" 칸으로 가고, 체크를 풀면 완료 전에 있던 칸으로 돌아갑니다.
- **세부 정보**: 시간(시작~끝), 우선순위(높음은 빨강, 낮음은 회색), 메모를 적을 수 있습니다.
- **계정**: 이메일로 회원가입·로그인하며, 내 할 일은 나만 볼 수 있습니다.

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프론트엔드 | React 19 + Vite 8 (JavaScript), React Router, dnd-kit, CSS |
| 백엔드 | Python 3.13 + FastAPI, SQLModel |
| 인증 | 비밀번호 해싱 (Argon2), JWT 토큰 |
| 데이터베이스 | SQLite (개발) / PostgreSQL on Neon (배포) |
| 배포 | Vercel (프론트) / Render (백엔드) / Neon (DB) |

## 폴더 구조

```
to_do_list/
├── backend/
│   ├── app/
│   │   └── routers/
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── context/
│   │   └── utils/
│   └── vercel.json
├── docs/
├── render.yaml
└── README.md
```

| 폴더 / 파일 | 설명 |
|---|---|
| `backend/app/` | FastAPI 서버: 설정, DB 표 정의, 로그인 보안, 상태·순서 규칙 |
| `backend/app/routers/` | API 주소별 처리 (`auth`, `todos`) |
| `frontend/src/pages/` | 화면 단위: 로그인, 회원가입, 달력, 날짜 페이지 |
| `frontend/src/components/` | 화면 조각: 모달, 칸반보드, 할 일 목록, 오류 알림 |
| `frontend/src/context/` | 로그인 상태와 할 일 데이터를 여러 화면이 함께 쓰는 곳 |
| `frontend/src/utils/` | API 호출, 날짜 계산, 입력 검사, 칸반 규칙 |
| `docs/` | 기획서, 설계서, 배포 안내서 |
| `render.yaml` | Render 배포 설정 |
| `frontend/vercel.json` | Vercel 배포 설정 |

## 내 컴퓨터에서 실행하기

필요한 것: Python 3.13, Node.js

### 1. 백엔드 (터미널 1)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python -c "import secrets; print(secrets.token_hex(32))"
```

- macOS / Linux 에서는 `.venv\Scripts\activate` 대신 `source .venv/bin/activate` 를 씁니다.
- 마지막 줄이 출력한 긴 글자를 `.env` 파일의 `SECRET_KEY=` 뒤에 붙여 넣습니다.

```powershell
python -m app.seed
fastapi dev app/main.py
```

- `python -m app.seed` 는 연습용 데이터를 넣습니다. 계정 `a@test.com` / 비밀번호 `password123` 으로 로그인할 수 있습니다. **실행할 때마다 내 컴퓨터의 DB를 지우고 새로 만듭니다.**
- 서버가 켜지면 http://127.0.0.1:8000/docs 에서 API 문서를 볼 수 있습니다.

### 2. 프론트엔드 (터미널 2)

```powershell
cd frontend
npm install
npm run dev
```

- http://localhost:5173 에 접속합니다.
- 백엔드 주소는 기본으로 `http://127.0.0.1:8000` 을 씁니다. 바꾸려면 `frontend/.env` 에 `VITE_API_URL` 을 적습니다. (`frontend/.env.example` 참고)

## API

| 메서드 | 주소 | 하는 일 | 로그인 필요 |
|---|---|---|---|
| GET | `/api/health` | 서버 상태 확인 | |
| GET | `/api/version` | 앱 이름과 버전 | |
| POST | `/api/auth/signup` | 회원가입 | |
| POST | `/api/auth/login` | 로그인 (토큰 발급) | |
| GET | `/api/auth/me` | 내 정보 | ✅ |
| GET | `/api/todos?from=&to=` | 기간 안의 할 일 목록 | ✅ |
| POST | `/api/todos` | 할 일 추가 | ✅ |
| PATCH | `/api/todos/{id}` | 할 일 수정 | ✅ |
| PATCH | `/api/todos/{id}/check` | 완료 체크 / 해제 | ✅ |
| PUT | `/api/todos/order` | 하루의 칸반 순서 저장 | ✅ |
| DELETE | `/api/todos/{id}` | 할 일 삭제 | ✅ |

로그인이 필요한 API는 `Authorization: Bearer <토큰>` 헤더를 붙여서 요청합니다. 자세한 명세는 [docs/02-design.md](docs/02-design.md) 에 있습니다.

## 배포

화면은 Vercel, 서버는 Render, 데이터베이스는 Neon 에 올립니다. 순서는 [docs/03-deploy.md](docs/03-deploy.md) 를 따라 하면 됩니다.
배포를 마친 뒤에는 `main` 브랜치에 push 할 때마다 Render 와 Vercel 이 자동으로 다시 배포합니다.

## 문서

| 문서 | 내용 |
|---|---|
| [docs/01-planning.md](docs/01-planning.md) | 1단계 기획서: 사용자 스토리, 기능 목록, 화면 흐름 |
| [docs/02-design.md](docs/02-design.md) | 2단계 설계서: DB 표, API 명세 |
| [docs/03-deploy.md](docs/03-deploy.md) | 6단계 배포 안내서: Neon + Render + Vercel |

## 진행 상황

- [x] 0단계: 개발 환경 세팅
- [x] 1단계: 기획 (사용자 스토리, 기능 목록, 화면 흐름)
- [x] 2단계: 설계 (DB 표, API 명세)
- [x] 3단계: 프론트엔드 (가짜 데이터로 화면 완성)
- [x] 4단계: 백엔드
  - [x] 4-1 서버와 첫 API
  - [x] 4-2 데이터베이스 (SQLModel)
  - [x] 4-3 할 일 CRUD API
  - [x] 4-4 완료 체크, 칸반 순서 API
  - [x] 4-5 회원가입 / 로그인 (비밀번호 해싱 + JWT)
  - [x] 4-6 할 일 API에 로그인 잠금
- [x] 5단계: 프론트 ↔ 백엔드 연동
- [ ] 6단계: 배포
  - [x] 배포 설정 파일, 배포 안내서
  - [ ] Neon + Render + Vercel 에 실제로 올리기
- [ ] 7단계: 기능 개선 (기획서의 "나중에" 항목)
  - [ ] 카드 안의 체크리스트
  - [ ] 할 일을 다른 날짜로 옮기기
  - [ ] 반복 일정
  - [ ] 여러 날에 걸친 일정
  - [ ] 검색
  - [ ] 다크 모드
