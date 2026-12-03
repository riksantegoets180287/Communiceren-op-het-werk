# Project memory

## Product intent & audience

- App is an educational/practice exercise ("oefening") about communicating, intended for deployment at `digiles.nu/communiceren` (Dutch-speaking audience).

## Brand personality & voice

- Assistant/user communication in Dutch; user-facing tone friendly and instructional.

## Visual design & UX direction

- Uses two image assets: a hero/start image and a video-preview image; both must load correctly from any base path.

## Decisions, constraints & rationale

- Framework: Vite + React.
- App is deployed under a subpath `/communiceren`, not the site root; build config (base path) set so all asset/script/style URLs emit `/communiceren/...`.
- Two image references originally used root-absolute paths that broke under the subpath; refactored (wrapped imports) so they resolve via the base path.
- Output is a fully static build in `dist` — no server or database required; deployment is manual upload (FTP/hosting file manager) to the `communiceren` folder on the user's own hosting, since Bolt's publication URL cannot serve a subpath of an existing site.
- Dependency install initially failed on a peer-dependency conflict; resolved (install succeeded afterward).
- Build and type-check verified passing with subpath output.

## Open questions & assumptions

- Assumed the user's hosting supports plain static file serving (no special server config needed).
- SPA routing behavior under `/communiceren` (e.g., fallback to index.html on deep links) not confirmed — unknown whether the app uses client-side routing that requires host rewrites.