# API reference

Base URL `/api`. JSON in and out. Protected routes need `Authorization: Bearer <accessToken>`.
Errors look like `{ "error": "message", "code": "forbidden" }` (400 validation, 401 sign-in, 403 role, 404, 409, 413, 429).
Roles: `student`, `teacher`, `school_admin`, `platform_admin`. Role and school scope are enforced on the server for every route.

## Public
| Method | Path | Notes |
|---|---|---|
| GET | `/health` | liveness + DB check |
| GET | `/meta` | subjects, collections, languages, settings |
| GET | `/public/landing` | counts, latest public resources, stories, featured post titles (no student names) |
| GET | `/facts/today` | fact of the day |
| GET | `/media/*?exp&sig` | signed file links (local storage driver only) |

## Auth (`/auth`)
| Method | Path | Notes |
|---|---|---|
| POST | `/login` | `{username,password}` -> access token + refresh cookie. Rate limited |
| POST | `/refresh` | rotates refresh cookie, new access token. Old cookie reuse after 30 s revokes all sessions |
| POST | `/logout` | |
| GET / PATCH | `/me` | profile; PATCH `{preferred_language}` |
| POST | `/change-password` | `{current,next}`; min 8 chars with letter and number |

## Library
| Method | Path | Roles | Notes |
|---|---|---|---|
| GET | `/resources` | all | `q, subject, class, lang, type, collection, sort=latest|popular, scope=mine|manage, page, pageSize, ui` |
| GET | `/resources/:id` | all | detail, language versions, recommendations |
| GET | `/resources/:id/access?lang=&download=1` | all | signed file URL or story text; records view/progress |
| POST | `/resources/:id/progress` | all | `{language,percent,position}` |
| POST / PATCH | `/resources`, `/resources/:id` | staff | multipart: `meta` (JSON) + `file_kn`, `file_en`, `audio_kn`, `audio_en`, `cover` |
| DELETE | `/resources/:id` | owner / school admin / platform | |
| GET / POST / DELETE | `/recommendations` | read: all; write: teacher, school admin | |

## Me
`GET /me/bookmarks`, `POST /me/bookmarks` `{item_type,item_id}`, `DELETE /me/bookmarks/:type/:id`, `GET /me/continue`, `/me/recent`,
`/me/popular`, `/me/recommended`, `/me/learning`, `GET /me/notifications`, `POST /me/notifications/read`,
`GET /me/search?q&type&subject&class&lang`, `GET /me/search/suggest?q`.

## Knowledge Corner
| Method | Path | Notes |
|---|---|---|
| GET | `/posts` | approved posts: `category, lang, q, featured, page` |
| GET | `/posts/mine`, `/posts/:id` | own posts of any status; others only when approved |
| POST | `/posts` | multipart `title, body, category, language, image?, image_alt?`. Students -> `pending`; staff -> published |
| DELETE | `/posts/:id` | author or moderator |
| POST | `/posts/:id/react` | toggle appreciation |
| GET / POST | `/posts/:id/comments` | student comments are `pending` until approved |
| PATCH | `/posts/:id/feature` | moderators |
| GET | `/moderation?type=post|comment&status=` | moderators of that school (teachers: their classes) |
| POST | `/moderation/:id/decision` | `{decision:approve|reject, note?, featured?}` |
| POST | `/reports` | `{entity_type,entity_id,reason,details}` any user |
| GET | `/reports`, POST `/reports/:id/resolve` | moderators; `action: remove|dismiss|resolve` |

## Quizzes
`GET /quizzes` (`subject,class,lang,kind,q,manage=1`), `GET /quizzes/daily`, `GET /quizzes/:id` (no answers),
`POST /quizzes/:id/check` (instant feedback, nothing saved), `POST /quizzes/:id/submit` `{answers:{questionId:value}}` -> score and explanations.
Staff: `POST /quizzes`, `GET /quizzes/:id/edit`, `PUT /quizzes/:id`, `DELETE /quizzes/:id`, `GET /quizzes/:id/stats`.
Question types: `mcq`, `true_false`, `match`, `scramble`.

## Administration
| Path | Roles | Notes |
|---|---|---|
| `GET/POST /users`, `PATCH /users/:id`, `POST /users/bulk-students` | teacher (students), school admin (teachers, students), platform | scoped to own school |
| `GET /classes`, `POST /classes/:id/sections`, `DELETE /classes/sections/:sid` | staff / school admin | |
| `GET/POST/PATCH /schools`, `GET/PATCH /schools/mine` | platform / school admin | |
| `POST/PATCH/DELETE /admin/subjects`, `/admin/collections`, `PATCH /admin/languages/:code`, `PUT /admin/settings` | platform admin | |
| `GET /analytics/teacher|school|platform` | teacher+school admin / school admin / platform | aggregated only |
