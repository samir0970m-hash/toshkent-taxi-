import dotenv from 'dotenv';
import express from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server as SocketIOServer } from 'socket.io';
import { GoogleGenAI } from '@google/genai';
import {
  MAX_WORLD_PLAYERS,
  clampWorldCoord,
  computeServerCartCheckout,
  generateDisplayPlayerId,
  generateUzCardNumber,
  sanitizeDirectMessage,
  sanitizeDisplayPlayerId,
  sanitizeFootballKick,
  sanitizeOutfit,
  sanitizePlayerId,
  sanitizePlayerMode,
  sanitizeUsername,
  type DirectMessage,
  type FootballNetState,
  type FriendInvite,
  type FriendRecord,
  type MultiplayerPlayerView,
  type ServerPlayerProfile,
  type VoiceSignalPayload,
} from './src/game/multiplayerRules.ts';
import { sanitizeChatText, sortLeaderboard } from './src/game/lifeRules.ts';
import { sanitizeClanInfo, sortFashionLeaderboard } from './src/game/expansionRules.ts';
import type { ChatMessage, ClanInfo, LeaderboardEntry } from './src/game/types.ts';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction =
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.K_SERVICE && fs.existsSync(path.resolve(__dirname, 'dist/index.html')));

// Audio TTS requires apiVersion: 'v1beta'
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// General text/chat Gemini client
const chatAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

// In-memory LRU-like cache for synthesized Uzbek phrases
const ttsCache = new Map<string, string>();
const MAX_CACHE_ITEMS = 120;

const app = express();
app.use(express.json({ limit: '48kb' }));

