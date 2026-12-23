# 6단계: 배포 안내서 (Neon + Render + Vercel)

> 내 컴퓨터에서만 돌던 PLANNER를 **인터넷 주소로 누구나 접속할 수 있게** 올리는 순서입니다.
> 세 서비스 모두 무료 플랜으로 진행합니다. 화면의 버튼 이름은 서비스가 바뀌면서 조금 다를 수 있으니, 비슷한 이름을 찾아 누르면 됩니다.

---

## 0. 전체 그림

```
              화면 파일(HTML/JS/CSS)
 [브라우저] <──────────────────────── Vercel   (frontend 폴더를 빌드해서 올림)
     │
     │ API 요청 (로그인, 할 일 읽기/쓰기)
     ▼
   Render  (backend 폴더의 FastAPI 서버)  ──SQL──>  Neon  (PostgreSQL 데이터베이스)
```

| 서비스 | 맡는 일 | 개발 때 대신하던 것 |
|---|---|---|
| **Neon** | 데이터를 영구 저장하는 PostgreSQL | `backend/planner.db` (SQLite 파일) |
| **Render** | FastAPI 서버를 24시간 켜 둠 | `fastapi dev app/main.py` |
| **Vercel** | React 화면 파일을 나눠 줌 | `npm run dev` |

### 순서가 중요한 이유
- Vercel은 빌드할 때 **Render 주소**(`VITE_API_URL`)가 필요합니다.
- Render는 **Vercel 주소**(`CORS_ORIGINS`)를 알아야 그 주소에서 온 요청을 받아 줍니다.
- 서로의 주소가 필요하므로 **Neon → Render(임시 설정) → Vercel → Render(진짜 설정)** 순서로 갑니다.

### 메모장 준비
진행하면서 아래 세 줄을 채워 둡니다. **1번은 비밀번호가 들어 있으니 GitHub, 채팅, 캡처 어디에도 올리지 마세요.**
```
1. Neon 연결 주소 (비밀) : postgresql://...
2. Render 주소          : https://planner-api-....onrender.com
3. Vercel 주소          : https://....vercel.app
```

---

## 1. 준비: 코드가 GitHub에 올라가 있는지 확인

Render와 Vercel은 **내 컴퓨터가 아니라 GitHub에 있는 코드**를 가져가서 배포합니다.

- [ ] https://github.com/vizmap55/PLANNER 에 들어가서 맨 위 폴더에 `render.yaml` 이 보인다.
- [ ] `frontend` 폴더 안에 `vercel.json` 이 보인다.
- [ ] `backend/.env` 는 **보이지 않는다** (비밀 파일이라 올라가면 안 됩니다).

---

## 2. Neon: 데이터베이스 만들기

1. https://neon.com 에 들어가서 **Sign up** → GitHub 계정으로 가입합니다.
2. 첫 프로젝트 만들기 화면이 나오면:
   - **Project name**: `planner`
   - **Postgres version**: 기본값 그대로
   - **Region**: `AWS Asia Pacific (Singapore)` ← Render 서버와 같은 지역이라 빠릅니다.
   - **Create project** 클릭
3. 프로젝트 대시보드에서 **Connect** 버튼을 누릅니다.
4. 연결 창에서
   - **Connection pooling** 이 켜져 있는지 확인합니다. 주소의 호스트 부분에 `-pooler` 가 들어 있으면 맞습니다.
   - 주소 형태: `postgresql://neondb_owner:비밀번호@ep-...-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`
   - 복사 버튼으로 **주소 전체**를 복사해 메모장 1번에 붙여 넣습니다. (비밀번호가 `****` 로 가려져 있으면 보이게 한 뒤 복사)

> 표는 만들지 않아도 됩니다. 서버가 처음 켜질 때 `create_db_and_tables()` 가 users, todos 표를 자동으로 만듭니다.

---

## 3. Render: 백엔드 서버 올리기 (1차)

1. https://render.com 에 들어가서 **Get Started** → GitHub 계정으로 가입합니다.
2. 대시보드 오른쪽 위 **New +** → **Blueprint** 를 고릅니다.
   - Blueprint = 저장소의 `render.yaml` 설계도를 읽어서 서버를 자동으로 만들어 주는 기능입니다.
3. GitHub 연결 화면이 나오면 Render에 저장소 접근을 허락합니다.
   - **Only select repositories** → `PLANNER` 만 고르는 것을 추천합니다.
4. 저장소 목록에서 `vizmap55/PLANNER` 옆 **Connect** 를 누릅니다.
5. Blueprint 설정 화면:
   - **Blueprint Name**: `planner` (아무 이름이나 됩니다)
   - **Branch**: `main`
   - 아래에 `planner-api` (Free, Singapore) 서비스가 보이면 설계도를 잘 읽은 것입니다.
