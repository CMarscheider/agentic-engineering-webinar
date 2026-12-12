import { Injectable, computed, signal } from '@angular/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { botView, chooseBotMove } from '../game/bot';
import type { Card, CardColor } from '../game/cards';
import {
  applyTresPenalty,
  callTres,
  createGameWithPlayers,
  drawCard,
  endTurn,
  playCard,
  takePenalty,
  type GameState,
} from '../game/game';
import {
  toPublicGameState,
  viewFromGameState,
  viewFromPublicState,
  type PublicGameState,
  type TableView,
} from '../game/tableView';
import {
  isPublicGameState,
  type HandRow,
  type MoveKind,
  type MoveRow,
  type PlayerRow,
  type RoomRow,
  type RoomSession,
} from './types';

const ROOM_CODE_KEY = 'tres.roomCode';
const PLAYER_NAME_KEY = 'tres.playerName';
const BOT_DELAY_MS = 700;
const TRES_WINDOW_MS = 3000;
const TAKEOVER_AFTER_MS = 3000;
const STALE_PLAYER_MS = 6000;

const ERROR_MESSAGES: Record<string, string> = {
  ROOM_NOT_FOUND: 'Kein Raum mit diesem Code gefunden.',
  GAME_STARTED: 'Dieses Spiel läuft schon — du kannst nicht mehr beitreten.',
  ROOM_FULL: 'Der Raum ist voll (4 Plätze).',
  INVALID_NAME: 'Bitte gib einen Namen mit 1 bis 20 Zeichen ein.',
  NOT_MEMBER: 'Du gehörst nicht mehr zu diesem Raum.',
  NOT_HOST: 'Nur der Host darf das.',
  AUTH_REQUIRED: 'Die Anmeldung ist fehlgeschlagen. Bitte lade die Seite neu.',
  NOT_FOUND: 'Dieser Platz existiert nicht mehr.',
  NEED_PLAYERS: 'Für eine Runde braucht ihr mindestens 2 Plätze.',
  CANNOT_REMOVE_HOST: 'Der Host kann sich nicht selbst entfernen.',
  HOST_MUST_END: 'Als Host beendest du den Raum, statt ihn zu verlassen.',
  NOT_PLAYING: 'Das Spiel läuft gerade nicht.',
  anonymous_provider_disabled:
    'Mehrspieler ist im Supabase-Projekt noch nicht freigeschaltet ("Allow anonymous sign-ins").',
  'Anonymous sign-ins are disabled':
    'Mehrspieler ist im Supabase-Projekt noch nicht freigeschaltet ("Allow anonymous sign-ins").',
};

export type MultiplayerStep = 'entry' | 'lobby' | 'game' | 'ended';

@Injectable({ providedIn: 'root' })
export class RoomService {
  readonly configured = Boolean(environment.supabaseUrl && environment.supabaseAnonKey);

  readonly step = signal<MultiplayerStep>('entry');
  readonly room = signal<RoomRow | null>(null);
  readonly players = signal<PlayerRow[]>([]);
  readonly publicState = signal<{ state: PublicGameState; version: number } | null>(null);
  readonly selfHand = signal<readonly Card[]>([]);
  readonly fullState = signal<GameState | null>(null);
  readonly userId = signal<string | null>(null);
  readonly selfPlayerId = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly endedMessage = signal<string | null>(null);
  readonly busy = signal(false);
  readonly savedCode = signal<string | null>(this.readStoredCode());
  readonly savedName = signal<string>(this.readStoredName());

  readonly isHost = computed(() => {
    const room = this.room();
    return Boolean(room && this.userId() && room.host_id === this.userId());
  });

  readonly selfPlayer = computed(
    () => this.players().find((player) => player.id === this.selfPlayerId()) ?? null,
  );

  readonly view = computed<TableView | null>(() => {
    const selfId = this.selfPlayerId();
    const room = this.room();
    if (!selfId || !room) return null;

    if (this.isHost()) {
      const state = this.fullState();
      return state ? viewFromGameState(state, selfId, 'host') : null;
    }

    const publicState = this.publicState()?.state;
    if (!publicState) return null;
    return viewFromPublicState(publicState, selfId, this.selfHand(), 'guest');
  });

  readonly stalePlayers = computed(() => {
    const now = Date.now();
    return this.players().filter(
      (player) =>
        player.kind === 'human' &&
        player.id !== this.selfPlayerId() &&
        !player.auto_play &&
        now - Date.parse(player.last_seen_at) > STALE_PLAYER_MS,
    );
  });

