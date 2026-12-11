# VillaNews

A dark, editorial-style, in-universe Minecraft server news site designed for GitHub Pages.

## Features

- Homepage with a featured report, latest headlines, category desks and a scrolling ticker.
- Article pages and a searchable/category-filtered archive.
- Breaking-story modal, shown once per browser session for the newest breaking report.
- Polls `news.json` every 30 seconds and alerts visitors who currently have the site open when new headlines appear.
- Optional browser notifications for visitors who grant permission.
- Basic offline caching through a service worker.
- Responsive layout for desktop and mobile.

## Publish with GitHub Pages

1. Create a **public** repository named `villanews` under your GitHub account.
2. Upload all files and folders in this project to the repository root. `index.html` must be at the root.
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch **main**, folder **/(root)**, then save.
6. After GitHub finishes deployment, the site should be at `https://YOUR-USERNAME.github.io/villanews/`.

For a user/organization site repository named `YOUR-USERNAME.github.io`, the URL instead uses the root domain.

## Publishing news

Edit `news.json` and add a new object to the `articles` array. Each article should have a unique `id`, `headline`, `category`, ISO date, `author`, `breaking` boolean, `summary`, and `content` array. Set `featured` to `true` for the homepage lead. Commit the change to `main`; GitHub Pages will serve the updated JSON after deployment.

Example:

```json
{
  "id": "vn-006",
  "headline": "THE OLD WATCHTOWER HAS FALLEN SILENT",
  "category": "Mysteries",
  "date": "2026-12-12T18:00:00Z",
  "author": "VillaNews Staff",
  "breaking": true,
  "featured": false,
  "summary": "Villagers report that the watchtower bell has stopped ringing.",
  "content": ["First paragraph.", "Second paragraph."]
}
```

Keep each ID unique. JSON must use double quotes and commas between fields/items.

## Notifications: important limits

- Website popups and browser notifications work for people who currently have the page open; the page polls the public `news.json` feed every 30 seconds.
- Browser permission is requested only after the visitor clicks an alerts button.
- A service worker is included, but **true push notifications while the website is closed are not active**. That requires a push provider, a backend to store subscriptions, VAPID keys, and a secure server-side sender. GitHub Pages alone cannot provide those server-side pieces.
- GitHub Pages uses HTTPS, which is required for service workers and browser notifications on the public site.

## Connect to Minecraft later

A server-side plugin or scheduled exporter could eventually write server events into the news source, but do not put a GitHub personal access token in browser JavaScript or in this public repository. A secure backend or GitHub Actions secret is required for authenticated publishing.

All included articles are fictional examples for an in-game news universe. Replace them with events from your server's lore.