6. 직접 넣어야 하는 값 두 개를 입력합니다.

   | 이름 | 넣을 값 |
   |---|---|
   | `DATABASE_URL` | 메모장 1번 Neon 주소 |
   | `CORS_ORIGINS` | 일단 `http://localhost:5173` (5단계에서 진짜 주소로 바꿉니다) |

   - `SECRET_KEY` 는 입력칸이 없어도 정상입니다. `render.yaml` 에 `generateValue: true` 라고 써 두어서 Render가 무작위 비밀 키를 만들어 넣습니다.
   - `PYTHON_VERSION` 은 `3.13.12` 로 정해져 있습니다. 내 컴퓨터의 `.venv` 와 같은 버전이라 "내 컴퓨터에선 됐는데 서버에선 안 돼요"를 줄여 줍니다.
7. **Deploy Blueprint** (또는 **Apply**) 를 누릅니다.
8. `planner-api` 서비스를 눌러 **Logs** 를 봅니다.
   - `pip install -r requirements.txt` (설치) → `fastapi run ...` (실행) 순서로 글자가 올라갑니다.
   - 몇 분 뒤 `Your service is live` 가 보이면 성공입니다.
9. 서비스 화면 위쪽의 주소(`https://planner-api-....onrender.com`)를 메모장 2번에 적습니다.
   - `planner-api` 라는 이름을 다른 사람이 이미 쓰고 있으면 뒤에 글자가 더 붙습니다. 화면에 보이는 주소를 그대로 쓰세요.
10. 브라우저에서 확인합니다.
    - `Render주소/api/health` → `{"status":"ok"}` 가 보이면 서버가 켜진 것입니다.
    - `Render주소/docs` → 개발 때 보던 API 문서 화면이 나옵니다.

---

## 4. Vercel: 프론트엔드 올리기

1. https://vercel.com 에 들어가서 **Sign Up** → **Hobby** (무료) → GitHub 계정으로 가입합니다.
2. 대시보드에서 **Add New…** → **Project** 를 고릅니다.
3. **Import Git Repository** 목록에서 `PLANNER` 옆 **Import** 를 누릅니다. (목록에 없으면 GitHub 접근 허락 버튼을 먼저 누릅니다)
4. **Configure Project** 화면에서 세 가지를 맞춥니다.
   - **Root Directory**: **Edit** → `frontend` 폴더 선택 → **Continue**
     - 저장소 맨 위에는 `backend` 와 `frontend` 가 같이 있어서, React가 있는 폴더를 알려 줘야 합니다.
   - **Framework Preset**: `Vite` 로 자동 선택되는지 확인합니다. (Build Command `npm run build`, Output Directory `dist` 는 기본값 그대로)
   - **Environment Variables** 를 펼쳐서 하나 추가합니다.

     | Key | Value |
     |---|---|
     | `VITE_API_URL` | 메모장 2번 Render 주소 |

5. **Deploy** 를 누르고 1~2분 기다립니다. 축하 화면이 나오면 성공입니다.
6. 프로젝트 화면의 **Domains** 에 보이는 주소(`https://....vercel.app`)를 메모장 3번에 적습니다.
   - 배포할 때마다 생기는 긴 주소(중간에 무작위 글자가 섞인 것)가 아니라, **Domains 에 적힌 짧은 주소**를 쓰세요. 사람들이 접속할 주소가 이것입니다.

> 이 시점에 Vercel 주소로 들어가면 화면은 보이지만 로그인은 실패합니다. Render가 아직 Vercel 주소를 모르기 때문입니다. 다음 단계에서 고칩니다.

---

## 5. Render: CORS 주소 진짜로 바꾸기 (2차)

1. Render 대시보드 → `planner-api` → 왼쪽 메뉴 **Environment**
2. `CORS_ORIGINS` 옆 **Edit** → 값을 메모장 3번 Vercel 주소로 바꿉니다.
   - 예: `https://planner-abc.vercel.app`
   - `https://` 까지 넣습니다. 끝의 `/` 는 있어도 서버가 알아서 떼어 냅니다.
   - 주소를 여러 개 허락하려면 쉼표로 잇습니다: `https://a.vercel.app,https://b.vercel.app`
3. **Save Changes** 를 누릅니다. 저장 방식 선택이 나오면 **Save and deploy** 를 고릅니다.
4. Logs 에서 다시 `Your service is live` 가 나올 때까지 기다립니다.

---

## 6. 최종 확인

Vercel 주소로 접속해서 아래를 차례로 해 봅니다.

- [ ] **회원가입** 을 합니다. 배포한 데이터베이스는 **비어 있어서** 연습용 계정 `a@test.com` 은 없습니다. 내 이메일로 새로 가입하세요.
- [ ] 로그인하면 달력이 나온다.
- [ ] 오늘 날짜를 눌러 할 일을 추가한다.
- [ ] **새로고침(F5)** 해도 할 일이 그대로 있다. → Neon에 저장된 것입니다.
- [ ] 날짜 상세 페이지(`/day/...`)에서 새로고침해도 404가 나지 않는다. → `vercel.json` 이 하는 일입니다.
- [ ] 칸반 카드를 끌어서 옮기고, 새로고침해도 옮긴 자리에 있다.
- [ ] 휴대폰으로 같은 주소에 접속해 로그인하면 같은 할 일이 보인다.

