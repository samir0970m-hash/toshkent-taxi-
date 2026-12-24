import { io, type Socket } from 'socket.io-client';
import type { MultiplayerPlayerView, ServerPlayerProfile } from './multiplayerRules';
import { sanitizePlayerId, sanitizeUsername } from './multiplayerRules';
import type { ChatMessage, ClanInfo, LeaderboardEntry, OutfitId, PlayerMode, ShopItemId } from './types';

const ID_KEY = 'toshkent_taxi_mp_id_v1';
const NAME_KEY = 'toshkent_taxi_mp_name_v1';

export function getOrCreateLocalPlayerId(): string {
  try {
    const existing = sanitizePlayerId(localStorage.getItem(ID_KEY));
    if (existing) return existing;
    const rand = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    const clean = sanitizePlayerId(rand);
    localStorage.setItem(ID_KEY, clean);
    return clean;
  } catch {
    return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function getSavedUsername(): string {
  try {
    const saved = localStorage.getItem(NAME_KEY);
    if (saved) return sanitizeUsername(saved);
  } catch {
    // ignore storage errors
  }
  return `Haydovchi_${Math.floor(10 + Math.random() * 89)}`;
}

export function saveUsername(raw: string): string {
  const clean = sanitizeUsername(raw);
  try {
    localStorage.setItem(NAME_KEY, clean);
  } catch {
    // ignore storage errors
  }
  return clean;
}

export interface MultiplayerCallbacks {
  onInit?: (payload: { profile: ServerPlayerProfile; players: MultiplayerPlayerView[]; count: number }) => void;
  onCount?: (count: number) => void;
  onPlayerMoved?: (player: MultiplayerPlayerView) => void;
  onPlayerLeft?: (playerId: string) => void;
  onDoorEvent?: (event: { playerId: string; door: string; open: boolean }) => void;
  onCartEvent?: (event: { playerId: string; cartCount: number; itemLabel?: string }) => void;
  onProfileUpdate?: (profile: ServerPlayerProfile) => void;
  onChatMessage?: (message: ChatMessage) => void;
  onLeaderboard?: (entries: LeaderboardEntry[]) => void;
}

export class MultiplayerClient {
  private socket: Socket | null = null;
  private playerId: string;
  private username: string;
  private callbacks: MultiplayerCallbacks;
  private lastMoveSentAt = 0;

  constructor(callbacks: MultiplayerCallbacks = {}) {
    this.playerId = getOrCreateLocalPlayerId();
    this.username = getSavedUsername();
    this.callbacks = callbacks;
  }

  public getPlayerId(): string {
    return this.playerId;
  }

  public getUsername(): string {
    return this.username;
  }

  public isConnected(): boolean {
    return Boolean(this.socket?.connected);
  }

  public connect(initial?: { mode?: PlayerMode; outfit?: OutfitId; carId?: string; x?: number; z?: number }) {
    if (this.socket) return;
    try {
      const socket = io({
        path: '/socket.io',
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 8,
        reconnectionDelay: 1200,
      });
      this.socket = socket;

      socket.on('connect', () => {
        socket.emit('player:join', {
          playerId: this.playerId,
          username: this.username,
          mode: initial?.mode ?? 'driving',
          outfit: initial?.outfit ?? 'classic_dark',
          carId: initial?.carId ?? 'matiz',
          x: initial?.x ?? 0,
          z: initial?.z ?? 0,
        });
      });

      socket.on('world:init', (payload: { profile: ServerPlayerProfile; players: MultiplayerPlayerView[]; count: number }) => {
        this.callbacks.onInit?.(payload);
      });
      socket.on('world:count', (payload: { count: number }) => {
        this.callbacks.onCount?.(payload.count);
      });
      socket.on('player:moved', (player: MultiplayerPlayerView) => {
        if (player.playerId !== this.playerId) {
          this.callbacks.onPlayerMoved?.(player);
        }
      });
      socket.on('player:left', (payload: { playerId: string }) => {
        this.callbacks.onPlayerLeft?.(payload.playerId);
      });
      socket.on('player:door', (event: { playerId: string; door: string; open: boolean }) => {
        this.callbacks.onDoorEvent?.(event);
      });
      socket.on('player:cart', (event: { playerId: string; cartCount: number; itemLabel?: string }) => {
        this.callbacks.onCartEvent?.(event);
      });
      socket.on('profile:update', (profile: ServerPlayerProfile) => {
        this.callbacks.onProfileUpdate?.(profile);
      });
      socket.on('chat:message', (msg: ChatMessage) => {
        this.callbacks.onChatMessage?.(msg);
      });
      socket.on('leaderboard:update', (payload: { leaderboard: LeaderboardEntry[] }) => {
        if (Array.isArray(payload?.leaderboard)) {
          this.callbacks.onLeaderboard?.(payload.leaderboard);
        }
      });
    } catch {
      this.socket = null;
    }
  }

  public setUsername(rawName: string, current?: { mode: PlayerMode; outfit: OutfitId; carId: string; x: number; z: number }) {
    this.username = saveUsername(rawName);
    if (this.socket?.connected) {
      this.socket.emit('player:join', {
        playerId: this.playerId,
        username: this.username,
        mode: current?.mode ?? 'driving',
        outfit: current?.outfit ?? 'classic_dark',
        carId: current?.carId ?? 'matiz',
        x: current?.x ?? 0,
        z: current?.z ?? 0,
      });
    }
    return this.username;
  }

  public sendMove(payload: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    mode: PlayerMode;
    outfit: OutfitId;
    carId: string;
    cartCount: number;
  }) {
    if (!this.socket?.connected) return;
    const now = performance.now();
    if (now - this.lastMoveSentAt < 65) return;
    this.lastMoveSentAt = now;
    this.socket.emit('player:move', payload);
  }

  public sendDoor(door: string, open: boolean) {
    if (!this.socket?.connected) return;
    this.socket.emit('player:door', { door, open });
  }

  public sendCart(cartCount: number, itemLabel?: string) {
    if (!this.socket?.connected) return;
    this.socket.emit('player:cart', { cartCount, itemLabel });
  }

  public issueCard(fullName: string, pin: string): Promise<{ ok: boolean; reason?: string; profile?: ServerPlayerProfile }> {
    return new Promise((resolve) => {
      if (!this.socket?.connected) {
        resolve({ ok: false, reason: 'offline' });
        return;
      }
      const timer = window.setTimeout(() => resolve({ ok: false, reason: 'timeout' }), 4500);
      this.socket.once('card:result', (res: { ok: boolean; reason?: string; profile?: ServerPlayerProfile }) => {
        window.clearTimeout(timer);
        resolve(res);
      });
      this.socket.emit('card:issue', { fullName, pin });
    });
  }

  public checkoutCart(
    items: ShopItemId[],
    paymentMethod: 'cash' | 'card',
    cardNumber: string,
  ): Promise<{ ok: boolean; reason?: string; total?: number; purchasedIds?: ShopItemId[]; profile?: ServerPlayerProfile }> {
    return new Promise((resolve) => {
      if (!this.socket?.connected) {
        resolve({ ok: false, reason: 'offline' });
        return;
      }
      const timer = window.setTimeout(() => resolve({ ok: false, reason: 'timeout' }), 4500);
      this.socket.once(
        'cart:result',
        (res: { ok: boolean; reason?: string; total?: number; purchasedIds?: ShopItemId[]; profile?: ServerPlayerProfile }) => {
          window.clearTimeout(timer);
          resolve(res);
        },
      );
      this.socket.emit('cart:checkout', { items, paymentMethod, cardNumber });
    });
  }

  public storeHouseFridge() {
    if (!this.socket?.connected) return;
    this.socket.emit('house:store_fridge');
  }

  public sendChat(text: string) {
    if (!this.socket?.connected) return;
    this.socket.emit('chat:send', { text, sender: this.username });
  }

  public syncStats(wealth: number, xp: number, styleScore?: number, clan?: ClanInfo | null) {
    if (!this.socket?.connected) return;
    this.socket.emit('stats:sync', { wealth, xp, styleScore, clan });
  }

  public disconnect() {
    if (this.socket) {
      this.socket.removeAllListeners();
      this.socket.disconnect();
      this.socket = null;
    }
  }
}
