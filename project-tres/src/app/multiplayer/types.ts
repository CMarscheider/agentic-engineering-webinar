import type { Card } from '../game/cards';
import type { PublicGameState } from '../game/tableView';

export type RoomStatus = 'lobby' | 'playing' | 'finished';
export type MoveKind = 'play' | 'draw' | 'take-penalty' | 'end-turn' | 'call-tres';

export interface RoomRow {
  id: string;
  code: string;
  host_id: string;
  status: RoomStatus;
  created_at: string;
  heartbeat_at: string;
  public_state: PublicGameState | Record<string, never>;
  version: number;
}

export interface PlayerRow {
  id: string;
  room_id: string;
  user_id: string | null;
  name: string;
  seat: number;
  kind: 'human' | 'bot';
  hand_count: number;
  auto_play: boolean;
  last_seen_at: string;
  joined_at: string;
}

export interface HandRow {
  player_id: string;
  room_id: string;
  cards: Card[];
  updated_at: string;
}

export interface MoveRow {
  id: number;
  room_id: string;
  player_id: string;
  kind: MoveKind;
  card_id: string | null;
  color: 'red' | 'yellow' | 'green' | 'blue' | null;
  created_at: string;
}

export interface RoomSession {
  room_id: string;
  code: string;
  player_id: string;
  seat: number;
  status: RoomStatus;
  host_id: string;
}

export function isPublicGameState(value: unknown): value is PublicGameState {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as PublicGameState).players) &&
    typeof (value as PublicGameState).currentPlayerId === 'string'
  );
}