처음 접속이 1분 가까이 걸릴 수 있습니다. 그동안 화면에 "서버가 잠들어 있었다면 깨어나는 데 1분쯤 걸릴 수 있어요." 가 뜨는데, 정상입니다. (아래 7번 참고)

---

## 7. 무료 플랜이라서 생기는 일

| 서비스 | 일어나는 일 | 영향 |
|---|---|---|
| Render | 15분 동안 요청이 없으면 서버가 **잠듭니다** | 다음 첫 요청이 깨우는 데 1분쯤 걸림. 그 뒤로는 빠름 |
| Render | 무료 사용 시간이 한 달 750시간 | 서버 1개를 한 달 내내 켜도 남는 양 |
| Neon | 5분 동안 쿼리가 없으면 컴퓨트가 **쉬고**, 다음 쿼리에 **자동으로** 깨어납니다 | 첫 요청이 조금 느릴 수 있음. 데이터는 그대로 |
| Vercel | 정적 파일이라 잠들지 않습니다 | 화면은 항상 바로 뜸 |

---

## 8. 앞으로 코드를 고치면

`main` 브랜치에 **push** 하면 Render와 Vercel이 **둘 다 알아서 다시 배포**합니다.
(`render.yaml` 의 `autoDeployTrigger: commit` 과 Vercel의 기본 설정 덕분입니다.)

```
코드 수정 → git add → git commit → git push
                                      ├─> Render: 백엔드 다시 빌드 (몇 분)
                                      └─> Vercel: 프론트 다시 빌드 (1~2분)
```

개발할 때는 지금처럼 SQLite + `fastapi dev` + `npm run dev` 를 그대로 씁니다. 내 컴퓨터의 `.env` 는 배포와 상관없습니다.

---

## 9. 문제가 생기면

| 증상 | 원인 | 해결 |
|---|---|---|
| 로그인하면 "서버에 연결할 수 없습니다" | ① 서버가 깨어나는 중 ② CORS 주소 불일치 ③ `VITE_API_URL` 오타 | ① 1분 기다렸다 다시 시도. ② F12 → Console 에 빨간 `CORS` 글자가 있으면 Render `CORS_ORIGINS` 가 브라우저 주소창의 주소와 **글자 하나까지** 같은지 확인 (`https`, 오타, `.vercel.app`). ③ Vercel Settings → Environment Variables 확인 |
| Vercel `VITE_API_URL` 을 고쳤는데 그대로 | `VITE_` 값은 **빌드할 때 파일 안에 새겨집니다** | Vercel → **Deployments** → 맨 위 배포의 **⋯** → **Redeploy** |
| `/day/...` 에서 새로고침하면 404 | `vercel.json` 을 못 찾음 | `frontend/vercel.json` 이 GitHub에 있는지, Root Directory 가 `frontend` 인지 확인 |
| Render 배포 실패, 로그에 `secret_key` 와 `Field required` | `SECRET_KEY` 가 비어 있음 | Environment 에서 `SECRET_KEY` 가 있는지 확인. 없으면 **Generate** 로 만들거나 긴 무작위 값을 넣기 |
| 로그에 `password authentication failed` 또는 `could not translate host name` | `DATABASE_URL` 이 틀림 | Neon 에서 주소를 다시 복사해 Render `DATABASE_URL` 에 통째로 붙여 넣기 (앞뒤 공백 주의) |
| 로그에 `ModuleNotFoundError` | 패키지가 `requirements.txt` 에 없음 | 내 컴퓨터에서 쓰는 패키지를 `requirements.txt` 에 추가하고 push |
| 갑자기 모두 로그아웃됨 | `SECRET_KEY` 를 바꾸면 기존 토큰이 전부 무효 | 정상 동작. 다시 로그인하면 됨 |

### 비밀이 새어 나갔다면
- **Neon 주소**를 어딘가에 올려 버렸다면: Neon → **Roles** 에서 비밀번호를 재설정(Reset password)하고, 새 주소를 Render `DATABASE_URL` 에 다시 넣습니다.
- **SECRET_KEY** 가 새어 나갔다면: Render Environment 에서 새 값으로 바꿉니다. (모두 한 번 로그아웃됩니다)

---

## 10. 넣은 값 한눈에 보기

| 어디에 | 이름 | 값 | 누가 |
|---|---|---|---|
| Render | `DATABASE_URL` | Neon 연결 주소 (비밀) | 직접 입력 |
| Render | `SECRET_KEY` | 무작위 비밀 키 | Render 자동 생성 |
| Render | `CORS_ORIGINS` | Vercel 주소 | 직접 입력 |
| Render | `PYTHON_VERSION` | `3.13.12` | `render.yaml` |
| Vercel | `VITE_API_URL` | Render 주소 | 직접 입력 |
