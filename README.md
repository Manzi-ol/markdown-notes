# Markdown Notes

> A React notes app with **live Markdown preview**, folder organisation, and localStorage persistence.

![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Markdown](https://img.shields.io/badge/Markdown-000000?style=flat&logo=markdown&logoColor=white)

---

## Features

- Split-pane editor — write Markdown on the left, see rendered preview on the right
- Create, rename, and delete notes
- Notes organised in a sidebar with search
- Auto-save on every keystroke (localStorage)
- Full Markdown support — headings, bold, italic, lists, code blocks, tables, links
- Syntax highlighting in code blocks
- Export note as a `.md` file
- Dark mode toggle
- Responsive layout

---

## Run Locally

```bash
git clone https://github.com/Manzi-ol/markdown-notes
cd markdown-notes
npm install
npm run dev
```

---

## Tech Stack

- **React 18** — Editor, preview, and sidebar components
- **Marked.js** — Markdown → HTML parsing
- **highlight.js** — Code block syntax highlighting
- **localStorage** — Notes persistence

---

*Part of [Manzi's 100 GitHub Projects Roadmap](https://github.com/Manzi-ol) · Project #06*