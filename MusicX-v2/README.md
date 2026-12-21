# MusicX v2.0

Music discovery web app built with Next.js. No login and no database.

## Providers
- Audius: streaming via public discovery API.
- Internet Archive: audio files found in item metadata. Check each item's rights before reuse.
- iTunes Search: catalog metadata and outbound Apple link; not treated as a full streaming provider.
- Radio Browser: live station directory; station availability and rights are controlled by broadcasters.

## Run locally
1. Install Node.js 20 or newer.
2. Run `npm install`
3. Run `npm run dev`
4. Open http://localhost:3000

## Deploy to Vercel
Import this folder/repository as a Next.js project. No environment variables or database are required.

## Notes
- Favorites and history are saved in the browser's LocalStorage on the current device.
- Some streams may fail because providers, stations, browser policies, or CORS/network restrictions can block playback.
- Metrolist Remote API is not connected in this build. A phone-local API cannot be reached by a Vercel server; any future integration should run only from the user's device and keep its token local. Never paste session cookies or private tokens into the project.
