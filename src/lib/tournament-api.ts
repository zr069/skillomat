import { api, ApiError } from "./api";

const TOKEN_KEY = "skillomat_access_token";
const getToken = () => localStorage.getItem(TOKEN_KEY) || "";

export interface Tournament {
  id: string;
  name: string;
  description: string;
  game_id: string;
  start_date: string;
  end_date: string;
  status: "upcoming" | "active" | "ended";
  entry_fee: string;
  prize_pool: string;
  max_participants: number;
  participant_count: number;
  image_url?: string;
  is_participant?: boolean;
  leaderboard?: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  user_id: string;
  username: string;
  best_score: number;
  rank: number;
}

export interface TournamentScore {
  id: string;
  tournament_id: string;
  user_id: string;
  score: number;
  score_type: string;
  created_at: string;
}

export async function listTournaments(status?: string): Promise<Tournament[]> {
  const params = status ? `?status=${status}` : "";
  const token = getToken();
  const data = await api<Tournament[] | { tournaments: Tournament[] }>(`/api/tournaments${params}`, token ? { token } : {});
  if (Array.isArray(data)) return data;
  return data.tournaments || [];
}

export async function getTournament(id: string): Promise<Tournament> {
  return api<Tournament>(`/api/tournaments/${id}`, { token: getToken() });
}

export async function joinTournament(id: string): Promise<void> {
  await api(`/api/tournaments/${id}/join`, {
    method: "POST",
    token: getToken(),
  });
}

export async function submitScore(id: string, score: number, scoreType = "wpm"): Promise<TournamentScore> {
  return api<TournamentScore>(`/api/tournaments/${id}/score`, {
    method: "POST",
    token: getToken(),
    body: { score, score_type: scoreType },
  });
}

export async function getLeaderboard(id: string): Promise<LeaderboardEntry[]> {
  const data = await api<LeaderboardEntry[] | { leaderboard: LeaderboardEntry[] }>(`/api/tournaments/${id}/leaderboard`);
  if (Array.isArray(data)) return data;
  return data.leaderboard || [];
}

export { ApiError };