app.post('/api/tts', async (req, res) => {
  const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice.trim() : 'Puck';
  const rawStyle =
    typeof req.body?.style === 'string'
      ? req.body.style.trim().slice(0, 120)
      : 'Warm, natural everyday Uzbek taxi passenger voice in Tashkent';

  if (!rawText || rawText.length > 260) {
    res.status(400).json({ error: 'Invalid text length' });
    return;
  }

  const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Puck';
  const cacheKey = `${voice}|${rawText}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
    return;
  }

  if (!audioAi) {
    res.status(503).json({ error: 'TTS service not configured' });
    return;
  }

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: rawText,
          annotations: [
            {
              type: 'speech_metadata',
              style: rawStyle,
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'uz-UZ',
            voice,
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio returned from TTS' });
      return;
    }

    if (ttsCache.size >= MAX_CACHE_ITEMS) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, audio.data);

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
      cached: false,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'TTS generation failed';
    res.status(502).json({ error: message });
  }
});

app.post('/api/npc-chat', async (req, res) => {
  if (!chatAi) {
    res.status(503).json({ error: 'AI chat service is not configured on the server.' });
    return;
  }

  const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
  if (!rawMessage || rawMessage.length > 500) {
    res.status(400).json({ error: 'Invalid message length (1-500 chars).' });
    return;
  }

  const npc = req.body?.npc && typeof req.body.npc === 'object' ? req.body.npc : null;
  const npcName = typeof npc?.name === 'string' ? npc.name.trim().slice(0, 60) : 'Fuqaro';
  const npcAge = typeof npc?.age === 'number' && Number.isFinite(npc.age) ? Math.min(95, Math.max(16, Math.round(npc.age))) : 35;
  const npcProfession = typeof npc?.profession === 'string' ? npc.profession.trim().slice(0, 90) : 'Toshkentlik';
  const npcDistrict = typeof npc?.district === 'string' ? npc.district.trim().slice(0, 80) : 'Toshkent';
  const npcPersonality = typeof npc?.personality === 'string' ? npc.personality.trim().slice(0, 220) : 'Samimiy va ochiq.';
  const npcBackstory = typeof npc?.backstory === 'string' ? npc.backstory.trim().slice(0, 320) : '';
  const cityName = typeof req.body?.cityName === 'string' ? req.body.cityName.trim().slice(0, 50) : 'Toshkent';
  const timeOfDay = typeof req.body?.timeOfDay === 'string' ? req.body.timeOfDay.trim().slice(0, 20) : 'day';

  const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
  const historyLines: string[] = [];
  for (const item of rawHistory) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'npc' ? 'npc' : 'user';
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 320) : '';
    if (!text) continue;
    historyLines.push(`${role === 'npc' ? npcName : 'Haydovchi'}: ${text}`);
  }

  const systemInstruction = [
    `Sen "${npcName}" ismli haqiqiy odamsan. Yoshing ${npcAge}. Kasbing: ${npcProfession}.`,
    `Turgan joying: ${npcDistrict} (${cityName}, hozir ${timeOfDay} payti).`,
    `Xaraktering: ${npcPersonality}`,
    npcBackstory ? `Hayoting haqida qisqacha: ${npcBackstory}` : '',
    'Qat’iy qoidalar:',
    '- Faqat tabiiy, jonli, samimiy O‘zbek tilida (lotin yozuvida) javob ber.',
    '- Sen AI yoki til modeli emassan — shu shaharda yashaydigan odamsan.',
    '- Javobing qisqa, ovozda o‘qishga qulay (1-3 gap, ko‘pi bilan 220 belgi) bo‘lsin.',
    '- Suhbat kontekstini eslab qol va savolga aniq, qiziqarli javob ber.',
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = historyLines.length
    ? `Oldingi suhbat:\n${historyLines.join('\n')}\n\nHaydovchi: ${rawMessage}\n${npcName}:`
    : `Haydovchi: ${rawMessage}\n${npcName}:`;

  try {
    const interaction = await chatAi.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = (interaction.output_text || '').trim().slice(0, 360);
    if (!reply) {
      res.status(502).json({ error: 'AI returned an empty response.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI NPC response failed';
    res.status(502).json({ error: message });
  }
});

// In-memory multiplayer state store (authoritative server balances, cards, inventory, positions)
const playerProfiles = new Map<string, ServerPlayerProfile>();
const playerXpMap = new Map<string, number>();
const playerWealthMap = new Map<string, number>();
const playerStyleMap = new Map<string, number>();
const playerClanMap = new Map<string, ClanInfo | null>();
const recentChat: ChatMessage[] = [];
const activeSockets = new Map<string, MultiplayerPlayerView>();
let cardSeq = Math.floor(Date.now() % 1000000000) + 100000000;

function getRawLeaderboardEntries(): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = [];
  for (const prof of playerProfiles.values()) {
    const clan = playerClanMap.get(prof.playerId) ?? null;
    entries.push({
      playerId: prof.playerId,
      username: prof.username,
      wealth: playerWealthMap.get(prof.playerId) ?? prof.money + prof.bankBalance,
      xp: playerXpMap.get(prof.playerId) ?? 0,
      styleScore: playerStyleMap.get(prof.playerId) ?? 95,
      clanName: clan?.name,
      clanColor: clan?.color,
      clanEmblem: clan?.emblem,
    });
  }
  return entries;
}

function getLeaderboard(): LeaderboardEntry[] {
  return sortLeaderboard(getRawLeaderboardEntries());
}

function getFashionLeaderboard(): LeaderboardEntry[] {
  return sortFashionLeaderboard(getRawLeaderboardEntries());
}

function getOrCreateProfile(playerId: string, username: string): ServerPlayerProfile {
  const existing = playerProfiles.get(playerId);
  if (existing) {
    existing.username = username;
    return existing;
  }
  const created: ServerPlayerProfile = {
    playerId,
    username,
    money: 450000,
    bankBalance: 150000,
    hasBankCard: false,
    cardNumber: '',
    cardHolder: username,
    inventory: [],
    fridgeStock: 2,
    carriedFood: 1,
    cartCount: 0,
    outfit: 'classic_dark',
  };
  playerProfiles.set(playerId, created);
  return created;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    ttsAvailable: Boolean(audioAi),
    chatAvailable: Boolean(chatAi),
    onlinePlayers: activeSockets.size,
  });
});

app.get('/api/multiplayer/players', (_req, res) => {
  res.json({
    count: activeSockets.size,
    players: Array.from(activeSockets.values()),
  });
});

app.get('/api/multiplayer/leaderboard', (_req, res) => {
  res.json({
    leaderboard: getLeaderboard(),
    fashionLeaderboard: getFashionLeaderboard(),
    chatHistory: recentChat.slice(-30),
  });
});

app.get('/api/download-zip', (_req, res) => {
  const zipPath = path.resolve(__dirname, '.aistudio/artifacts/toshkent-taxi-3d.zip');
  if (!fs.existsSync(zipPath)) {
    res.status(404).json({ error: 'ZIP archive is not available.' });
    return;
  }
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', 'attachment; filename="toshkent-taxi-3d.zip"');
  res.sendFile(zipPath);
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  const httpServer = http.createServer(app);
  const io = new SocketIOServer(httpServer, {
    path: '/socket.io',
    cors: { origin: true, credentials: false },
    maxHttpBufferSize: 32 * 1024,
  });

  const displayIdToSocketId = new Map<string, string>();
  const socketIdToDisplayId = new Map<string, string>();
  const friendsByDisplayId = new Map<string, Set<string>>();
  const pendingInvitesByTarget = new Map<string, FriendInvite[]>();
  const shareLocationByDisplayId = new Map<string, boolean>();
  const footballState: FootballNetState = {
    x: 0,
    y: 0.34,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    scoreBlue: 0,
    scoreRed: 0,
    lastScorer: null,
  };

  const buildFriendListFor = (myDisplayId: string): FriendRecord[] => {
    const ids = Array.from(friendsByDisplayId.get(myDisplayId) ?? []);
    return ids.map((fid) => {
      const sid = displayIdToSocketId.get(fid);
      const view = sid ? activeSockets.get(sid) : undefined;
      const allowLoc = shareLocationByDisplayId.get(fid) !== false;
      return {
        displayId: fid,
        playerId: view?.playerId ?? fid,
        username: view?.username ?? `O‘yinchi ${fid}`,
        online: Boolean(view),
        shareLocation: allowLoc,
        x: view && allowLoc ? view.x : undefined,
        z: view && allowLoc ? view.z : undefined,
      };
    });
  };

  const emitFriendSync = (displayId: string) => {
    const sid = displayIdToSocketId.get(displayId);
    if (!sid) return;
    io.to(sid).emit('friend:state', {
      friends: buildFriendListFor(displayId),
      invites: pendingInvitesByTarget.get(displayId) ?? [],
    });
  };

  io.on('connection', (socket) => {
    let boundPlayerId = '';
    let boundDisplayId = '';
    let lastMoveTs = 0;
    let lastChatTs = 0;

    socket.on('player:join', (payload: unknown) => {
      if (activeSockets.size >= MAX_WORLD_PLAYERS && !activeSockets.has(socket.id)) {
        socket.emit('world:full', { max: MAX_WORLD_PLAYERS });
        return;
      }
      const data = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const pid = sanitizePlayerId(data.playerId) || `p_${socket.id.slice(0, 12)}`;
      const username = sanitizeUsername(data.username);
      const displayId = generateDisplayPlayerId(pid);
      boundPlayerId = pid;
      boundDisplayId = displayId;
      displayIdToSocketId.set(displayId, socket.id);
      socketIdToDisplayId.set(socket.id, displayId);
      if (!shareLocationByDisplayId.has(displayId)) {
        shareLocationByDisplayId.set(displayId, true);
      }

      const profile = getOrCreateProfile(pid, username);
      if (typeof data.money === 'number' && Number.isFinite(data.money) && data.money >= 0 && !data.__serverReset) {
        if (profile.money === 450000 && profile.inventory.length === 0 && !profile.hasBankCard) {
          profile.money = Math.round(data.money);
        }
      }
      if (typeof data.bankBalance === 'number' && Number.isFinite(data.bankBalance) && data.bankBalance >= 0) {
        if (profile.bankBalance === 150000 && !profile.hasBankCard) {
          profile.bankBalance = Math.round(data.bankBalance);
        }
      }
      const view: MultiplayerPlayerView = {
        playerId: pid,
        username,
        x: clampWorldCoord(data.x, 0),
        y: 0,
        z: clampWorldCoord(data.z, 36),
        yaw: typeof data.yaw === 'number' && Number.isFinite(data.yaw) ? data.yaw : Math.PI,
        mode: sanitizePlayerMode(data.mode),
        outfit: sanitizeOutfit(data.outfit ?? profile.outfit),
        carId: typeof data.carId === 'string' ? data.carId.slice(0, 20) : 'matiz',
        cartCount: profile.cartCount,
        updatedAt: Date.now(),
      };
      activeSockets.set(socket.id, view);

      socket.emit('world:init', {
        profile,
        displayId,
        maxPlayers: MAX_WORLD_PLAYERS,
        players: Array.from(activeSockets.values()).filter((p) => p.playerId !== pid),
        count: activeSockets.size,
        football: footballState,
      });
      emitFriendSync(displayId);
      socket.broadcast.emit('player:moved', view);
      io.emit('world:count', { count: activeSockets.size });
    });

    socket.on('player:move', (payload: unknown) => {
      const now = Date.now();
      if (now - lastMoveTs < 40) return; // gentle 25Hz rate cap
      lastMoveTs = now;
      const current = activeSockets.get(socket.id);
      if (!current || !payload || typeof payload !== 'object') return;
      const d = payload as Record<string, unknown>;
      current.x = clampWorldCoord(d.x, current.x);
      current.y = clampWorldCoord(d.y, 0);
      current.z = clampWorldCoord(d.z, current.z);
      if (typeof d.yaw === 'number' && Number.isFinite(d.yaw)) current.yaw = d.yaw;
      if (d.mode !== undefined) current.mode = sanitizePlayerMode(d.mode);
      if (d.outfit !== undefined) {
        current.outfit = sanitizeOutfit(d.outfit);
        const prof = playerProfiles.get(current.playerId);
        if (prof) prof.outfit = current.outfit;
      }
      if (typeof d.carId === 'string') current.carId = d.carId.slice(0, 20);
      if (typeof d.cartCount === 'number' && Number.isFinite(d.cartCount)) {
        current.cartCount = Math.max(0, Math.min(20, Math.round(d.cartCount)));
        const prof = playerProfiles.get(current.playerId);
        if (prof) prof.cartCount = current.cartCount;
      }
      current.updatedAt = now;
      socket.broadcast.emit('player:moved', current);
    });

    socket.on('player:door', (payload: unknown) => {
      if (!boundPlayerId || !payload || typeof payload !== 'object') return;
      const d = payload as Record<string, unknown>;
      const buildingId = typeof d.buildingId === 'string' ? d.buildingId.slice(0, 32) : 'shop';
      const open = Boolean(d.open);
      socket.broadcast.emit('player:door', { playerId: boundPlayerId, buildingId, open });
    });

    socket.on('player:cart', (payload: unknown) => {
      if (!boundPlayerId || !payload || typeof payload !== 'object') return;
      const d = payload as Record<string, unknown>;
      const count = typeof d.count === 'number' && Number.isFinite(d.count)
        ? Math.max(0, Math.min(20, Math.round(d.count)))
        : 0;
      const prof = playerProfiles.get(boundPlayerId);
      if (prof) prof.cartCount = count;
      const view = activeSockets.get(socket.id);
      if (view) {
        view.cartCount = count;
        socket.broadcast.emit('player:moved', view);
      }
      socket.broadcast.emit('player:cart', {
        playerId: boundPlayerId,
        action: d.action === 'clear' || d.action === 'pay' ? d.action : 'add',
        itemId: typeof d.itemId === 'string' ? d.itemId.slice(0, 32) : '',
        count,
      });
    });

    socket.on('card:issue', (payload: unknown) => {
      const prof = boundPlayerId ? playerProfiles.get(boundPlayerId) : null;
      if (!prof) return;
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      if (prof.hasBankCard) {
        socket.emit('card:result', { ok: false, reason: 'Karta allaqachon mavjud', profile: prof });
        return;
      }
      const fee = 25000;
      if (prof.money < fee) {
        socket.emit('card:result', { ok: false, reason: 'Karta ochish uchun 25 000 so‘m kerak', profile: prof });
        return;
      }
      prof.money -= fee;
      prof.hasBankCard = true;
      prof.cardHolder = sanitizeUsername(d.fullName || prof.username);
      cardSeq += 7919;
      prof.cardNumber = generateUzCardNumber(cardSeq);
      socket.emit('card:result', { ok: true, profile: prof });
      socket.emit('profile:update', prof);
    });

    socket.on('cart:checkout', (payload: unknown) => {
      const prof = boundPlayerId ? playerProfiles.get(boundPlayerId) : null;
      if (!prof || !payload || typeof payload !== 'object') return;
      const d = payload as Record<string, unknown>;
      const res = computeServerCartCheckout(prof, d.items, d.paymentMethod, d.cardNumber);
      if (!res.ok) {
        socket.emit('cart:result', { ok: false, reason: res.reason, profile: prof });
        return;
      }
      playerProfiles.set(prof.playerId, res.nextProfile);
      const view = activeSockets.get(socket.id);
      if (view) {
        view.cartCount = 0;
        socket.broadcast.emit('player:moved', view);
      }
      socket.emit('cart:result', {
        ok: true,
        total: res.total,
        purchasedIds: res.purchasedIds,
        profile: res.nextProfile,
      });
      socket.emit('profile:update', res.nextProfile);
    });

    socket.on('house:store_fridge', () => {
      const prof = boundPlayerId ? playerProfiles.get(boundPlayerId) : null;
      if (!prof) return;
      if (prof.fridgeStock >= 10) return;
      if (prof.carriedFood > 0) {
        prof.carriedFood -= 1;
      } else if (prof.money >= 20000) {
        prof.money -= 20000;
      } else {
        return;
      }
      prof.fridgeStock = Math.min(10, prof.fridgeStock + 1);
      socket.emit('profile:update', prof);
    });

    socket.on('chat:send', (payload: unknown) => {
      const now = Date.now();
      if (now - lastChatTs < 650) return;
      lastChatTs = now;
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const text = sanitizeChatText(d.text);
      if (!text) return;
      const view = activeSockets.get(socket.id);
      const sender = sanitizeUsername(view?.username ?? d.sender ?? 'Haydovchi');
      const msg: ChatMessage = {
        id: `${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        sender,
        text,
        timestamp: now,
      };
      recentChat.push(msg);
      if (recentChat.length > 40) recentChat.shift();
      io.emit('chat:message', msg);
    });

    socket.on('stats:sync', (payload: unknown) => {
      if (!boundPlayerId || !payload || typeof payload !== 'object') return;
      const d = payload as Record<string, unknown>;
      if (typeof d.xp === 'number' && Number.isFinite(d.xp)) {
        playerXpMap.set(boundPlayerId, Math.max(0, Math.min(1000000, Math.round(d.xp))));
      }
      if (typeof d.wealth === 'number' && Number.isFinite(d.wealth)) {
        playerWealthMap.set(boundPlayerId, Math.max(0, Math.min(500000000, Math.round(d.wealth))));
      }
      if (typeof d.styleScore === 'number' && Number.isFinite(d.styleScore)) {
        playerStyleMap.set(boundPlayerId, Math.max(0, Math.min(100000, Math.round(d.styleScore))));
      }
      if (d.clan !== undefined) {
        playerClanMap.set(boundPlayerId, sanitizeClanInfo(d.clan));
      }
      io.emit('leaderboard:update', {
        leaderboard: getLeaderboard(),
        fashionLeaderboard: getFashionLeaderboard(),
      });
    });

    socket.on('friend:location_pref', (payload: unknown) => {
      if (!boundDisplayId) return;
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      shareLocationByDisplayId.set(boundDisplayId, Boolean(d.shareLocation));
      for (const fid of friendsByDisplayId.get(boundDisplayId) ?? []) {
        emitFriendSync(fid);
      }
    });

    socket.on('friend:search', (payload: unknown) => {
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const targetDisplayId = sanitizeDisplayPlayerId(d.displayId);
      if (!targetDisplayId) {
        socket.emit('friend:search_result', { found: false, reason: 'ID formati: UZ-123456' });
        return;
      }
      const sid = displayIdToSocketId.get(targetDisplayId);
      const view = sid ? activeSockets.get(sid) : undefined;
      if (!view) {
        socket.emit('friend:search_result', { found: false, reason: 'Bu ID bilan faol o‘yinchi topilmadi' });
        return;
      }
      socket.emit('friend:search_result', {
        found: true,
        player: {
          displayId: targetDisplayId,
          playerId: view.playerId,
          username: view.username,
          online: true,
          shareLocation: shareLocationByDisplayId.get(targetDisplayId) !== false,
          x: shareLocationByDisplayId.get(targetDisplayId) !== false ? view.x : undefined,
          z: shareLocationByDisplayId.get(targetDisplayId) !== false ? view.z : undefined,
        } satisfies FriendRecord,
      });
    });

    socket.on('friend:invite', (payload: unknown) => {
      if (!boundDisplayId || !boundPlayerId) return;
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const targetDisplayId = sanitizeDisplayPlayerId(d.toDisplayId);
      if (!targetDisplayId || targetDisplayId === boundDisplayId) return;
      const view = activeSockets.get(socket.id);
      const invite: FriendInvite = {
        id: `inv_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        fromDisplayId: boundDisplayId,
        fromPlayerId: boundPlayerId,
        fromUsername: view?.username ?? 'Haydovchi',
        toDisplayId: targetDisplayId,
        createdAt: Date.now(),
      };
      const existing = pendingInvitesByTarget.get(targetDisplayId) ?? [];
      if (!existing.some((x) => x.fromDisplayId === boundDisplayId)) {
        existing.push(invite);
        pendingInvitesByTarget.set(targetDisplayId, existing.slice(-12));
        emitFriendSync(targetDisplayId);
      }
      socket.emit('friend:invite_sent', { ok: true, toDisplayId: targetDisplayId });
    });

    socket.on('friend:respond', (payload: unknown) => {
      if (!boundDisplayId) return;
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const fromDisplayId = sanitizeDisplayPlayerId(d.fromDisplayId);
      const accept = Boolean(d.accept);
      const list = (pendingInvitesByTarget.get(boundDisplayId) ?? []).filter((x) => x.fromDisplayId !== fromDisplayId);
      pendingInvitesByTarget.set(boundDisplayId, list);
      if (accept && fromDisplayId) {
        if (!friendsByDisplayId.has(boundDisplayId)) friendsByDisplayId.set(boundDisplayId, new Set());
        if (!friendsByDisplayId.has(fromDisplayId)) friendsByDisplayId.set(fromDisplayId, new Set());
        friendsByDisplayId.get(boundDisplayId)!.add(fromDisplayId);
        friendsByDisplayId.get(fromDisplayId)!.add(boundDisplayId);
        emitFriendSync(fromDisplayId);
      }
      emitFriendSync(boundDisplayId);
    });

    socket.on('friend:request_sync', () => {
      if (boundDisplayId) emitFriendSync(boundDisplayId);
    });

    socket.on('dm:send', (payload: unknown) => {
      if (!boundDisplayId) return;
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const toDisplayId = sanitizeDisplayPlayerId(d.toDisplayId);
      const text = sanitizeDirectMessage(d.text);
      if (!toDisplayId || !text) return;
      const view = activeSockets.get(socket.id);
      const dm: DirectMessage = {
        id: `dm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        fromDisplayId: boundDisplayId,
        fromUsername: view?.username ?? 'Haydovchi',
        toDisplayId,
        text,
        timestamp: Date.now(),
      };
      const targetSid = displayIdToSocketId.get(toDisplayId);
      if (targetSid) io.to(targetSid).emit('dm:receive', dm);
      socket.emit('dm:receive', dm);
    });

    socket.on('voice:signal', (payload: unknown) => {
      if (!boundDisplayId || !payload || typeof payload !== 'object') return;
      const d = payload as Partial<VoiceSignalPayload>;
      const toDisplayId = sanitizeDisplayPlayerId(d.toDisplayId);
      if (!toDisplayId || !d.type) return;
      const validTypes = new Set(['offer', 'answer', 'ice', 'hangup', 'call_invite']);
      if (!validTypes.has(d.type)) return;
      const targetSid = displayIdToSocketId.get(toDisplayId);
      if (!targetSid) return;
      const view = activeSockets.get(socket.id);
      io.to(targetSid).emit('voice:signal', {
        fromDisplayId: boundDisplayId,
        fromUsername: view?.username ?? 'Haydovchi',
        toDisplayId,
        type: d.type,
        data: d.data,
      } satisfies VoiceSignalPayload);
    });

    socket.on('football:kick', (payload: unknown) => {
      const k = sanitizeFootballKick(payload);
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      if (typeof d.x === 'number' && Number.isFinite(d.x)) footballState.x = Math.max(-12, Math.min(12, d.x));
      if (typeof d.z === 'number' && Number.isFinite(d.z)) footballState.z = Math.max(-17, Math.min(17, d.z));
      const len = Math.hypot(k.dirX, k.dirZ) || 1;
      footballState.vx = (k.dirX / len) * k.power;
      footballState.vz = (k.dirZ / len) * k.power;
      footballState.vy = Math.max(footballState.vy, k.power * k.lift);
      socket.broadcast.emit('football:sync', footballState);
    });

    socket.on('football:goal', (payload: unknown) => {
      const d = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : {};
      const team = d.team === 'red' ? 'red' : 'blue';
      if (team === 'blue') footballState.scoreBlue = Math.min(99, footballState.scoreBlue + 1);
      else footballState.scoreRed = Math.min(99, footballState.scoreRed + 1);
      footballState.lastScorer = team;
      footballState.x = 0;
      footballState.y = 0.34;
      footballState.z = 0;
      footballState.vx = 0;
      footballState.vy = 0;
      footballState.vz = 0;
      io.emit('football:sync', footballState);
    });

    socket.on('football:reset', () => {
      footballState.x = 0;
      footballState.y = 0.34;
      footballState.z = 0;
      footballState.vx = 0;
      footballState.vy = 0;
      footballState.vz = 0;
      footballState.scoreBlue = 0;
      footballState.scoreRed = 0;
      footballState.lastScorer = null;
      io.emit('football:sync', footballState);
    });

    socket.on('disconnect', () => {
      const view = activeSockets.get(socket.id);
      activeSockets.delete(socket.id);
      const disp = socketIdToDisplayId.get(socket.id);
      socketIdToDisplayId.delete(socket.id);
      if (disp && displayIdToSocketId.get(disp) === socket.id) {
        displayIdToSocketId.delete(disp);
        for (const fid of friendsByDisplayId.get(disp) ?? []) {
          emitFriendSync(fid);
        }
      }
      if (view) {
        socket.broadcast.emit('player:left', { playerId: view.playerId });
      }
      io.emit('world:count', { count: activeSockets.size });
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Toshkent Taxi 3D server + Socket.io listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
