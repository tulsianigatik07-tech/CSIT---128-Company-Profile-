# NVIDIA Company Profile — Combined Project

This is the cleaned and combined version of the uploaded project ZIP files.

## What is included

- Frontend pages: `index.html`, `about.html`, `products.html`, `timeline.html`, `feedback.html`, `staff.html`
- Staff pages inside `staff/`
- CSS and JS folders
- JSON data files inside `data/`
- MySQL backend: `server.js` + `db.js`
- JSON backend backup: `server-json-backup.js`

## What was removed

- Duplicate nested ZIP files
- `node_modules/`
- `__MACOSX/`
- `.git/`
- Real `.env` file with local database password

## How to run

### Option 1: Run the MySQL backend

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

3. Edit `.env` and add your MySQL password/database details.

4. Start:

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

### Option 2: Run without MySQL using JSON files

```bash
npm install
npm run start:json
```

Then open:

```text
http://localhost:3000
```
