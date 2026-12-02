# LIVE WORLD

A mobile-first Three.js fantasy world for TikTok LIVE creator **@suzuya.x**.

## Play
Open the GitHub Pages site on a modern browser. For Android tablets, use landscape orientation. The world simulation, camera drag/zoom, AFK NPC movement, arena and demo events run in the browser.

## TikTok LIVE connector (optional)
The game does not connect to TikTok directly. To receive real public LIVE events, deploy the Node.js connector in `connector/` to a host that supports persistent WebSockets, then paste its `wss://.../events` address into LIVE CONTROL CENTER.

This adapter uses the unofficial, reverse-engineered `tiktok-live-connector` package. It is not an official TikTok integration and may stop working if TikTok changes its private protocol. Review the package's AGPL-3.0-only licensing obligations before redistributing it.

```sh
cd connector
npm install
TIKTOK_USERNAME=suzuya.x npm start
```

Set `PORT` (default 8787) and `ALLOWED_ORIGIN` on the host. Health endpoint: `/health`.

## Tests
```sh
cd connector && npm test
```

## Deploy
GitHub Actions publishes the root folder to GitHub Pages on pushes to `main`. In repository Settings → Pages, choose **GitHub Actions** as the build and deployment source if GitHub requests it.
