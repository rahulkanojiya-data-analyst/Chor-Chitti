/* Chor Chitti — online multiplayer (static, GitHub Pages friendly)
 * Networking: PeerJS (WebRTC). The room creator is the host and runs the game;
 * everyone else connects to the host with the 5-letter room code. */
(() => {
  'use strict';

  /* ---------- constants ---------- */
  const MAX_PLAYERS = 10, MIN_PLAYERS = 3, GUESS_SECONDS = 40, TOTAL_ROUNDS = 10; // fixed 10-round match
  const ID_PREFIX = 'chorchitti-v1-';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const AVATARS = window.AVATAR_IDS;   // b1..b6 (boys), g1..g6 (girls) — see avatars.js
  const avHTML = window.avHTML;

  const ROLES = {
    raja:     { name: 'Raja',     emoji: '🤴', pts: 1000, desc: 'Tu hai Raja! Sit back, relax, collect 1000 pts.' },
    rani:     { name: 'Rani',     emoji: '👸', pts: 800,  desc: 'Rani of the court. Safe and royal — 800 pts.' },
    mantri:   { name: 'Mantri',   emoji: '📜', pts: 700,  desc: 'The scheming minister. 700 pts if you stay safe.' },
    senapati: { name: 'Senapati', emoji: '⚔️', pts: 600,  desc: 'Commander of the army. 600 pts.' },
    jadugar:  { name: 'Jadugar',  emoji: '🧙', pts: 500,  desc: 'The mystic wizard. 500 pts.' },
    vaidya:   { name: 'Vaidya',   emoji: '🧪', pts: 400,  desc: 'The potion-brewing healer. 400 pts.' },
    police:   { name: 'Police',   emoji: '👮', pts: 500,  desc: 'Catch the Chor! 500 pts × (chors caught ÷ total chors).' },
    chor:     { name: 'Chor',     emoji: '🥷', pts: 500,  desc: 'Poker face on! Escape = 500 pts, caught = 0.' }
  };
  const NOBLES = ['raja', 'rani', 'mantri', 'senapati', 'jadugar', 'vaidya'];

  function chorCountFor(n) { return n <= 5 ? 1 : n <= 8 ? 2 : 3; }
  function rolesFor(n) {
    const chors = chorCountFor(n);
    const nobles = n - 1 - chors;
    return [...NOBLES.slice(0, nobles), 'police', ...Array(chors).fill('chor')];
  }

  /* ---------- helpers ---------- */
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const genCode = () => { let s = ''; for (let i = 0; i < 5; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]; return s; };

  function toast(msg, ms = 2800) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = msg;
    $('toasts').appendChild(t);
    setTimeout(() => t.remove(), ms);
  }
  function setBusy(on, msg) { $('busy').classList.toggle('hidden', !on); if (msg) $('busy-text').textContent = msg; }
  function showScreen(name) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    $('screen-' + name).classList.add('active');
    window.scrollTo({ top: 0 });
  }

  /* ---------- sound ---------- */
  let audioCtx = null, muted = localStorage.getItem('cc-muted') === '1';
  function tone(freq, dur = 0.12, type = 'sine', delay = 0, vol = 0.07) {
    if (muted) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const t = audioCtx.currentTime + delay;
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur);
    } catch (e) { /* ignore */ }
  }
  const sfx = {
    join() { tone(660, .1); },
    shuffle() { [330, 392, 494].forEach((f, i) => tone(f, .1, 'square', i * .08)); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', i * .1)); },
    fail() { [300, 220, 160].forEach((f, i) => tone(f, .2, 'sawtooth', i * .12)); },
    hit() { tone(880, .12, 'square'); tone(1175, .16, 'square', .1); },
    miss() { tone(200, .22, 'sawtooth'); }
  };
  function updateMuteBtn() { $('btn-mute').textContent = muted ? '🔇' : '🔊'; }

  /* ---------- state ---------- */
  let profile = { name: '', avatar: AVATARS[0] };
  let peer = null, conn = null, role = null; // role: 'host' | 'client'
  let myId = null, conns = {}, host = null;
  let view = null, deadlineAt = 0;
  let leftByMe = false, selected = null, peek = false, lastRound = -1, prevPub = {};

  /* =====================================================================
   *  HOST — authoritative game logic
   * ===================================================================== */
  function newHost(code) {
    return {
      code, players: [], nextId: 1, phase: 'lobby', round: 0, totalRounds: TOTAL_ROUNDS,
      roles: {}, policeId: null, rajaId: null, chorCount: 0, guessesLeft: 0,
      revealed: {}, caught: 0, revealAll: false, deadline: 0, timer: null, autoEnd: null,
      lastResult: null, history: [], final: false, ended: false, reason: '', log: []
    };
  }
  function hlog(msg) { host.log.push(msg); }

  function buildView(forId) {
    const h = host;
    const players = h.players.map(p => {
      const r = h.roles[p.id] || null;
      const pub = !!r && (h.revealAll || p.id === h.policeId || !!h.revealed[p.id]);
      return {
        id: p.id, name: p.name, avatar: p.avatar, score: p.score, left: !!p.left,
        isHost: p.id === 'p0', pub, role: (pub || p.id === forId) ? r : null,
        gain: h.lastResult && h.lastResult.gains[p.id] != null ? h.lastResult.gains[p.id] : null
      };
    });
    return {
      phase: h.phase, code: h.code, round: h.round, totalRounds: h.totalRounds, me: forId,
      policeId: h.policeId, chorCount: h.chorCount, guessesLeft: h.guessesLeft,
      timeLeft: h.phase === 'playing' ? Math.max(0, h.deadline - Date.now()) : 0,
      players, log: h.log.slice(-8), reason: h.reason, history: h.history, final: h.final,
      lastResult: h.lastResult ? { caught: h.lastResult.caught, chorCount: h.lastResult.chorCount, policeWon: h.lastResult.policeWon } : null
    };
  }

  function broadcast() {
    if (!host) return;
    host.players.forEach(p => {
      if (p.left) return;
      if (p.id === 'p0') { handleView(buildView('p0')); return; }
      const c = conns[p.id];
      if (c && c.open) { try { c.send({ t: 'view', v: buildView(p.id) }); } catch (e) { /* ignore */ } }
    });
  }

  function bindHostPeer(p) {
    p.on('connection', c => {
      let pid = null;
      c.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (!pid) {
          if (msg.t !== 'join' || !host) return;
          if (host.phase !== 'lobby') { c.send({ t: 'reject', reason: 'Game already started in that room.' }); setTimeout(() => c.close(), 400); return; }
          if (host.players.length >= MAX_PLAYERS) { c.send({ t: 'reject', reason: 'Room is full (10/10).' }); setTimeout(() => c.close(), 400); return; }
          pid = 'p' + (host.nextId++);
          const name = uniqueName(cleanName(msg.name));
          const avatar = pickAvatar(msg.avatar, null);   // always unique within the room
          host.players.push({ id: pid, name, avatar, score: 0, left: false });
          conns[pid] = c;
          c.send({ t: 'welcome', id: pid });
          hlog(`➡️ ${name} joined`);
          toast(`${name} joined the room`);
          sfx.join();
          broadcast();
        } else {
          onHostData(pid, msg);
        }
      });
      c.on('close', () => { if (pid && conns[pid] === c) onPlayerLeft(pid); });
      c.on('error', () => { });
    });
    p.on('error', err => { if (err && err.type !== 'peer-unavailable') toast('Network hiccup: ' + (err.type || 'error')); });
  }

  function cleanName(n) { n = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 14); return n || 'Player'; }
  function uniqueName(n) {
    let name = n, i = 2;
    while (host.players.some(p => p.name.toLowerCase() === name.toLowerCase())) name = n.slice(0, 12) + ' ' + (i++);
    return name;
  }

  // Every player in a room gets a different avatar: if the wanted one is taken, the first free one is used.
  function pickAvatar(want, selfId) {
    const taken = new Set(host.players.filter(p => !p.left && p.id !== selfId).map(p => p.avatar));
    if (AVATARS.includes(want) && !taken.has(want)) return want;
    return AVATARS.find(a => !taken.has(a)) || AVATARS[0];
  }
  function hostSetAvatar(pid, want) {
    if (!host || host.phase !== 'lobby') return;
    const p = host.players.find(x => x.id === pid);
    if (!p) return;
    p.avatar = pickAvatar(want, pid);
    broadcast();
  }

  function onHostData(pid, msg) {
    if (msg.t === 'guess') hostGuess(pid, msg.target);
    else if (msg.t === 'avatar') hostSetAvatar(pid, msg.a);
  }

  function onPlayerLeft(pid) {
    if (!host || host.ended) return;
    const p = host.players.find(x => x.id === pid);
    if (!p || p.left) return;
    delete conns[pid];
    if (host.phase === 'lobby') {
      host.players = host.players.filter(x => x.id !== pid);
      hlog(`⬅️ ${p.name} left`);
      toast(`${p.name} left the room`);
      broadcast();
    } else {
      p.left = true;
      endMatch(`${p.name} left the match`);
    }
  }

  function hostStart() {
    if (!host || host.phase !== 'lobby') return;
    if (host.players.length < MIN_PLAYERS) { toast(`Need at least ${MIN_PLAYERS} players to start`); return; }
    host.log = [];
    nextRound();
  }

  function nextRound() {
    const h = host;
    clearTimeout(h.timer); clearTimeout(h.autoEnd);
    const active = h.players.filter(p => !p.left);
    const assigned = shuffle(rolesFor(active.length));
    h.roles = {};
    active.forEach((p, i) => { h.roles[p.id] = assigned[i]; });
    h.round++;
    h.phase = 'playing';
    h.revealAll = false; h.revealed = {}; h.caught = 0; h.lastResult = null;
    h.chorCount = chorCountFor(active.length);
    h.guessesLeft = h.chorCount;
    h.policeId = active.find(p => h.roles[p.id] === 'police').id;
    h.rajaId = active.find(p => h.roles[p.id] === 'raja').id;
    const police = active.find(p => p.id === h.policeId);
    hlog(`🎴 Round ${h.round}: cards shuffled! ${police.name} is the Police.`);
    startGuessTimer();
    broadcast();
  }

  function startGuessTimer() {
    const h = host;
    clearTimeout(h.timer);
    h.deadline = Date.now() + GUESS_SECONDS * 1000;
    h.timer = setTimeout(() => {
      const cands = host.players.filter(p => !p.left && host.roles[p.id] && p.id !== host.policeId && !host.revealed[p.id]);
      if (host.phase === 'playing' && cands.length) {
        hlog('⏰ Time up! Police guessed randomly.');
        hostGuess(host.policeId, cands[Math.floor(Math.random() * cands.length)].id);
      }
    }, GUESS_SECONDS * 1000 + 300);
  }

  function hostGuess(pid, target) {
    const h = host;
    if (!h || h.phase !== 'playing' || pid !== h.policeId) return;
    const t = h.players.find(p => p.id === target);
    if (!t || t.left || !h.roles[target] || target === h.policeId || h.revealed[target]) return;
    clearTimeout(h.timer);
    h.revealed[target] = true;
    h.guessesLeft--;
    const r = h.roles[target];
    const police = h.players.find(p => p.id === h.policeId);
    if (r === 'chor') {
      h.caught++;
      hlog(`🚨 ${police.name} caught ${t.name} — they were the CHOR!`);
    } else {
      hlog(`❌ ${police.name} accused ${t.name}, but they're the ${ROLES[r].name}!`);
    }
    if (h.caught >= h.chorCount || h.guessesLeft <= 0) finishRound();
    else { startGuessTimer(); broadcast(); }
  }

  function finishRound() {
    const h = host;
    clearTimeout(h.timer);
    const gains = {};
    h.players.forEach(p => {
      const r = h.roles[p.id];
      if (!r) return;
      let g;
      if (r === 'chor') g = h.revealed[p.id] ? 0 : 500;
      else if (r === 'police') g = Math.round(500 * h.caught / h.chorCount);
      else g = ROLES[r].pts;
      p.score += g; gains[p.id] = g;
    });
    h.revealAll = true;
    h.phase = 'result';
    h.lastResult = { caught: h.caught, chorCount: h.chorCount, policeWon: h.caught >= h.chorCount, gains };
    h.history.push({ round: h.round, gains });
    h.final = h.round >= h.totalRounds;
    if (h.final) {
      hlog('🏁 That was the last round! Final scorecard coming up…');
      h.autoEnd = setTimeout(() => endMatch('All rounds completed — what a match!'), 9000);
    }
    broadcast();
  }

  function endMatch(reason) {
    const h = host;
    if (!h || h.ended) return;
    clearTimeout(h.timer); clearTimeout(h.autoEnd);
    h.ended = true; h.phase = 'ended'; h.reason = reason;
    broadcast();
  }

  /* =====================================================================
   *  Networking: create / join / leave
   * ===================================================================== */
  function netError(err) {
    const t = err && err.type;
    if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') return 'Cannot reach the matchmaking server. Check your internet and try again.';
    if (t === 'browser-incompatible') return 'Your browser does not support WebRTC.';
    return 'Connection problem' + (t ? ' (' + t + ')' : '') + '. Try again.';
  }

  function getProfile() {
    const name = $('in-name').value.replace(/\s+/g, ' ').trim();
    if (!name) { toast('Enter your name first 😅'); $('in-name').focus(); return false; }
    profile.name = name.slice(0, 14);
    try { localStorage.setItem('cc-profile', JSON.stringify(profile)); } catch (e) { /* ignore */ }
    return true;
  }

  function createRoom() {
    if (!getProfile()) return;
    if (typeof Peer === 'undefined') { toast('Networking library failed to load. Check your internet.'); return; }
    cleanupNet();
    setBusy(true, 'Creating your room…');
    tryCreate(0);
  }

  function tryCreate(attempt) {
    const code = genCode();
    let p;
    try { p = new Peer(ID_PREFIX + code); } catch (e) { setBusy(false); toast('Could not start networking.'); return; }
    let opened = false;
    p.on('open', () => {
      opened = true;
      peer = p; role = 'host'; myId = 'p0'; conns = {}; leftByMe = false;
      host = newHost(code);
      host.players.push({ id: 'p0', name: profile.name, avatar: profile.avatar, score: 0, left: false });
      bindHostPeer(p);
      setBusy(false);
      sfx.join();
      broadcast();
    });
    p.on('error', err => {
      if (opened) return;
      if (err.type === 'unavailable-id' && attempt < 5) { try { p.destroy(); } catch (e) { } tryCreate(attempt + 1); }
      else { try { p.destroy(); } catch (e) { } setBusy(false); toast(netError(err)); }
    });
  }

  function joinRoom() {
    if (!getProfile()) return;
    const code = $('in-code').value.trim().toUpperCase();
    if (!/^[A-Z0-9]{5}$/.test(code)) { toast('Enter the 5-character room code'); $('in-code').focus(); return; }
    if (typeof Peer === 'undefined') { toast('Networking library failed to load. Check your internet.'); return; }
    cleanupNet();
    setBusy(true, 'Joining room ' + code + '…');
    let p;
    try { p = new Peer(); } catch (e) { setBusy(false); toast('Could not start networking.'); return; }
    let done = false, timeout = null;
    const fail = msg => {
      if (done) return; done = true; clearTimeout(timeout);
      try { p.destroy(); } catch (e) { }
      setBusy(false); toast(msg, 3600);
    };
    timeout = setTimeout(() => fail('Could not reach that room. Check the code and try again.'), 14000);
    p.on('error', err => {
      if (err.type === 'peer-unavailable') fail('Room not found. Double-check the code!');
      else if (!done) fail(netError(err));
    });
    p.on('open', () => {
      const c = p.connect(ID_PREFIX + code, { reliable: true });
      c.on('open', () => c.send({ t: 'join', name: profile.name, avatar: profile.avatar }));
      c.on('data', msg => {
        if (!msg || typeof msg !== 'object') return;
        if (msg.t === 'welcome') {
          if (done) return;
          done = true; clearTimeout(timeout);
          peer = p; conn = c; role = 'client'; myId = msg.id; leftByMe = false;
          setBusy(false);
          sfx.join();
        } else if (msg.t === 'reject') {
          fail(msg.reason || 'Could not join that room.');
        } else if (msg.t === 'view') {
          handleView(msg.v);
        } else if (msg.t === 'closed') {
          if (conn === c) { toast('The host closed the room.'); goHome(); }
        }
      });
      c.on('close', () => onClientClose(c));
      c.on('error', () => { });
    });
  }

  function onClientClose(c) {
    if (conn !== c || leftByMe) return;
    if (view && (view.phase === 'playing' || view.phase === 'result')) {
      view = Object.assign({}, view, { phase: 'ended', reason: 'Lost connection to the host' });
      cleanupNet(true);
      showEnd();
    } else if (view && view.phase === 'ended') {
      /* already showing the final scorecard */
    } else {
      toast('The host closed the room.');
      goHome();
    }
  }

  function cleanupNet(keepView) {
    if (host) { clearTimeout(host.timer); clearTimeout(host.autoEnd); }
    Object.values(conns).forEach(c => { try { c.close(); } catch (e) { } });
    if (conn) { try { conn.close(); } catch (e) { } }
    if (peer) { try { peer.destroy(); } catch (e) { } }
    peer = null; conn = null; role = null; host = null; conns = {}; myId = null;
    selected = null; peek = false; lastRound = -1; prevPub = {};
    if (!keepView) view = null;
  }

  function goHome() { cleanupNet(); setBusy(false); showScreen('home'); }

  function leave() {
    if (!role) { goHome(); return; }
    leftByMe = true;
    const inMatch = view && (view.phase === 'playing' || view.phase === 'result');
    if (role === 'host') {
      if (host && host.phase === 'lobby') {
        Object.values(conns).forEach(c => { try { c.send({ t: 'closed' }); } catch (e) { } });
        setTimeout(goHome, 150);
      } else if (host && !host.ended) {
        endMatch('Host left the match');
        const v = buildView('p0');
        setTimeout(() => cleanupNet(true), 700);
        view = Object.assign(v, { reason: 'You (the host) left the match' });
        showEnd();
      } else { goHome(); }
    } else if (inMatch) {
      view = Object.assign({}, view, { phase: 'ended', reason: 'You left the match' });
      cleanupNet(true);
      showEnd();
    } else { goHome(); }
  }

  /* =====================================================================
   *  Rendering
   * ===================================================================== */
  function handleView(v) {
    const prev = view;
    view = v;
    deadlineAt = Date.now() + (v.timeLeft || 0);
    if (v.phase === 'lobby') { showScreen('lobby'); renderLobby(); }
    else if (v.phase === 'ended') { showEnd(); }
    else {
      if (v.round !== lastRound) { lastRound = v.round; selected = null; peek = false; prevPub = {}; sfx.shuffle(); }
      if (v.phase === 'result' && (!prev || prev.phase !== 'result') && v.lastResult) (v.lastResult.policeWon ? sfx.win : sfx.fail)();
      if (prev && prev.phase === 'playing' && v.phase === 'playing' && v.log.length && prev.guessesLeft > v.guessesLeft) {
        const last = v.log[v.log.length - 1]; (last.startsWith('🚨') ? sfx.hit : sfx.miss)();
      }
      showScreen('game');
      renderGame();
    }
  }

  function renderLobby() {
    const v = view, me = v.players.find(p => p.id === v.me), amHost = !!(me && me.isHost);
    $('lobby-code').textContent = v.code;
    $('lobby-count').textContent = `${v.players.length}/${MAX_PLAYERS}`;
    let html = '';
    for (let i = 0; i < MAX_PLAYERS; i++) {
      const p = v.players[i];
      html += p
        ? `<div class="slot"><span class="av">${avHTML(p.avatar)}</span><span class="nm">${esc(p.name)}</span>${p.isHost ? '<span class="tg">HOST</span>' : ''}${p.id === v.me ? '<span class="tg you">YOU</span>' : ''}</div>`
        : `<div class="slot empty">Waiting for player…</div>`;
    }
    $('lobby-players').innerHTML = html;
    const takenBy = {};
    v.players.forEach(p => { takenBy[p.avatar] = p.id; });
    $('lobby-avatars').innerHTML = AVATARS.map(a => {
      const mine = takenBy[a] === v.me, taken = takenBy[a] && !mine;
      return `<button type="button" class="av-opt ${mine ? 'sel' : ''} ${taken ? 'taken' : ''}" data-a="${a}" ${taken ? 'disabled' : ''}>${avHTML(a)}</button>`;
    }).join('');
    const n = Math.max(v.players.length, MIN_PLAYERS);
    $('lobby-roles').innerHTML = rolesFor(n).map(r => `<span class="chip">${ROLES[r].emoji} ${ROLES[r].name}</span>`).join('');
    $('btn-start').classList.toggle('hidden', !amHost);
    $('btn-start').disabled = v.players.length < MIN_PLAYERS;
    $('lobby-hint').textContent = amHost
      ? (v.players.length < MIN_PLAYERS ? `Need at least ${MIN_PLAYERS} players — share the code! (${v.players.length}/${MIN_PLAYERS})` : 'Squad ready? Hit start! The match is 10 rounds. If anyone leaves, it ends and the scorecard so far is shown.')
      : 'Waiting for the host to start the game…';
  }

  function renderGame() {
    const v = view, me = v.players.find(p => p.id === v.me);
    const isPolice = v.policeId === v.me, playing = v.phase === 'playing';
    const police = v.players.find(p => p.id === v.policeId);
    const amHost = !!(me && me.isHost);

    $('g-round').textContent = `Round ${v.round}/${v.totalRounds}`;
    $('g-guesses').innerHTML = playing ? `🎯 Guesses left: <b>${v.guessesLeft}</b> • Chors: <b>${v.chorCount}</b>` : `🎯 Chors this round: <b>${v.chorCount}</b>`;

    // banner
    const banner = $('g-banner'); banner.className = 'banner';
    if (playing) {
      banner.innerHTML = isPolice
        ? `🚨 Tum Police ho! Find the ${v.chorCount > 1 ? v.chorCount + ' chors' : 'chor'} — tap a suspect.`
        : `🕵️ <b>${esc(police.name)}</b> is hunting for the chor… poker face on! 😶`;
    } else if (v.lastResult) {
      const r = v.lastResult;
      if (r.policeWon) { banner.classList.add('win'); banner.innerHTML = `🎉 Police caught ${r.chorCount > 1 ? 'all ' + r.chorCount + ' chors' : 'the chor'}! Mast kaam kiya!`; }
      else if (r.caught > 0) { banner.classList.add('lose'); banner.innerHTML = `😬 Police caught only ${r.caught}/${r.chorCount} chors. Some escaped!`; }
      else { banner.classList.add('lose'); banner.innerHTML = `😈 Chor bach nikle! Police fail!`; }
    }

    // table
    if (selected) {
      const sp = v.players.find(p => p.id === selected);
      if (!(isPolice && playing && sp && !sp.pub && sp.id !== v.me)) selected = null;
    }
    const newPub = {};
    $('g-table').innerHTML = v.players.map(p => {
      const isMe = p.id === v.me;
      const faceUp = !!p.role && (p.pub || (isMe && peek));
      if (p.pub) newPub[p.id] = true;
      const canPick = isPolice && playing && !p.pub && !isMe && !p.left;
      const R = faceUp ? ROLES[p.role] : null;
      const cls = ['pcard', faceUp ? 'up rl-' + p.role : '', canPick ? 'pick' : '', selected === p.id ? 'sel' : '', isMe ? 'me' : '', (p.pub && !prevPub[p.id] && prevPub._init) ? 'pop' : ''].join(' ');
      return `<div class="${cls}" data-id="${p.id}">
        <div class="pc-face">${R ? `<div class="r-emoji">${R.emoji}</div><div class="r-name">${R.name}</div>` : `<div class="r-emoji">🎴</div><div class="r-name">???</div>`}</div>
        <div class="pc-info">${avHTML(p.avatar)}<span class="nm">${esc(p.name)}</span>${isMe ? '<span class="you">YOU</span>' : ''}${p.left ? '<span class="left-tag">LEFT</span>' : ''}</div>
        ${p.gain != null ? `<div class="gain ${p.gain > 0 ? '' : 'zero'}">+${p.gain}</div>` : ''}
      </div>`;
    }).join('');
    prevPub = Object.assign(newPub, { _init: true });

    // action
    const act = $('g-action');
    if (playing && isPolice) {
      if (selected) {
        const sp = v.players.find(p => p.id === selected);
        act.innerHTML = `<button id="btn-arrest" class="btn danger big">🚨 ARREST ${esc(sp.name)}</button>`;
      } else act.innerHTML = `<p>👆 Tap a face-down card to select your suspect</p>`;
    } else if (playing) {
      act.innerHTML = `<p>Waiting for the police to make a move…</p>`;
    } else if (amHost) {
      act.innerHTML = v.final
        ? `<p>Final scorecard in a few seconds…</p><button id="btn-next" class="btn primary big">🏆 Show Final Scorecard</button>`
        : `<button id="btn-next" class="btn primary big">➡️ Next Round (${v.round + 1}/${v.totalRounds})</button>`;
    } else {
      act.innerHTML = `<p>${v.final ? 'Final scorecard coming up…' : 'Waiting for the host to start the next round…'}</p>`;
    }

    renderMyCard();

    const sorted = [...v.players].sort((a, b) => b.score - a.score);
    $('g-score').innerHTML = sorted.map((p, i) =>
      `<div class="ms ${p.id === v.me ? 'me' : ''}"><span>${i + 1}.</span>${avHTML(p.avatar)}<span class="nm">${esc(p.name)}${p.left ? ' (left)' : ''}</span><b>${p.score}</b></div>`).join('');
    $('g-log').innerHTML = [...v.log].reverse().map(l => `<div>${esc(l)}</div>`).join('') || '<div>Game on!</div>';
  }

  function renderMyCard() {
    const v = view, mine = v.players.find(p => p.id === v.me);
    if (!mine || !mine.role) { $('g-mycard').innerHTML = ''; return; }
    const R = ROLES[mine.role];
    $('g-mycard').innerHTML = `<h3>🔐 Your secret card</h3>` + (peek
      ? `<div class="big-card rl-${mine.role}"><div class="r-emoji">${R.emoji}</div><div class="r-name" style="font-size:1.1rem">${R.name}</div><p>${R.desc}</p></div><p class="muted" style="font-size:.7rem;margin-top:8px">Tap to hide</p>`
      : `<div class="peek"><b>🙈</b>Tap to peek at your role<br><span style="font-size:.7rem">Make sure nobody is watching!</span></div>`);
  }

  function updateTimer() {
    const el = $('g-timer');
    if (!view || view.phase !== 'playing') { el.textContent = '—'; el.classList.remove('low'); return; }
    const s = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000));
    el.textContent = s + 's'; el.classList.toggle('low', s <= 10);
  }

  function showEnd() {
    const v = view;
    showScreen('end');
    const sorted = [...v.players].sort((a, b) => b.score - a.score);
    const rounds = v.history.length;
    const complete = v.reason && v.reason.startsWith('All rounds');
    const top = sorted.length ? sorted[0].score : 0;
    const winners = sorted.filter(p => p.score === top && rounds > 0);
    $('end-tag').textContent = complete ? 'MATCH COMPLETE' : 'MATCH ENDED EARLY';
    $('end-title').textContent = rounds === 0 ? '🛑 No rounds finished'
      : '🏆 ' + winners.map(w => w.name).join(' & ') + (complete ? ' wins!' : ' leads!');
    $('end-reason').textContent = `${v.reason || 'Match over'} • ${rounds} round${rounds === 1 ? '' : 's'} played` + (rounds ? ' • scores shown till now' : '');

    const medals = ['🥇', '🥈', '🥉'];
    $('podium').innerHTML = [0, 1, 2].filter(i => sorted[i]).map(i =>
      `<div class="pod p${i + 1}"><div class="pod-av">${avHTML(sorted[i].avatar)}</div><div class="pod-name">${esc(sorted[i].name)}</div><div class="pod-score">${sorted[i].score} pts</div><div class="pod-bar">${medals[i]}</div></div>`).join('');

    let head = '<tr><th>#</th><th class="pl">Player</th>';
    v.history.forEach(h => { head += `<th>R${h.round}</th>`; });
    head += '<th>TOTAL</th></tr>';
    const rows = sorted.map((p, i) => {
      let r = `<tr class="${rounds > 0 && p.score === top ? 'win' : ''}"><td>${i + 1}</td><td class="pl">${avHTML(p.avatar)} ${esc(p.name)}${p.left ? ' <span class="muted">(left)</span>' : ''}</td>`;
      v.history.forEach(h => { r += `<td>${h.gains[p.id] != null ? h.gains[p.id] : '–'}</td>`; });
      return r + `<td class="tot">${p.score}</td></tr>`;
    }).join('');
    $('score-table').innerHTML = head + rows;
  }

  /* =====================================================================
   *  Events
   * ===================================================================== */
  function buildAvatarPicker() {
    $('avatars').innerHTML = AVATARS.map(a => `<button type="button" class="av-opt ${a === profile.avatar ? 'sel' : ''}" data-a="${a}" aria-label="Avatar ${a}">${avHTML(a)}</button>`).join('');
  }

  function copyText(txt, okMsg) {
    const fallback = () => { window.prompt('Copy this:', txt); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(() => toast(okMsg), fallback);
    else fallback();
  }
  function inviteLink() { return location.origin + location.pathname + '?room=' + view.code; }

  function init() {
    try { const saved = JSON.parse(localStorage.getItem('cc-profile') || 'null'); if (saved) { profile.name = saved.name || ''; if (AVATARS.includes(saved.avatar)) profile.avatar = saved.avatar; } } catch (e) { }
    $('in-name').value = profile.name;
    buildAvatarPicker();
    updateMuteBtn();

    $('avatars').addEventListener('click', e => {
      const b = e.target.closest('.av-opt'); if (!b) return;
      profile.avatar = b.dataset.a; buildAvatarPicker();
    });
    $('in-code').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    $('in-code').addEventListener('keydown', e => { if (e.key === 'Enter') joinRoom(); });
    $('in-name').addEventListener('keydown', e => { if (e.key === 'Enter') ($('in-code').value ? joinRoom() : createRoom()); });
    $('btn-create').addEventListener('click', createRoom);
    $('btn-join').addEventListener('click', joinRoom);

    $('btn-copy-code').addEventListener('click', () => copyText(view.code, 'Room code copied!'));
    $('btn-copy-link').addEventListener('click', () => copyText(inviteLink(), 'Invite link copied!'));
    $('btn-wa').addEventListener('click', () => {
      const txt = `Chalo Chor Chitti khelte hain! 🕵️🎴 Join my room with code ${view.code}: ${inviteLink()}`;
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    });
    $('lobby-avatars').addEventListener('click', e => {
      const b = e.target.closest('.av-opt'); if (!b || b.disabled) return;
      profile.avatar = b.dataset.a;
      if (role === 'host') hostSetAvatar('p0', b.dataset.a);
      else if (conn && conn.open) conn.send({ t: 'avatar', a: b.dataset.a });
    });
    $('btn-start').addEventListener('click', hostStart);
    $('btn-lobby-leave').addEventListener('click', leave);
    $('btn-game-leave').addEventListener('click', () => { if (confirm('Leave now? The match will end for everyone and the scorecard will be shown.')) leave(); });

    $('g-table').addEventListener('click', e => {
      const card = e.target.closest('.pcard.pick'); if (!card) return;
      selected = card.dataset.id; renderGame();
    });
    $('g-action').addEventListener('click', e => {
      if (e.target.closest('#btn-arrest') && selected) {
        const t = selected; selected = null;
        if (role === 'host') hostGuess('p0', t);
        else if (conn && conn.open) conn.send({ t: 'guess', target: t });
        renderGame();
      } else if (e.target.closest('#btn-next') && role === 'host' && host) {
        if (host.final) endMatch('All rounds completed — what a match!');
        else if (host.phase === 'result') nextRound();
      }
    });
    $('g-mycard').addEventListener('click', () => { peek = !peek; renderMyCard(); if (view) renderGame(); });

    $('btn-end-new').addEventListener('click', () => { cleanupNet(); createRoom(); });
    $('btn-end-home').addEventListener('click', goHome);

    $('btn-rules').addEventListener('click', () => $('rules').showModal());
    $('btn-mute').addEventListener('click', () => { muted = !muted; localStorage.setItem('cc-muted', muted ? '1' : '0'); updateMuteBtn(); });

    setInterval(updateTimer, 250);

    const room = new URLSearchParams(location.search).get('room');
    if (room) { $('in-code').value = room.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); (profile.name ? $('in-code') : $('in-name')).focus(); }
  }

  init();
})();
