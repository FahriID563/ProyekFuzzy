/**
 * gamestate.ts — Modul Game State Parser
 */

export interface GameState {
  round_number: number;
  player_message_count: number;
  round_result_history: ('win' | 'loss')[];
  is_eco_round: boolean;
}

export interface GameStateResult {
  messageFrequency: number;
  roundContext: number;
}

export function parseGameState(gs: GameState): GameStateResult {
  return {
    messageFrequency: calcFrequency(gs.player_message_count),
    roundContext: calcContext(gs),
  };
}

function calcFrequency(count: number): number {
  return Math.min(10, Math.max(0, count));
}

function calcContext(gs: GameState): number {
  const history = gs.round_result_history || [];
  const isEco = gs.is_eco_round || false;

  let consecutiveWins = 0;
  let consecutiveLosses = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i] === 'win') {
      if (consecutiveLosses > 0) break;
      consecutiveWins++;
    } else {
      if (consecutiveWins > 0) break;
      consecutiveLosses++;
    }
  }

  let ctx = 5;
  if (consecutiveWins >= 3) ctx = Math.max(0, 2 - (consecutiveWins - 3) * 0.5);
  else if (consecutiveWins === 2) ctx = 3;
  else if (consecutiveWins === 1) ctx = 4;

  if (consecutiveLosses >= 3) ctx = Math.min(10, 8 + (consecutiveLosses - 3) * 0.5);
  else if (consecutiveLosses === 2) ctx = 6.5;
  else if (consecutiveLosses === 1) ctx = 5.5;

  if (isEco) ctx = Math.min(10, ctx + 2);

  return parseFloat(Math.min(10, Math.max(0, ctx)).toFixed(1));
}

export function describeContext(gs: GameState): string {
  const history = gs.round_result_history || [];
  const parts: string[] = [];
  if (history.length > 0) {
    const last = history[history.length - 1];
    parts.push(`Ronde terakhir: ${last === 'win' ? 'Menang' : 'Kalah'}`);
  }
  let streak = 0;
  let streakType = '';
  for (let i = history.length - 1; i >= 0; i--) {
    if (i === history.length - 1) { streakType = history[i]; streak = 1; }
    else if (history[i] === streakType) streak++;
    else break;
  }
  if (streak >= 2) parts.push(`${streakType === 'win' ? 'Menang' : 'Kalah'} ${streak}x berturut`);
  if (gs.is_eco_round) parts.push('Eco round');
  parts.push(`Ronde ke-${gs.round_number}`);
  return parts.join(' • ');
}