  readonly autoPlayedPlayers = computed(() =>
    this.players().filter((player) => player.kind === 'human' && player.auto_play),
  );

  private client: SupabaseClient | null = null;
  private channel: ReturnType<SupabaseClient['channel']> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private commitInFlight = false;
  private commitDirty = false;
  private moveQueue: Promise<void> = Promise.resolve();
  private claiming = false;
  private lastHeartbeatAt = 0;
  private lastPresenceAt = 0;
  private lastTakeoverCheck = 0;
  private lastRefreshAt = 0;
  private lastAutoPlayerId: string | null = null;
  private nextAutoAt = 0;
  private readonly tresDeadlines = new Map<string, number>();

  private readStoredCode(): string | null {
    try {
      return localStorage.getItem(ROOM_CODE_KEY);
    } catch {
      return null;
    }
  }

  private readStoredName(): string {
    try {
      return localStorage.getItem(PLAYER_NAME_KEY) ?? '';
    } catch {
      return '';
    }
  }

  private storeName(name: string): void {
    this.savedName.set(name);
    try {
      localStorage.setItem(PLAYER_NAME_KEY, name);
    } catch {
      // Storage can be unavailable in private mode; the name simply is not remembered.
    }
  }

  private storeCode(code: string | null): void {
    this.savedCode.set(code);
    try {
      if (code) localStorage.setItem(ROOM_CODE_KEY, code);
      else localStorage.removeItem(ROOM_CODE_KEY);
    } catch {
      // Ignore unavailable storage.
    }
  }

  private getClient(): SupabaseClient {
    if (!this.configured) {
      throw new Error('Supabase ist nicht konfiguriert (SUPABASE_URL / SUPABASE_ANON_KEY fehlen).');
    }
    this.client ??= createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
    return this.client;
  }

  async init(): Promise<void> {
    if (!this.configured) return;
    try {
      const { data } = await this.getClient().auth.getSession();
      this.userId.set(data.session?.user.id ?? null);
    } catch {
      this.userId.set(null);
    }
  }

  private async ensureAuth(): Promise<void> {
    const client = this.getClient();
    const { data } = await client.auth.getSession();
    if (data.session) {
      this.userId.set(data.session.user.id);
      return;
    }

    const { data: signedIn, error } = await client.auth.signInAnonymously();
    if (error || !signedIn.user) throw new Error(error?.message ?? 'AUTH_REQUIRED');
    this.userId.set(signedIn.user.id);
  }

  private async call<T>(name: string, args: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.getClient().rpc(name, args);
    if (error) throw new Error(error.message);
    return data as T;
  }

  private describe(error: unknown): string {
    const message =
      error instanceof Error ? error.message : String((error as { message?: string })?.message ?? error);
    for (const [key, text] of Object.entries(ERROR_MESSAGES)) {
      if (message.includes(key)) return text;
    }
    return message || 'Unbekannter Fehler.';
  }

  async createRoom(name: string): Promise<void> {
    return this.openRoom(() => this.call<RoomSession>('create_room', { p_name: name.trim() }), name);
  }

  async joinRoom(code: string, name: string): Promise<void> {
    return this.openRoom(
      () => this.call<RoomSession>('join_room', { p_code: code.trim(), p_name: name.trim() }),
      name,
    );
  }

