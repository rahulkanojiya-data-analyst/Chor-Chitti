# 🕵️ Chor Chitti — Online Multiplayer

Desi "Raja Rani Chor Police" for 3–10 friends. Pure HTML + CSS + JavaScript, no build step, no backend to run.

## Features
- **Create Room** → get a 5-letter code → friends join with the code (or an invite link / WhatsApp share)
- Up to **10 players** per room
- Characters: 🤴 Raja, 👸 Rani, 📜 Mantri, ⚔️ Senapati, 🧙 Jadugar, 🧪 Vaidya, 👮 Police, 🥷 Chor (more chors when more players join)
- Secret cards (tap to peek), Police reveals suspects one by one, 40s guess timer
- **If anyone leaves mid-game, the match ends** and the scorecard till then is shown
- **Create New Room** button is always available (home screen and end screen)
- Dark neon UI, sound effects, works on phone and laptop

## Host on GitHub Pages
1. Create a new GitHub repository and upload `index.html`, `style.css`, `avatars.js`, `app.js` (and this README).
2. Go to **Settings → Pages → Build and deployment → Deploy from a branch**, choose `main` and `/ (root)`, then Save.
3. After a minute your game is live at `https://<your-username>.github.io/<repo-name>/`.

## How multiplayer works (no server needed)
The game uses [PeerJS](https://peerjs.com/) (WebRTC). The player who creates the room is the **host** and runs the game logic in their browser; everyone else connects to the host with the room code. The free public PeerJS cloud is used only for the initial handshake.

## Good to know
- The host must keep their tab open (if the host leaves, the match ends).
- On mobile, keep the browser in the foreground; backgrounded tabs can drop connections.
- A few strict networks (some college/office Wi-Fi, certain mobile carriers) block peer-to-peer traffic. If a friend cannot join, ask them to switch between Wi-Fi and mobile data. For rock-solid connections on every network you can add your own TURN server in the `Peer` options in `app.js`.

## Scoring
| Role | Points |
|---|---|
| Raja | 1000 |
| Rani | 800 |
| Mantri | 700 |
| Senapati | 600 |
| Jadugar | 500 |
| Vaidya | 400 |
| Police | 500 × (chors caught ÷ total chors) |
| Chor | 500 if escaped, 0 if caught |
