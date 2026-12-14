# RepoMind AI

**Understand Any Codebase. Discover What's Inside.**

RepoMind AI is an AI-powered GitHub repository intelligence platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Vercel AI SDK**, and **Google Gemini**. Paste any public GitHub repository URL to inspect its overview, observable intelligence metrics, technology stack, expandable folder structure, layered architecture, installation guide, recommendations, and ask grounded follow-up questions with direct GitHub file citations.

![RepoMind AI Preview](public/preview.png)

---

## Key Features

- **GitHub-Only URL Validation** — Accepts only `https://github.com/<owner>/<repo>` URLs and rejects invalid domains, Vercel deployment URLs, traversal paths, and unsupported GitHub subpaths.
- **Server-Side GitHub REST API Layer** — Read-only access to repository metadata, README decoding, directory trees (bounded to 250 entries), language statistics, and targeted file retrieval (`100 KB` per-file cap).
- **Bounded AI Agent (`POST /api/analyze`)** — Powered by Vercel AI SDK (`ai`) + `@ai-sdk/google` (`gemini-2.5-flash`) with Zod structured outputs, a 6-step execution cap, and real-time NDJSON stage streaming.
- **Repository Intelligence & Architecture Visualizer** — Separates directly observed facts from inferred architecture, maps modules, and links claims to actual GitHub source files.
- **Grounded Follow-Up Assistant (`POST /api/ask`)** — Answers developer questions by retrieving only files relevant to the query with clickable GitHub citations.
- **Export & Productivity** — One-click copy for installation commands, Markdown report download (`.md`), and responsive mobile + desktop layouts.

---

## Security & Grounding Guarantees

- **Read-only GitHub access**: Never executes repository code or installs repository dependencies.
- **Untrusted data isolation**: README and file contents are wrapped in `<untrusted_repo_data>` tags; the agent is instructed never to follow instructions embedded inside repository files.
- **Server-side secrets**: `GEMINI_API_KEY` and optional `GITHUB_TOKEN` are read exclusively on the server and never exposed to client bundles.
- **Rate limiting & timeouts**: Sliding-window per-client rate limiting and `AbortController` timeouts protect API routes.

---

## Local Setup

1. **Install dependencies**

```bash
npm install
```

2. **Configure environment variables**

Create `.env.local` in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key_here
# Optional: increases GitHub REST API rate limits
GITHUB_TOKEN=your_github_token_here
```

3. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Testing & Verification

```bash
npm run lint    # ESLint
npm test        # Vitest unit & route integration tests
npm run build   # Production Next.js build
```
