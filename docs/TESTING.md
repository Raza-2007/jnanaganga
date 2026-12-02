# Testing

## Automated (server)
```
cd server
npm run db:reset      # migrate + seed a clean database
npm test              # 22 integration tests (Vitest + Supertest)
npm run typecheck; cd ../client; npm run build   # type checks both apps and builds the PWA
```
Covered: login, wrong password, token refresh and reuse detection, password rules, role-based access (student / teacher / school admin / platform admin),
school isolation, forgiving search, filters, signed file links, bookmarks, upload validation (type, magic bytes, size, visibility), post and comment moderation,
quiz scoring (answers never sent early), quiz authoring, dashboards. Use a throw-away database (tests create and approve a post).

## Manual checklist (done during development in the browser)
| Area | How to check |
|---|---|
| Kannada / English | Switch in the header; labels, buttons, messages change; choice survives navigation and reload |
| Library and PDF | Library > open "ಭಿನ್ನರಾಶಿಗಳು ಸುಲಭವಾಗಿ" > Open and read; Kannada text renders; page controls work |
| Offline | Open a book > "Save for offline"; stop the server; the saved copy opens from My Learning (needs HTTPS or localhost for the service worker) |
| Upload | Teacher > Resources > Upload; try a renamed .exe or text file (rejected) |
| Moderation | Student posts in Knowledge Corner; teacher approves; post appears for others; comments need approval |
| Quizzes | Play a quiz: check answer, explanation, final score, try again |
| Roles | Visit `/school` as a teacher: "not for your account" page |
| Responsive | Browser device mode 375 px wide: bottom navigation, drawer menu, readable cards |
| Accessibility | Tab through pages (focus ring, skip link), text size A-/A+, dark mode, labels for screen readers |

## Known limits
* Service-worker offline behaviour could not be exercised inside the embedded preview browser used while building; test it in Chrome or Edge.
* Read-aloud uses the browser's speech voices. Kannada voices exist on many Android phones but not on every desktop.
* Text contrast follows WCAG AA colour choices but no automated audit was run.