  private async openRoom(open: () => Promise<RoomSession>, name: string): Promise<void> {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.ensureAuth();
      const session = await open();
      this.selfPlayerId.set(session.player_id);
      this.storeName(name.trim());
      this.storeCode(session.code);
      await this.attach(session.room_id);
    } catch (error) {
      this.error.set(this.describe(error));
    } finally {
      this.busy.set(false);
    }
  }

  /** Reconnects to the room stored in this browser. Returns false if that is not possible. */
  async resume(code = this.savedCode() ?? ''): Promise<boolean> {
    if (!code || this.busy()) return false;
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.ensureAuth();
      const session = await this.call<RoomSession & { auto_play: boolean }>('resume_room', {
        p_code: code.trim(),
      });
      this.selfPlayerId.set(session.player_id);
      await this.attach(session.room_id);
      return true;
    } catch (error) {
      this.storeCode(null);
      this.error.set(this.describe(error));
      return false;
    } finally {
      this.busy.set(false);
    }
  }

  private async attach(roomId: string): Promise<void> {
    this.stopTimers();
    this.unsubscribe();
    this.endedMessage.set(null);
    this.fullState.set(null);
    this.publicState.set(null);
    this.selfHand.set([]);
    this.tresDeadlines.clear();

    const loaded = await this.loadRoom(roomId);
    if (!loaded) return;

    this.subscribe(roomId);
    await this.refreshPlayers();
    const room = this.room();
    if (!room) return;

    if (this.isHost()) await this.loadHostState();
    else await this.loadSelfHand();

    this.step.set(room.status === 'lobby' ? 'lobby' : 'game');
    this.startTimers();
  }

  private async loadRoom(roomId: string): Promise<boolean> {
    const { data, error } = await this.getClient()
      .from('rooms')
      .select('*')
      .eq('id', roomId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) {
      this.handleRoomEnded('Dieser Raum existiert nicht mehr.');
      return false;
    }

    const room = data as RoomRow;
    this.room.set(room);
    if (isPublicGameState(room.public_state)) {
      this.publicState.set({ state: room.public_state, version: Number(room.version) });
    }
    if (room.status !== 'lobby') this.step.set('game');
    return true;
  }

  private async refreshPlayers(): Promise<void> {
    const room = this.room();
    if (!room) return;
    const { data, error } = await this.getClient()
      .from('players')
      .select('*')
      .eq('room_id', room.id)
      .order('seat');
    if (error) return;

    const players = (data ?? []) as PlayerRow[];
    this.players.set(players);

    const self = players.find((player) => player.user_id === this.userId());
    if (self) {
      this.selfPlayerId.set(self.id);
    } else if (this.selfPlayerId()) {
      this.handleRemoved();
    }
  }

  private async loadSelfHand(): Promise<void> {
    const selfId = this.selfPlayerId();
    if (!selfId) return;
    const { data } = await this.getClient()
      .from('hands')
      .select('cards')
      .eq('player_id', selfId)
      .maybeSingle();
    if (data) this.selfHand.set((data.cards ?? []) as Card[]);
  }

  private async loadHostState(): Promise<void> {
    const room = this.room();
    if (!room) return;
    const { data } = await this.getClient()
      .from('host_states')
      .select('state')
      .eq('room_id', room.id)
      .maybeSingle();
    if (data?.state) this.fullState.set(data.state as GameState);
    await this.drainMoves();
  }

  private subscribe(roomId: string): void {
    const client = this.getClient();
    this.channel = client
      .channel(`tres-room-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms' }, (payload) => {
        const row = payload.new as RoomRow;
        if (row?.id === roomId) void this.applyRoomRow(row);
        if (payload.eventType === 'DELETE' && (payload.old as { id?: string })?.id === roomId) {
          this.handleRoomEnded('Der Host hat den Raum beendet.');
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'players' }, (payload) => {
        if ((payload.new as PlayerRow)?.room_id === roomId) void this.refreshPlayers();
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'players' }, () => {
        void this.refreshPlayers();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hands' }, (payload) => {
        if (payload.eventType === 'DELETE') {
          const old = payload.old as { player_id?: string };
          if (old?.player_id === this.selfPlayerId()) this.selfHand.set([]);
          return;
        }
        const row = payload.new as HandRow;
        if (row?.player_id === this.selfPlayerId()) {
          this.selfHand.set((row.cards ?? []) as Card[]);
        }
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'moves' }, (payload) => {
        const row = payload.new as MoveRow;
        if (row?.room_id === roomId) this.enqueueMove(row);
      })
      .subscribe();
  }

  private unsubscribe(): void {
    if (!this.channel) return;
    void this.getClient().removeChannel(this.channel);
    this.channel = null;
  }

  private async applyRoomRow(row: RoomRow): Promise<void> {
    const current = this.room();
    if (!current || row.id !== current.id) return;

    const wasHost = current.host_id === this.userId();
    this.room.set(row);

    if (isPublicGameState(row.public_state)) {
      const known = this.publicState();
      if (!known || Number(row.version) >= known.version) {
        this.publicState.set({ state: row.public_state, version: Number(row.version) });
      }
    }

    if (row.status === 'lobby') this.step.set('lobby');
    else if (this.step() !== 'ended') this.step.set('game');

    const isHostNow = row.host_id === this.userId();
    if (isHostNow && !wasHost) await this.becomeHost();
    else if (!isHostNow && wasHost) {
      this.fullState.set(null);
      await this.loadSelfHand();
    }
  }

  private async becomeHost(): Promise<void> {
    await this.refreshPlayers();
    await this.loadHostState();
    this.scheduleCommit();
  }

  private startTimers(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.tick(), 250);
  }

  private stopTimers(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private async tick(): Promise<void> {
    const room = this.room();
    if (!room || !this.userId()) return;
    const now = Date.now();

    if (now - this.lastHeartbeatAt > 1000) {
      this.lastHeartbeatAt = now;
      void this.call('player_heartbeat', { p_room: room.id }).catch(() => undefined);
      if (this.isHost()) {
        void this.call('host_heartbeat', { p_room: room.id }).catch(() => undefined);
      }
    }

    if (now - this.lastRefreshAt > 2500) {
      this.lastRefreshAt = now;
      void this.refreshPlayers();
      void this.refreshRoom();
    }

    if (this.isHost()) {
      this.hostTick(now);
      await this.flushCommit();
    } else if (now - this.lastTakeoverCheck > 800) {
      this.lastTakeoverCheck = now;
      await this.checkTakeover();
    }
  }

  private async refreshRoom(): Promise<void> {
    const room = this.room();
    if (!room) return;
    const { data } = await this.getClient()
      .from('rooms')
      .select('*')
      .eq('id', room.id)
      .maybeSingle();
    if (!data) {
      this.handleRoomEnded('Der Raum wurde beendet.');
      return;
    }
    await this.applyRoomRow(data as RoomRow);
  }

  private async checkTakeover(): Promise<void> {
    const room = this.room();
    const userId = this.userId();
    if (!room || !userId || this.claiming) return;
    if (room.host_id === userId || room.status === 'finished') return;
    if (Date.now() - Date.parse(room.heartbeat_at) < TAKEOVER_AFTER_MS) return;

    this.claiming = true;
    try {
      const newHost = await this.call<string>('claim_host', { p_room: room.id });
      if (newHost === userId) {
        const updated: RoomRow = {
          ...room,
          host_id: userId,
          heartbeat_at: new Date().toISOString(),
          version: Number(room.version) + 1,
        };
        this.room.set(updated);
        await this.becomeHost();
      }
    } catch {
      // Another player may have taken over first; the next tick re-evaluates.
    } finally {
      this.claiming = false;
    }
  }

  private hostTick(now: number): void {
    if (!this.fullState() || this.fullState()?.status !== 'playing') return;
    this.syncTresDeadlines(now);

    const state = this.fullState();
    if (!state || state.status !== 'playing') return;

    const current = state.players[state.currentPlayerIndex];
    if (current.id !== this.lastAutoPlayerId) {
      this.lastAutoPlayerId = current.id;
      this.nextAutoAt = now + BOT_DELAY_MS;
    }

    if (this.shouldAutoPlay(current) && now >= this.nextAutoAt) {
      this.nextAutoAt = now + BOT_DELAY_MS;
      const move = chooseBotMove(botView(state, state.currentPlayerIndex));
      if (move.kind === 'play') {
        this.applyEngine((game) => playCard(game, move.cardId, move.chosenColor));
      } else if (move.kind === 'take-penalty') {
        this.applyEngine((game) => takePenalty(game));
      } else {
        this.applyEngine((game) => drawCard(game));
      }
    }
  }

  private syncTresDeadlines(now: number): void {
    const state = this.fullState();
    if (!state || state.status !== 'playing') return;

    const open = new Set(state.tresOpen.map((index) => state.players[index].id));
    for (const playerId of [...this.tresDeadlines.keys()]) {
      if (!open.has(playerId)) this.tresDeadlines.delete(playerId);
    }

    for (const index of [...state.tresOpen]) {
      const player = state.players[index];
      if (this.shouldAutoPlay(player)) {
        this.applyEngine((game) => callTres(game, index));
        return;
      }
      if (!this.tresDeadlines.has(player.id)) {
        this.tresDeadlines.set(player.id, now + TRES_WINDOW_MS);
      }
    }

    for (const index of [...state.tresOpen]) {
      const player = state.players[index];
      const deadline = this.tresDeadlines.get(player.id) ?? Number.POSITIVE_INFINITY;
      if (now >= deadline) {
        this.tresDeadlines.delete(player.id);
        this.applyEngine((game) => applyTresPenalty(game, index));
        return;
      }
    }
  }

  private shouldAutoPlay(player: GameState['players'][number]): boolean {
    if (player.kind === 'bot') return true;
    return this.players().some((row) => row.id === player.id && row.auto_play);
  }

  private applyEngine(action: (state: GameState) => GameState): boolean {
    const state = this.fullState();
    if (!state) return false;
    try {
      this.fullState.set(action(state));
      this.commitDirty = true;
      return true;
    } catch (error) {
      console.warn('Zug abgelehnt', error);
      return false;
    }
  }

  private publicPayload(state: GameState): PublicGameState {
    const publicState = toPublicGameState(state);
    return {
      ...publicState,
      players: publicState.players.map((player) => ({
        ...player,
        autoPlay: this.players().find((row) => row.id === player.id)?.auto_play ?? false,
      })),
    };
  }

  private async flushCommit(): Promise<void> {
    if (!this.commitDirty || this.commitInFlight) return;
    const state = this.fullState();
    const room = this.room();
    if (!state || !room || !this.isHost()) return;

    this.commitDirty = false;
    this.commitInFlight = true;
    try {
      await this.call('commit_game', {
        p_room: room.id,
        p_host_state: state,
        p_public_state: this.publicPayload(state),
        p_hands: state.players.map((player) => ({ player_id: player.id, cards: player.hand })),
      });
    } catch (error) {
      this.commitDirty = true;
      console.warn('Spielstand konnte nicht gespeichert werden', error);
    } finally {
      this.commitInFlight = false;
    }
  }

  private scheduleCommit(): void {
    this.commitDirty = true;
    setTimeout(() => void this.flushCommit(), 0);
  }

  private enqueueMove(row: MoveRow): void {
    this.moveQueue = this.moveQueue.then(() => this.handleMove(row)).catch(() => undefined);
  }

  private async handleMove(row: MoveRow): Promise<void> {
    const room = this.room();
    if (!room || !this.isHost() || row.room_id !== room.id) return;

    const state = this.fullState();
    if (!state || state.status !== 'playing') {
      await this.deleteMove(row.id);
      return;
    }

    const index = state.players.findIndex((player) => player.id === row.player_id);
    if (index < 0) {
      await this.deleteMove(row.id);
      return;
    }

    let applied = false;
    if (row.kind === 'call-tres') {
      applied = this.applyEngine((game) => callTres(game, index));
    } else if (state.currentPlayerIndex === index) {
      if (row.kind === 'play') {
        applied = this.applyEngine((game) => playCard(game, row.card_id ?? '', row.color ?? undefined));
      } else if (row.kind === 'draw') {
        applied = this.applyEngine((game) => drawCard(game));
      } else if (row.kind === 'take-penalty') {
        applied = this.applyEngine((game) => takePenalty(game));
      } else if (row.kind === 'end-turn') {
        applied = this.applyEngine((game) => endTurn(game));
      }
    }

    if (applied) this.scheduleCommit();
    await this.deleteMove(row.id);
  }

  private async drainMoves(): Promise<void> {
    const room = this.room();
    if (!room) return;
    const { data } = await this.getClient()
      .from('moves')
      .select('*')
      .eq('room_id', room.id)
      .order('id');
    for (const move of (data ?? []) as MoveRow[]) {
      this.enqueueMove(move);
    }
    await this.moveQueue;
  }

  private async deleteMove(id: number): Promise<void> {
    await this.getClient().from('moves').delete().eq('id', id);
  }

  async perform(kind: MoveKind, cardId?: string, color?: CardColor): Promise<void> {
    const room = this.room();
    if (!room) return;

    if (this.isHost()) {
      if (kind === 'play') this.applyEngine((game) => playCard(game, cardId ?? '', color));
      else if (kind === 'draw') this.applyEngine((game) => drawCard(game));
      else if (kind === 'take-penalty') this.applyEngine((game) => takePenalty(game));
      else if (kind === 'end-turn') this.applyEngine((game) => endTurn(game));
      else {
        const selfIndex = this.fullState()?.players.findIndex(
          (player) => player.id === this.selfPlayerId(),
        );
        if (selfIndex !== undefined && selfIndex >= 0) {
          this.applyEngine((game) => callTres(game, selfIndex));
        }
      }
      return;
    }

    try {
      await this.call('submit_move', {
        p_room: room.id,
        p_kind: kind,
        p_card_id: cardId ?? null,
        p_color: color ?? null,
      });
    } catch (error) {
      this.error.set(this.describe(error));
    }
  }

  async startRound(): Promise<void> {
    if (!this.isHost() || this.busy()) return;
    const room = this.room();
    if (!room) return;

    this.busy.set(true);
    this.error.set(null);
    try {
      await this.fillEmptySeats();
      await this.refreshPlayers();
      const players = [...this.players()].sort((a, b) => a.seat - b.seat);
      if (players.length < 2) throw new Error('NEED_PLAYERS');

      const state = createGameWithPlayers(
        players.map((player) => ({ id: player.id, name: player.name, kind: player.kind })),
      );
      this.fullState.set(state);
      await this.flushCommitNow();

      this.step.set('game');
      this.lastAutoPlayerId = null;
      this.nextAutoAt = 0;
      this.tresDeadlines.clear();
    } catch (error) {
      this.error.set(this.describe(error));
    } finally {
      this.busy.set(false);
    }
  }

  private async flushCommitNow(): Promise<void> {
    const started = Date.now();
    while (this.commitInFlight && Date.now() - started < 2000) {
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    this.commitDirty = true;
    await this.flushCommit();
  }

  private async fillEmptySeats(): Promise<void> {
    const room = this.room();
    if (!room) return;
    const taken = new Set(this.players().map((player) => player.seat));
    for (let seat = 0; seat < 4; seat++) {
      if (!taken.has(seat)) {
        await this.call('add_bot', { p_room: room.id, p_name: `Bot ${seat + 1}` });
      }
    }
  }

  async addBot(): Promise<void> {
    const room = this.room();
    if (!room || !this.isHost()) return;
    try {
      await this.call('add_bot', {
        p_room: room.id,
        p_name: `Bot ${this.players().length + 1}`,
      });
      await this.refreshPlayers();
    } catch (error) {
      this.error.set(this.describe(error));
    }
  }

  async removePlayer(playerId: string): Promise<void> {
    const room = this.room();
    if (!room || !this.isHost()) return;
    try {
      await this.call('remove_player', { p_room: room.id, p_player: playerId });
      await this.refreshPlayers();
    } catch (error) {
      this.error.set(this.describe(error));
    }
  }

  async setAutoPlay(playerId: string, autoPlay: boolean): Promise<void> {
    const room = this.room();
    if (!room || !this.isHost()) return;
    try {
      await this.call('set_auto_play', {
        p_room: room.id,
        p_player: playerId,
        p_auto: autoPlay,
      });
      await this.refreshPlayers();
      this.scheduleCommit();
    } catch (error) {
      this.error.set(this.describe(error));
    }
  }

  async leave(): Promise<void> {
    const room = this.room();
    try {
      if (room) {
        if (this.isHost()) await this.call('end_room', { p_room: room.id });
        else if (room.status === 'lobby') await this.call('leave_room', { p_room: room.id });
      }
    } catch {
      // Leaving must always work locally, even if the server call fails.
    }
    this.storeCode(null);
    this.resetRoom();
  }

  backToEntry(): void {
    this.storeCode(null);
    this.resetRoom();
  }

  clearError(): void {
    this.error.set(null);
  }

  private resetRoom(): void {
    this.stopTimers();
    this.unsubscribe();
    this.room.set(null);
    this.players.set([]);
    this.publicState.set(null);
    this.selfHand.set([]);
    this.fullState.set(null);
    this.selfPlayerId.set(null);
    this.endedMessage.set(null);
    this.error.set(null);
    this.tresDeadlines.clear();
    this.lastAutoPlayerId = null;
    this.step.set('entry');
  }

  private handleRemoved(): void {
    if (!this.room() || this.step() === 'entry' || this.step() === 'ended') return;
    this.endedMessage.set('Du wurdest aus diesem Raum entfernt.');
    this.stopTimers();
    this.unsubscribe();
    this.fullState.set(null);
    this.publicState.set(null);
    this.storeCode(null);
    this.step.set('ended');
  }

  private handleRoomEnded(message: string): void {
    if (this.step() === 'entry' || (this.step() === 'ended' && this.endedMessage() === message)) return;
    this.stopTimers();
    this.unsubscribe();
    this.fullState.set(null);
    this.publicState.set(null);
    this.selfHand.set([]);
    this.storeCode(null);
    this.endedMessage.set(message);
    this.step.set('ended');
  }

  readonly supportMessages = {
    missingConfig:
      'Mehrspieler ist nicht konfiguriert. Setze SUPABASE_URL und SUPABASE_ANON_KEY und starte neu.',
  };
}
