# Ajaia

A minimal document editor: React + TipTap on the frontend, Django + Django REST
Framework on the backend. Built as a time-boxed assignment — see
**Limitations** below for what's intentionally left out.

## Running locally

Backend (Django, port 8000):

```bash
cd backend
../venv/Scripts/pip install -r requirements.txt
../venv/Scripts/python manage.py migrate
../venv/Scripts/python manage.py seed_demo_users
../venv/Scripts/python manage.py runserver
```

No `.env` file is required for local development — SQLite, `DEBUG=True`, and
the Vite dev-server CORS origins are all sensible built-in defaults. See
**Environment variables** below if you want to override anything locally.

Frontend (Vite/React, port 5173):

```bash
cd frontend/frontend
npm install
npm run dev
```

Open `http://localhost:5173`. CORS is pre-configured for `localhost:5173`; if
Vite picks a different port, either add it to `CORS_ALLOWED_ORIGINS` in
`backend/.env` (see below) or fall back to editing
`backend/ajaiadoc/settings.py` directly.

## Environment variables

Configuration lives in environment variables so the same codebase runs
locally and in production without code changes. Copy `backend/.env.example`
to `backend/.env` to override any of them locally — every variable is
optional and has a development-friendly default:

| Variable | Local default | Used for |
| --- | --- | --- |
| `SECRET_KEY` | insecure dev key (checked into settings.py) | Django's cryptographic signing |
| `DEBUG` | `True` | Django debug mode / error pages |
| `ALLOWED_HOSTS` | `[]` (fine under `DEBUG=True`, which auto-allows localhost) | hosts Django will serve |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | frontend origins allowed to call the API |
| `CSRF_TRUSTED_ORIGINS` | `[]` | origins trusted for unsafe (POST/PUT/DELETE) requests |
| `SECURE_SSL_REDIRECT` | n/a while `DEBUG=True` | redirect HTTP→HTTPS in production |
| `SECURE_HSTS_SECONDS` | n/a while `DEBUG=True` | HTTP Strict Transport Security duration |

`backend/.env` is git-ignored and must never be committed — see
`backend/.env.example` for the template.

## Deployment (prepared, not yet live)

The intended architecture is **React → Vercel**, **Django → PythonAnywhere**,
with **SQLite in both development and production** (no separate production
database service is used). To deploy the backend to PythonAnywhere:

1. Push this repo (already done) and pull it on PythonAnywhere, or upload it.
2. Create a virtualenv there and `pip install -r backend/requirements.txt`.
3. In the PythonAnywhere dashboard, set environment variables (or edit the
   WSGI file to set them before importing Django) for at least: `SECRET_KEY`
   (a real generated value), `DEBUG=False`, and `ALLOWED_HOSTS` (your
   `*.pythonanywhere.com` domain). Once the Vercel frontend URL is known, add
   it to `CORS_ALLOWED_ORIGINS`, and add the PythonAnywhere HTTPS URL to
   `CSRF_TRUSTED_ORIGINS`.
4. Run `python manage.py migrate` and `python manage.py seed_demo_users` on
   PythonAnywhere (SQLite ships with the filesystem, so this creates a fresh
   production database file there).
5. Run `python manage.py collectstatic --noinput` and point PythonAnywhere's
   static files mapping (`/static/` → `backend/staticfiles`) at the result.
6. Point the PythonAnywhere WSGI config at `ajaiadoc.wsgi.application`
   (`backend/ajaiadoc/wsgi.py`) — no changes were needed there.
7. Update the frontend's `API_BASE` (`frontend/frontend/src/api/client.js`)
   to the PythonAnywhere URL once it exists, and set `CORS_ALLOWED_ORIGINS`
   accordingly on the backend.

No deployment has been performed — this section only documents the manual
steps once we're ready.

## Demo users

There's no production login system. `manage.py seed_demo_users` creates two
accounts:

| Username | Password (used internally, never typed by the reviewer) |
| --- | --- |
| `shayan` | `shayan-dev-pass` |
| `ahmed` | `ahmed-dev-pass` |

On first load the app shows a **"Choose account"** screen — click a name to
sign in. This calls the same DRF token-auth endpoint (`POST
/api/auth/token/`) used since Step 1, just without a password field in the
UI. Click the account row at the bottom of the sidebar any time to switch
users. The active user is always shown there.

## Sharing behavior

- Every document has exactly one **owner** (the creator).
- The owner can share a document with any other user at a single permission
  level: **editor**. There's no "viewer-only" tier.
- An editor can open and edit a shared document's content and title, but
  cannot delete the document, share it further, or revoke anyone's access.
- Anyone not the owner or an invited editor gets a 404 from the API for that
  document (not a 403) — the API doesn't reveal that the document exists.
- The sidebar splits documents into **My Documents** and **Shared with me**;
  shared items show who they were shared by.

All of this is enforced server-side (see `backend/documents/permissions.py`
and the tests in `backend/documents/tests.py`), not just hidden in the UI.

## File import

- Click **Import** in the sidebar and pick a `.txt` or `.md` file.
- The filename (minus extension) becomes the new document's title.
- The file is read and converted **entirely in the browser** — nothing is
  uploaded or stored as a raw file. The result is a normal document created
  through the existing `POST /api/documents/` endpoint, so it's persisted,
  editable, shareable, and reopenable exactly like any other document.
- `.md` files get lightweight structure recognition: `#`/`##` headings (`###`
  and deeper are folded into `##`, since the editor only supports two heading
  levels), `-`/`*` bullet lists, `1.`/`2.` ordered lists, and blank-line
  separated paragraphs. This is a small line-based converter, **not a full
  Markdown parser** — inline formatting like links or nested lists isn't
  preserved, just enough structure to make an imported note usable.
- `.txt` files are imported as plain paragraphs (one per non-blank line).
- Rejected with a clear inline error, and no document is created, if the
  file: has an unsupported extension, is empty, or is larger than 2MB.

## Limitations (intentional, out of scope for this assignment)

- **Auth**: dev-only token auth with two seeded accounts, no passwords/email
  entered by users, no signup, no password reset.
- **Sharing**: one permission level (editor). No "viewer" role, no link
  sharing, no per-field granularity.
- **Import**: `.txt` and `.md` only. No DOCX/PDF parsing, no rich Markdown
  (tables, images, nested lists, inline links), and the source file itself
  isn't stored — only the converted document content is.
- **Collaboration**: autosave with a debounce and a last-write-wins model.
  No real-time co-editing, no conflict resolution, no comments, no version
  history.
- **Export**: none (no PDF/DOCX export).
- **Search**: not implemented (documents are simply listed).
- **Notifications**: none — a user only sees a newly shared document after
  their next document-list load (e.g. switching accounts or refreshing).
