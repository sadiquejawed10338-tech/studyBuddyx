# StudyBuddy AI

A full-stack AI study assistant built for the Dhasu-Coder hackathon. Students register, chat with Gemini (history saved in MySQL), and turn pasted notes into multiple-choice quizzes.

**Stack:** Java 21 · Spring Boot 3.3 · Spring Security (JWT) · Spring Data JPA · MySQL · Bucket4j · React 18 · Vite · Tailwind CSS

```
React (Vite) ──Bearer JWT──▶ Spring Boot API ──x-goog-api-key──▶ Gemini API
                                   │
                                 MySQL
```
The browser never talks to Gemini. The API key exists only in a backend environment variable and is read only by `GeminiService`.

## Prerequisites
- JDK 21 (or edit `java.version` in `backend/pom.xml` to 17) and Maven 3.9+
- Node.js 18+
- MySQL 8 (or Docker, see below)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com) (free tier)

## Setup

### 1. Database
Either use your own MySQL, or start one with Docker:
```bash
docker compose up -d
```
The schema is created automatically on first run (reference copy in `database/schema.sql`).

### 2. Backend
```bash
cd backend
cp .env.example .env      # then fill in the values
mvn spring-boot:run
```
The API starts on `http://localhost:8080`. `.env` is loaded automatically when you run from the `backend/` folder. You can also export the same variables in your shell.

| Variable | Meaning |
|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | MySQL connection |
| `JWT_SECRET` | Random string, **32+ characters** (the app refuses to start otherwise) |
| `GEMINI_API_KEY` | Key from Google AI Studio |
| `GEMINI_MODEL` | A model available on your free tier, e.g. `gemini-2.5-flash` (check AI Studio) |
| `ALLOWED_ORIGIN` | Frontend origin for CORS (default `http://localhost:5173`) |

Run tests: `mvn test`

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

## API

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | no | Create account, returns JWT |
| POST | `/api/auth/login` | no | Log in, returns JWT |
| GET | `/api/users/me` | yes | Current user |
| POST | `/api/chat` | yes | Send a message (`conversationId` null = new chat) |
| GET | `/api/chat/conversations` | yes | List own conversations |
| GET | `/api/chat/conversations/{id}` | yes | Messages of one conversation |
| DELETE | `/api/chat/conversations/{id}` | yes | Delete a conversation |
| POST | `/api/quiz` | yes | Generate quiz questions from notes |

Errors always have the shape `{ "status": 400, "message": "..." }`.

## Project structure
```
backend/src/main/java/com/sadique/studybuddy/
  config/       SecurityConfig, GeminiProperties
  controller/   thin HTTP layer (Auth, User, Chat, Quiz)
  service/      business logic (AuthService, ChatService, QuizService, GeminiService)
  repository/   Spring Data JPA interfaces
  entity/       User, Conversation, Message, Role
  dto/          request/response records with validation
  security/     JwtService, JwtAuthFilter, RateLimitFilter
  exception/    custom exceptions + GlobalExceptionHandler
frontend/src/
  api/ components/ context/ hooks/ pages/ routes/
```
Flow: Controller → Service → Repository. Entities never leave the service layer; controllers return DTOs.

## Database schema
`users (1) ─── (N) conversations (1) ─── (N) messages`. See `database/schema.sql`.

## Security checklist
| Area | Implementation |
|---|---|
| API key protection | Env var only, bound via `@ConfigurationProperties` with `@NotBlank` (fail-fast); sent in a header from `GeminiService`; never in frontend code, responses or logs; `.env` is git-ignored |
| Input validation | `@Valid` DTOs: required fields, email format, length limits (message 2000, notes 6000, password 8-64) |
| Authentication | BCrypt password hashes; stateless JWT (HS256, 1 h expiry); identical error for unknown email and wrong password |
| Authorization | Every conversation lookup is scoped by owner (`findByIdAndUserId`); other users' IDs return 404 (no IDOR) |
| Protected routes | Everything except `/api/auth/**` requires a valid token (401 otherwise) |
| Rate limiting | Bucket4j: 10/min per IP on auth, 10/min per user on AI calls (protects the free-tier quota), 120/min elsewhere; returns 429 with `Retry-After` |
| CORS | Single allowed origin, explicit methods and headers |
| Error handling | `GlobalExceptionHandler` returns safe messages; stack traces and Gemini error bodies are logged server-side only |
| SQL injection | JPA/JPQL parameter binding only |
| Prompt injection (quiz) | Notes are fenced in tags and the model is told to treat them as data; output is parsed and validated server-side |

## Known trade-offs
- JWT is stored in `localStorage` (fine for a demo; production would use an httpOnly cookie to reduce XSS exposure).
- Rate-limit buckets are in memory (single instance); use Redis for multiple instances.
- `ddl-auto: update` is for development; use Flyway/Liquibase in production.
- Behind a reverse proxy, configure trusted forwarded headers so per-IP limits see real client IPs.

## Demo script
1. Register, log in, chat, reload the page and open a saved chat, try Quiz, resize to mobile, toggle dark mode.
2. Security: show `.env.example` and `.gitignore`; call `/api/chat` without a token (401); send an empty or oversized message (400); request another user's conversation ID (404); spam the endpoint (429).
3. Database: show `schema.sql` and the three tables.
4. Code flow: React → Axios interceptor → `JwtAuthFilter` → `ChatController` → `ChatService` → `GeminiService` → Gemini → MySQL → response.
