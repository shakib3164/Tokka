import type { AwardEntry, MatchAwards, MatchSummary, RankedPlayer } from '@tokka/shared';
import type { InternalPlayer } from './types.js';

function avgReaction(p: InternalPlayer): number {
  return p.stats.buzzCount > 0 ? p.stats.totalReactionMs / p.stats.buzzCount : Number.POSITIVE_INFINITY;
}

function buildAwards(players: InternalPlayer[]): MatchAwards {
  let fastestHand: AwardEntry | null = null;
  let bestAvg = Number.POSITIVE_INFINITY;
  let ironDetective: AwardEntry | null = null;
  let bestGuesses = 0;
  let stoolVeteran: AwardEntry | null = null;
  let bestStreak = 0;

  for (const p of players) {
    const avg = avgReaction(p);
    if (avg < bestAvg) {
      bestAvg = avg;
      fastestHand = { playerId: p.id, playerName: p.name, valueLabel: `${Math.round(avg)}ms avg` };
    }
    if (p.stats.correctGuesses > bestGuesses) {
      bestGuesses = p.stats.correctGuesses;
      ironDetective = { playerId: p.id, playerName: p.name, valueLabel: `${bestGuesses} catches` };
    }
    if (p.stats.maxVictimStreak > bestStreak) {
      bestStreak = p.stats.maxVictimStreak;
      stoolVeteran = { playerId: p.id, playerName: p.name, valueLabel: `${bestStreak} rounds` };
    }
  }
  return { fastestHand, ironDetective, stoolVeteran };
}

export function computeMatchSummary(players: InternalPlayer[]): MatchSummary {
  const sorted = [...players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const impactDiff =
      b.stats.correctGuesses + b.stats.successfulSlaps - (a.stats.correctGuesses + a.stats.successfulSlaps);
    if (impactDiff !== 0) return impactDiff;
    return avgReaction(a) - avgReaction(b);
  });

  let currentRank = 1;
  const rankedPlayers: RankedPlayer[] = sorted.map((p, idx) => {
    if (idx > 0 && sorted[idx - 1]?.score !== p.score) currentRank = idx + 1;
    return {
      playerId: p.id,
      name: p.name,
      avatarId: p.avatarId,
      score: p.score,
      rank: currentRank,
    };
  });

  return { rankedPlayers, awards: buildAwards(players) };
}
