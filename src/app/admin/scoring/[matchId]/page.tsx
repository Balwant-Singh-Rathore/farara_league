'use client'
import { useState, use, useRef } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  getMatch, getInnings, createInnings, updateInnings, updateMatch,
  createOver, addBall, upsertBattingScorecard, upsertBowlingScorecard,
  addMatchEvent, getBattingScorecard, getBowlingScorecard, getLastBalls,
  deleteBall, getLegalBallCount,
} from '@/services/matches'
import { getTeamStanding, upsertStanding } from '@/services/standings'
import { getPlayerStats, upsertPlayerStats } from '@/services/players'
import { QUERY_KEYS } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { toast } from 'sonner'
import Link from 'next/link'
import { ChevronLeft, Zap, RotateCcw, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Match, Innings } from '@/types/database'

const MIN_PLAYERS = 11

// ─── Toss ──────────────────────────────────────────────────────────────────

function TossSection({ match, onUpdate }: { match: Match; onUpdate: (data: Partial<Match>) => void }) {
  const [tossWinner, setTossWinner] = useState(match.toss_winner_id || '')
  const [tossDecision, setTossDecision] = useState(match.toss_decision || '')

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const team1Count = (match.team1 as any)?.team_players?.length || 0
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const team2Count = (match.team2 as any)?.team_players?.length || 0
  const teamsReady = team1Count >= MIN_PLAYERS && team2Count >= MIN_PLAYERS

  return (
    <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-5 space-y-4">
      <h3 className="font-bold text-[#0D1635]">Toss</h3>
      {!teamsReady && (
        <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Both teams need at least {MIN_PLAYERS} players.{' '}
            {match.team1?.name}: {team1Count},{' '}
            {match.team2?.name}: {team2Count}
          </span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Toss Winner</Label>
          <Select value={tossWinner} onValueChange={setTossWinner}>
            <SelectTrigger><SelectValue placeholder="Select team" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={match.team1_id}>{match.team1?.name}</SelectItem>
              <SelectItem value={match.team2_id}>{match.team2?.name}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Decision</Label>
          <Select value={tossDecision} onValueChange={setTossDecision}>
            <SelectTrigger><SelectValue placeholder="Bat or Bowl" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="bat">Bat First</SelectItem>
              <SelectItem value="bowl">Bowl First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button
        variant="cricket"
        className="rounded-xl"
        onClick={() => {
          const battingFirst = tossDecision === 'bat'
            ? tossWinner
            : (tossWinner === match.team1_id ? match.team2_id : match.team1_id)
          onUpdate({ toss_winner_id: tossWinner, toss_decision: tossDecision as 'bat' | 'bowl', batting_first_id: battingFirst, status: 'live' })
        }}
        disabled={!tossWinner || !tossDecision || !teamsReady}
      >
        Save Toss & Start Match
      </Button>
    </div>
  )
}

// ─── Ball Display ──────────────────────────────────────────────────────────

function BallDot({ label, type }: { label: string; type: 'dot' | 'run' | 'four' | 'six' | 'wicket' | 'wide' | 'noball' }) {
  const cls = {
    dot:    'bg-[#EEF2FF] text-[#94A3C4]',
    run:    'bg-[#EEF2FF] text-[#0D1635] font-semibold',
    four:   'bg-blue-100 text-blue-700 font-black ring-1 ring-blue-300',
    six:    'bg-green-100 text-green-700 font-black ring-1 ring-green-300',
    wicket: 'bg-red-100 text-red-700 font-black ring-1 ring-red-300',
    wide:   'bg-amber-100 text-amber-700 font-semibold',
    noball: 'bg-orange-100 text-orange-700 font-semibold',
  }
  return (
    <div className={cn('h-8 w-8 rounded-full flex items-center justify-center text-xs', cls[type])}>
      {label}
    </div>
  )
}

// ─── Wicket Dialog ────────────────────────────────────────────────────────

interface WicketDialogProps {
  bowlingTeamPlayers: Array<{ player_id: string; player?: { name: string } }>
  pendingRuns: number
  isFreeHit: boolean
  onConfirm: (wicketType: string, fielderId: string | null) => void
  onCancel: () => void
}

function WicketDialog({ bowlingTeamPlayers, pendingRuns, isFreeHit, onConfirm, onCancel }: WicketDialogProps) {
  const [wicketType, setWicketType] = useState(isFreeHit ? 'run_out' : 'bowled')
  const [fielderId, setFielderId] = useState('')
  const needsFielder = ['caught', 'run_out', 'stumped'].includes(wicketType)

  return (
    <Dialog open onOpenChange={open => { if (!open) onCancel() }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-[#0D1635]">Record Wicket</DialogTitle>
        </DialogHeader>
        {isFreeHit && (
          <div className="flex items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-700 font-semibold">
            🟡 FREE HIT — only Run Out is valid
          </div>
        )}
        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label>Wicket Type</Label>
            <Select value={wicketType} onValueChange={v => { setWicketType(v); setFielderId('') }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {!isFreeHit && <SelectItem value="bowled">Bowled</SelectItem>}
                {!isFreeHit && <SelectItem value="caught">Caught</SelectItem>}
                <SelectItem value="run_out">Run Out</SelectItem>
                {!isFreeHit && <SelectItem value="lbw">LBW</SelectItem>}
                {!isFreeHit && <SelectItem value="stumped">Stumped</SelectItem>}
                {!isFreeHit && <SelectItem value="hit_wicket">Hit Wicket</SelectItem>}
              </SelectContent>
            </Select>
          </div>

          {needsFielder && (
            <div className="space-y-1.5">
              <Label>
                {wicketType === 'caught' ? 'Caught by' : wicketType === 'stumped' ? 'Stumped by' : 'Run out by'}
              </Label>
              <Select value={fielderId} onValueChange={setFielderId}>
                <SelectTrigger><SelectValue placeholder="Select fielder" /></SelectTrigger>
                <SelectContent>
                  {bowlingTeamPlayers.map(tp => (
                    <SelectItem key={tp.player_id} value={tp.player_id}>
                      {tp.player?.name || tp.player_id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {pendingRuns > 0 && (
            <div className="p-3 rounded-xl bg-[#EEF2FF] text-sm text-[#4A5578]">
              Runs scored before wicket: <strong className="text-[#0D1635]">{pendingRuns}</strong>
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
          <Button
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl"
            onClick={() => onConfirm(wicketType, needsFielder ? (fielderId || null) : null)}
          >
            Record Wicket
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Scoring Panel ────────────────────────────────────────────────────────

interface ScoringPanelProps {
  match: Match
  innings: Innings
  inningsNumber: 1 | 2
  targetScore?: number
  onInningsUpdate: (id: string, data: Partial<Innings>) => void
  onInningsComplete: () => void
  onMatchAutoComplete: (winnerId: string, resultText: string) => void
}

function ScoringPanel({ match, innings, inningsNumber, targetScore, onInningsUpdate, onInningsComplete, onMatchAutoComplete }: ScoringPanelProps) {
  const qc = useQueryClient()

  const [striker, setStriker]                 = useState('')
  const [nonStriker, setNonStriker]           = useState('')
  const [bowler, setBowler]                   = useState('')
  const [currentOverId, setCurrentOverId]     = useState<string | null>(null)
  const [ballInOver, setBallInOver]           = useState(0)
  const [currentOverBalls, setCurrentOverBalls] = useState<Array<{ label: string; type: 'dot'|'run'|'four'|'six'|'wicket'|'wide'|'noball' }>>([])
  const [isRecording, setIsRecording]         = useState(false)
  const [showWicketDialog, setShowWicketDialog] = useState(false)
  const [pendingRuns, setPendingRuns]         = useState(0)
  const [isFreeHit, setIsFreeHit]             = useState(false)
  const [lastOverBowlerId, setLastOverBowlerId] = useState<string | null>(null)
  const lastBallTimeRef                       = useRef(0)

  const battingTeamId  = (innings.batting_team as { id: string } | null)?.id
  const battingTeam    = match.team1?.id === battingTeamId ? match.team1 : match.team2
  const bowlingTeam    = match.team1?.id === battingTeamId ? match.team2 : match.team1
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const teamPlayers        = (battingTeam  as any)?.team_players || []
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bowlingTeamPlayers = (bowlingTeam as any)?.team_players  || []
  const bowlingTeamId      = match.team1?.id === battingTeamId ? match.team2?.id : match.team1?.id

  const { data: battingCards }  = useQuery({ queryKey: ['batting-scorecard',  innings.id], queryFn: () => getBattingScorecard(innings.id) })
  const { data: bowlingCards }  = useQuery({ queryKey: ['bowling-scorecard',  innings.id], queryFn: () => getBowlingScorecard(innings.id) })
  const { data: lastBalls }     = useQuery({ queryKey: ['last-balls', innings.id], queryFn: () => getLastBalls(innings.id, 12) })

  function oversToBalls(overs: number): number {
    const full    = Math.floor(overs)
    const partial = Math.round((overs - full) * 10)
    return full * 6 + partial
  }

  function ballsToOvers(balls: number): number {
    return parseFloat(`${Math.floor(balls / 6)}.${balls % 6}`)
  }

  async function recordBall(runs: number, extras: { wide?: boolean; noBall?: boolean; wicket?: boolean; wicketType?: string; fielderId?: string | null }) {
    const now = Date.now()
    if (now - lastBallTimeRef.current < 3000) {
      toast.error('Wait 3 seconds before recording next ball')
      return
    }
    if (!striker || !bowler) {
      toast.error('Select striker and bowler first')
      return
    }
    if (isRecording) return

    // Prevent same bowler in consecutive overs
    if (bowler === lastOverBowlerId && ballInOver === 0 && !currentOverId) {
      const bowlerName = bowlingTeamPlayers.find((p: { player_id: string; player?: { name: string } }) => p.player_id === bowler)?.player?.name || 'This bowler'
      toast.error(`${bowlerName} bowled the last over — select a different bowler`)
      return
    }

    setIsRecording(true)
    lastBallTimeRef.current = now

    try {
      let overId = currentOverId
      if (!overId) {
        const overNumber = Math.floor(innings.total_overs) + 1
        const newOver = await createOver({
          innings_id: innings.id,
          over_number: overNumber,
          bowler_id: bowler,
          runs_in_over: 0,
          wickets_in_over: 0,
          is_maiden: false,
        })
        overId = newOver.id
        setCurrentOverId(overId)
      }

      const isLegalBall = !extras.wide && !extras.noBall
      const isFour      = runs === 4 && isLegalBall
      const isSix       = runs === 6 && isLegalBall

      await addBall({
        over_id:      overId,
        innings_id:   innings.id,
        ball_number:  ballInOver + 1,
        batsman_id:   striker,
        bowler_id:    bowler,
        runs,
        is_four:      isFour,
        is_six:       isSix,
        is_wide:      extras.wide   || false,
        is_no_ball:   extras.noBall || false,
        is_bye:       false,
        is_leg_bye:   false,
        is_wicket:    extras.wicket || false,
        wicket_type:  extras.wicketType as never || null,
        fielder_id:   extras.fielderId || null,
        commentary:   null,
      })

      // ── Innings totals ─────────────────────────────────────
      const extraRuns   = (extras.wide ? 1 : 0) + (extras.noBall ? 1 : 0)
      const newRuns     = innings.total_runs + runs + extraRuns
      const newWickets  = innings.total_wickets + (extras.wicket ? 1 : 0)

      let newBallInOver = ballInOver
      let newOvers      = innings.total_overs
      let overJustCompleted = false

      if (isLegalBall) {
        newBallInOver = ballInOver + 1

        // Compute new striker/non-striker based on runs + wicket
        let newStrikerVal    = striker
        let newNonStrikerVal = nonStriker

        if (extras.wicket) {
          if (runs % 2 === 1) {
            // Odd runs + wicket: non-striker ran to striker end; new batsman at non-striker end
            newStrikerVal    = nonStriker
            newNonStrikerVal = ''
          } else {
            // Even runs + wicket: striker is out; new batsman at striker end
            newStrikerVal = ''
          }
        } else if (runs % 2 === 1) {
          // Odd runs, no wicket: swap
          newStrikerVal    = nonStriker
          newNonStrikerVal = striker
        }

        if (newBallInOver >= 6) {
          newOvers          = Math.floor(innings.total_overs) + 1
          newBallInOver     = 0
          overJustCompleted = true
          setCurrentOverId(null)
          setBallInOver(0)
          setCurrentOverBalls([])
          // Over-end: swap on top of mid-over rotation
          setStriker(newNonStrikerVal)
          setNonStriker(newStrikerVal)
          // Save last over bowler + clear for next over
          setLastOverBowlerId(bowler)
          setBowler('')
        } else {
          newOvers = parseFloat((Math.floor(innings.total_overs) + newBallInOver * 0.1).toFixed(1))
          setBallInOver(newBallInOver)
          setStriker(newStrikerVal)
          setNonStriker(newNonStrikerVal)
        }
      }

      // Free hit: set after no-ball, clear after next legal delivery
      if (extras.noBall) {
        setIsFreeHit(true)
      } else if (isLegalBall) {
        setIsFreeHit(false)
      }

      // ── Current over ball display ──────────────────────────
      if (isLegalBall || extras.wide || extras.noBall) {
        const ballType =
          extras.wicket ? 'wicket' :
          isSix         ? 'six'    :
          isFour        ? 'four'   :
          extras.wide   ? 'wide'   :
          extras.noBall ? 'noball' :
          runs === 0    ? 'dot'    : 'run'
        const ballLabel =
          extras.wide   ? 'Wd' :
          extras.noBall ? 'NB' :
          extras.wicket ? 'W'  :
          runs === 0    ? '·'  : String(runs)

        if (overJustCompleted) {
          setCurrentOverBalls([])
        } else {
          setCurrentOverBalls(prev => [...prev, { label: ballLabel, type: ballType }])
        }
      }

      onInningsUpdate(innings.id, { total_runs: newRuns, total_wickets: newWickets, total_overs: newOvers })

      // ── Match event ────────────────────────────────────────
      await addMatchEvent({
        match_id:         match.id,
        innings_id:       innings.id,
        event_type:       extras.wicket ? 'wicket' : isFour ? 'four' : isSix ? 'six' : 'ball',
        description:      extras.wide
          ? `Wide ball, ${runs} extra${runs !== 1 ? 's' : ''}`
          : extras.noBall
            ? `No ball, ${runs} run${runs !== 1 ? 's' : ''}`
            : extras.wicket
              ? `Wicket! ${extras.wicketType?.replace('_', ' ')}`
              : `${runs} run${runs !== 1 ? 's' : ''}`,
        over_number:      innings.total_overs,
        runs_at_event:    newRuns,
        wickets_at_event: newWickets,
      })

      // ── Batting scorecard ──────────────────────────────────
      const prevBatCard = battingCards?.find(c => c.player_id === striker)
      await upsertBattingScorecard({
        innings_id:    innings.id,
        player_id:     striker,
        runs:          (prevBatCard?.runs        || 0) + (isLegalBall ? runs : 0),
        balls_faced:   (prevBatCard?.balls_faced || 0) + (isLegalBall ? 1 : 0),
        fours:         (prevBatCard?.fours       || 0) + (isFour ? 1 : 0),
        sixes:         (prevBatCard?.sixes       || 0) + (isSix  ? 1 : 0),
        is_out:        extras.wicket ? true : (prevBatCard?.is_out || false),
        is_not_out:    extras.wicket ? false : (!prevBatCard?.is_out),
        dismissal_type: extras.wicketType || prevBatCard?.dismissal_type || null,
        fielder_id:    extras.fielderId   || prevBatCard?.fielder_id    || null,
        strike_rate:   0,
        batting_position: prevBatCard?.batting_position || (battingCards?.length || 0) + 1,
      })

      // ── Bowling scorecard ──────────────────────────────────
      const prevBowlCard = bowlingCards?.find(c => c.player_id === bowler)
      const prevBowlerLegalBalls = oversToBalls(prevBowlCard?.overs || 0)
      const newBowlerLegalBalls  = prevBowlerLegalBalls + (isLegalBall ? 1 : 0)
      const newBowlerOvers       = ballsToOvers(newBowlerLegalBalls)
      await upsertBowlingScorecard({
        innings_id:    innings.id,
        player_id:     bowler,
        overs:         newBowlerOvers,
        wickets:       (prevBowlCard?.wickets       || 0) + (extras.wicket ? 1 : 0),
        runs_conceded: (prevBowlCard?.runs_conceded || 0) + runs + extraRuns,
        maidens:       prevBowlCard?.maidens || 0,
        economy:       newBowlerOvers > 0 ? ((prevBowlCard?.runs_conceded || 0) + runs + extraRuns) / newBowlerOvers : 0,
        wides:         (prevBowlCard?.wides    || 0) + (extras.wide   ? 1 : 0),
        no_balls:      (prevBowlCard?.no_balls || 0) + (extras.noBall ? 1 : 0),
      })

      qc.invalidateQueries({ queryKey: ['innings',           match.id] })
      qc.invalidateQueries({ queryKey: ['batting-scorecard', innings.id] })
      qc.invalidateQueries({ queryKey: ['bowling-scorecard', innings.id] })
      qc.invalidateQueries({ queryKey: ['last-balls',        innings.id] })

      // ── Player Statistics (season aggregate) ──────────────
      if (match.season_id) {
        const seasonId = match.season_id
        const [prevBatStats, prevBowlStats] = await Promise.all([
          getPlayerStats(striker, seasonId),
          getPlayerStats(bowler,  seasonId),
        ])

        // Batting stats for striker
        const prevInningsScore = prevBatCard?.runs || 0
        const newInningsScore  = prevInningsScore + (isLegalBall ? runs : 0)
        const crossedFifty     = prevInningsScore < 50  && newInningsScore >= 50
        const crossedHundred   = prevInningsScore < 100 && newInningsScore >= 100
        const isFirstBatBall   = !prevBatCard
        const newBatRuns    = (prevBatStats?.total_runs  || 0) + (isLegalBall ? runs : 0)
        const newBatBalls   = (prevBatStats?.balls_faced || 0) + (isLegalBall ? 1 : 0)
        const newBatInnings = (prevBatStats?.innings_batted || 0) + (isFirstBatBall ? 1 : 0)
        await upsertPlayerStats({
          player_id: striker,
          season_id: seasonId,
          team_id: battingTeamId || null,
          matches_played:       prevBatStats?.matches_played || 0,
          innings_batted:       newBatInnings,
          total_runs:           newBatRuns,
          balls_faced:          newBatBalls,
          fours:                (prevBatStats?.fours   || 0) + (isFour ? 1 : 0),
          sixes:                (prevBatStats?.sixes   || 0) + (isSix  ? 1 : 0),
          fifties:              (prevBatStats?.fifties || 0) + (crossedFifty   ? 1 : 0),
          hundreds:             (prevBatStats?.hundreds|| 0) + (crossedHundred ? 1 : 0),
          highest_score:        Math.max(prevBatStats?.highest_score || 0, newInningsScore),
          not_outs:             prevBatStats?.not_outs || 0,
          batting_average:      newBatInnings > 0 ? newBatRuns / newBatInnings : 0,
          batting_strike_rate:  newBatBalls   > 0 ? (newBatRuns / newBatBalls) * 100 : 0,
          innings_bowled:       prevBatStats?.innings_bowled || 0,
          overs_bowled:         prevBatStats?.overs_bowled  || 0,
          wickets:              prevBatStats?.wickets        || 0,
          runs_conceded:        prevBatStats?.runs_conceded  || 0,
          best_bowling_wickets: prevBatStats?.best_bowling_wickets || 0,
          best_bowling_runs:    prevBatStats?.best_bowling_runs    || 0,
          bowling_average:      prevBatStats?.bowling_average     || 0,
          economy:              prevBatStats?.economy              || 0,
          bowling_strike_rate:  prevBatStats?.bowling_strike_rate || 0,
          catches:              prevBatStats?.catches   || 0,
          stumpings:            prevBatStats?.stumpings || 0,
          run_outs:             prevBatStats?.run_outs  || 0,
          player_of_match_count: prevBatStats?.player_of_match_count || 0,
        })

        // Bowling stats for bowler
        const isFirstBowlBall  = !prevBowlCard
        const newBowlWickets   = (prevBowlStats?.wickets      || 0) + (extras.wicket ? 1 : 0)
        const newBowlRuns      = (prevBowlStats?.runs_conceded || 0) + runs + extraRuns
        const prevBowlBalls    = oversToBalls(prevBowlStats?.overs_bowled || 0)
        const newBowlBalls     = prevBowlBalls + (isLegalBall ? 1 : 0)
        const newBowlOvers     = ballsToOvers(newBowlBalls)
        const realBowlOvers    = newBowlBalls / 6
        await upsertPlayerStats({
          player_id: bowler,
          season_id: seasonId,
          team_id: bowlingTeamId || null,
          matches_played:       prevBowlStats?.matches_played || 0,
          innings_batted:       prevBowlStats?.innings_batted || 0,
          total_runs:           prevBowlStats?.total_runs     || 0,
          balls_faced:          prevBowlStats?.balls_faced    || 0,
          fours:                prevBowlStats?.fours          || 0,
          sixes:                prevBowlStats?.sixes          || 0,
          fifties:              prevBowlStats?.fifties        || 0,
          hundreds:             prevBowlStats?.hundreds       || 0,
          highest_score:        prevBowlStats?.highest_score  || 0,
          not_outs:             prevBowlStats?.not_outs       || 0,
          batting_average:      prevBowlStats?.batting_average     || 0,
          batting_strike_rate:  prevBowlStats?.batting_strike_rate || 0,
          innings_bowled:       (prevBowlStats?.innings_bowled || 0) + (isFirstBowlBall ? 1 : 0),
          overs_bowled:         newBowlOvers,
          wickets:              newBowlWickets,
          runs_conceded:        newBowlRuns,
          best_bowling_wickets: prevBowlStats?.best_bowling_wickets || 0,
          best_bowling_runs:    prevBowlStats?.best_bowling_runs    || 0,
          bowling_average:      newBowlWickets > 0 ? newBowlRuns / newBowlWickets : 0,
          economy:              realBowlOvers  > 0 ? newBowlRuns / realBowlOvers  : 0,
          bowling_strike_rate:  newBowlWickets > 0 ? newBowlBalls / newBowlWickets : 0,
          catches:              prevBowlStats?.catches   || 0,
          stumpings:            prevBowlStats?.stumpings || 0,
          run_outs:             prevBowlStats?.run_outs  || 0,
          player_of_match_count: prevBowlStats?.player_of_match_count || 0,
        })

        // Fielding stats (catches / stumpings / run-outs)
        if (extras.wicket && extras.fielderId) {
          const fId            = extras.fielderId
          const prevFieldStats = await getPlayerStats(fId, seasonId)
          await upsertPlayerStats({
            player_id: fId,
            season_id: seasonId,
            team_id:   bowlingTeamId || null,
            matches_played:       prevFieldStats?.matches_played || 0,
            innings_batted:       prevFieldStats?.innings_batted || 0,
            total_runs:           prevFieldStats?.total_runs     || 0,
            balls_faced:          prevFieldStats?.balls_faced    || 0,
            fours:                prevFieldStats?.fours          || 0,
            sixes:                prevFieldStats?.sixes          || 0,
            fifties:              prevFieldStats?.fifties        || 0,
            hundreds:             prevFieldStats?.hundreds       || 0,
            highest_score:        prevFieldStats?.highest_score  || 0,
            not_outs:             prevFieldStats?.not_outs       || 0,
            batting_average:      prevFieldStats?.batting_average     || 0,
            batting_strike_rate:  prevFieldStats?.batting_strike_rate || 0,
            innings_bowled:       prevFieldStats?.innings_bowled || 0,
            overs_bowled:         prevFieldStats?.overs_bowled   || 0,
            wickets:              prevFieldStats?.wickets        || 0,
            runs_conceded:        prevFieldStats?.runs_conceded  || 0,
            best_bowling_wickets: prevFieldStats?.best_bowling_wickets || 0,
            best_bowling_runs:    prevFieldStats?.best_bowling_runs    || 0,
            bowling_average:      prevFieldStats?.bowling_average     || 0,
            economy:              prevFieldStats?.economy              || 0,
            bowling_strike_rate:  prevFieldStats?.bowling_strike_rate || 0,
            catches:   (prevFieldStats?.catches   || 0) + (extras.wicketType === 'caught'  ? 1 : 0),
            stumpings: (prevFieldStats?.stumpings || 0) + (extras.wicketType === 'stumped' ? 1 : 0),
            run_outs:  (prevFieldStats?.run_outs  || 0) + (extras.wicketType === 'run_out' ? 1 : 0),
            player_of_match_count: prevFieldStats?.player_of_match_count || 0,
          })
        }

        qc.invalidateQueries({ queryKey: ['player-stats-detail', striker,  seasonId] })
        qc.invalidateQueries({ queryKey: ['player-stats-detail', bowler,   seasonId] })
      }

      // ── Auto-complete checks ───────────────────────────────
      const isAllOut      = newWickets >= 10
      const oversExhausted = overJustCompleted && Math.floor(newOvers) >= (match.overs || 6)
      const targetReached  = inningsNumber === 2 && targetScore !== undefined && newRuns >= targetScore

      if (inningsNumber === 1 && (isAllOut || oversExhausted)) {
        toast.success(isAllOut ? 'All out! 1st innings complete.' : 'Overs up! 1st innings complete.')
        setTimeout(() => onInningsComplete(), 600)
      } else if (inningsNumber === 2 && (targetReached || isAllOut || oversExhausted)) {
        let winner: string
        let resultText: string
        if (targetReached) {
          winner = innings.batting_team_id
          const winnerTeam = match.team1?.id === winner ? match.team1 : match.team2
          resultText = `${winnerTeam?.name} won by ${10 - newWickets} wickets`
        } else {
          winner = bowlingTeamId || innings.bowling_team_id || ''
          const winnerTeam = match.team1?.id === winner ? match.team1 : match.team2
          const runsMargin = (targetScore ?? 0) - 1 - newRuns
          resultText = isAllOut
            ? `${winnerTeam?.name} won by ${runsMargin} runs`
            : `${winnerTeam?.name} won by ${runsMargin} runs (overs exhausted)`
        }
        toast.success(resultText)
        setTimeout(() => onMatchAutoComplete(winner, resultText), 600)
      }

    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error recording ball')
    } finally {
      setIsRecording(false)
    }
  }

  function handleWicketClick(runs = 0) {
    if (!striker || !bowler) { toast.error('Select striker and bowler first'); return }
    setPendingRuns(runs)
    setShowWicketDialog(true)
  }

  async function handleDeleteLastBall() {
    if (!lastBalls || lastBalls.length === 0) { toast.error('No balls to delete'); return }
    const last = lastBalls[lastBalls.length - 1]
    setIsRecording(true)
    try {
      await deleteBall(last.id)

      const isLegal      = !last.is_wide && !last.is_no_ball
      const extraRuns    = (last.is_wide ? 1 : 0) + (last.is_no_ball ? 1 : 0)
      const runsToRemove = last.runs + extraRuns
      const newRuns      = Math.max(0, innings.total_runs    - runsToRemove)
      const newWickets   = Math.max(0, innings.total_wickets - (last.is_wicket ? 1 : 0))

      // Recompute overs from DB count of remaining legal balls
      const legalCount = await getLegalBallCount(innings.id)
      const newOvers   = ballsToOvers(legalCount)

      onInningsUpdate(innings.id, { total_runs: newRuns, total_wickets: newWickets, total_overs: newOvers })

      // ── Undo batting scorecard ─────────────────────────────
      const prevBatCard = battingCards?.find(c => c.player_id === last.batsman_id)
      if (prevBatCard) {
        await upsertBattingScorecard({
          innings_id:      innings.id,
          player_id:       last.batsman_id,
          runs:            Math.max(0, (prevBatCard.runs       || 0) - (isLegal ? last.runs : 0)),
          balls_faced:     Math.max(0, (prevBatCard.balls_faced|| 0) - (isLegal ? 1 : 0)),
          fours:           Math.max(0, (prevBatCard.fours      || 0) - (last.is_four ? 1 : 0)),
          sixes:           Math.max(0, (prevBatCard.sixes      || 0) - (last.is_six  ? 1 : 0)),
          is_out:          last.is_wicket ? false : (prevBatCard.is_out || false),
          is_not_out:      last.is_wicket ? true  : !(prevBatCard.is_out || false),
          dismissal_type:  last.is_wicket ? null  : (prevBatCard.dismissal_type || null),
          fielder_id:      last.is_wicket ? null  : (prevBatCard.fielder_id    || null),
          strike_rate:     0,
          batting_position: prevBatCard.batting_position || 1,
        })
      }

      // ── Undo bowling scorecard ─────────────────────────────
      const prevBowlCard = bowlingCards?.find(c => c.player_id === last.bowler_id)
      if (prevBowlCard) {
        const prevBalls   = oversToBalls(prevBowlCard.overs || 0)
        const newBowlerOv = ballsToOvers(Math.max(0, prevBalls - (isLegal ? 1 : 0)))
        await upsertBowlingScorecard({
          innings_id:    innings.id,
          player_id:     last.bowler_id,
          overs:         newBowlerOv,
          wickets:       Math.max(0, (prevBowlCard.wickets       || 0) - (last.is_wicket ? 1 : 0)),
          runs_conceded: Math.max(0, (prevBowlCard.runs_conceded || 0) - last.runs - extraRuns),
          maidens:       prevBowlCard.maidens || 0,
          economy:       0,
          wides:         Math.max(0, (prevBowlCard.wides    || 0) - (last.is_wide   ? 1 : 0)),
          no_balls:      Math.max(0, (prevBowlCard.no_balls || 0) - (last.is_no_ball? 1 : 0)),
        })
      }

      // ── Undo Player Statistics ────────────────────────────
      if (match.season_id) {
        const seasonId = match.season_id
        const [prevBatStats, prevBowlStats] = await Promise.all([
          getPlayerStats(last.batsman_id, seasonId),
          getPlayerStats(last.bowler_id,  seasonId),
        ])

        if (prevBatStats) {
          const inningsScoreNow      = prevBatCard?.runs || 0
          const inningsScoreBefore   = Math.max(0, inningsScoreNow - (isLegal ? last.runs : 0))
          const reverseFifty         = inningsScoreNow >= 50  && inningsScoreBefore < 50
          const reverseHundred       = inningsScoreNow >= 100 && inningsScoreBefore < 100
          const wasFirstBatBall      = !prevBatCard || (prevBatCard.balls_faced === 1 && isLegal)
          const newBatRuns    = Math.max(0, (prevBatStats.total_runs  || 0) - (isLegal ? last.runs : 0))
          const newBatBalls   = Math.max(0, (prevBatStats.balls_faced || 0) - (isLegal ? 1 : 0))
          const newBatInnings = Math.max(0, (prevBatStats.innings_batted || 0) - (wasFirstBatBall ? 1 : 0))
          await upsertPlayerStats({
            player_id: last.batsman_id,
            season_id: seasonId,
            team_id: prevBatStats.team_id,
            matches_played:       prevBatStats.matches_played,
            innings_batted:       newBatInnings,
            total_runs:           newBatRuns,
            balls_faced:          newBatBalls,
            fours:    Math.max(0, (prevBatStats.fours   || 0) - (last.is_four ? 1 : 0)),
            sixes:    Math.max(0, (prevBatStats.sixes   || 0) - (last.is_six  ? 1 : 0)),
            fifties:  Math.max(0, (prevBatStats.fifties || 0) - (reverseFifty   ? 1 : 0)),
            hundreds: Math.max(0, (prevBatStats.hundreds|| 0) - (reverseHundred ? 1 : 0)),
            highest_score:        Math.max(inningsScoreBefore, prevBatStats.highest_score || 0),
            not_outs:             prevBatStats.not_outs || 0,
            batting_average:      newBatInnings > 0 ? newBatRuns / newBatInnings : 0,
            batting_strike_rate:  newBatBalls   > 0 ? (newBatRuns / newBatBalls) * 100 : 0,
            innings_bowled:       prevBatStats.innings_bowled || 0,
            overs_bowled:         prevBatStats.overs_bowled   || 0,
            wickets:              prevBatStats.wickets        || 0,
            runs_conceded:        prevBatStats.runs_conceded  || 0,
            best_bowling_wickets: prevBatStats.best_bowling_wickets || 0,
            best_bowling_runs:    prevBatStats.best_bowling_runs    || 0,
            bowling_average:      prevBatStats.bowling_average     || 0,
            economy:              prevBatStats.economy              || 0,
            bowling_strike_rate:  prevBatStats.bowling_strike_rate || 0,
            catches:              prevBatStats.catches   || 0,
            stumpings:            prevBatStats.stumpings || 0,
            run_outs:             prevBatStats.run_outs  || 0,
            player_of_match_count: prevBatStats.player_of_match_count || 0,
          })
        }

        if (prevBowlStats) {
          const wasFirstBowlBall = !prevBowlCard || (oversToBalls(prevBowlCard.overs || 0) === 1 && isLegal)
          const newBowlWickets   = Math.max(0, (prevBowlStats.wickets      || 0) - (last.is_wicket ? 1 : 0))
          const newBowlRuns      = Math.max(0, (prevBowlStats.runs_conceded || 0) - last.runs - extraRuns)
          const prevBowlBalls    = oversToBalls(prevBowlStats.overs_bowled || 0)
          const newBowlBalls     = Math.max(0, prevBowlBalls - (isLegal ? 1 : 0))
          const newBowlOvers     = ballsToOvers(newBowlBalls)
          const realBowlOvers    = newBowlBalls / 6
          await upsertPlayerStats({
            player_id: last.bowler_id,
            season_id: seasonId,
            team_id: prevBowlStats.team_id,
            matches_played:       prevBowlStats.matches_played,
            innings_batted:       prevBowlStats.innings_batted || 0,
            total_runs:           prevBowlStats.total_runs     || 0,
            balls_faced:          prevBowlStats.balls_faced    || 0,
            fours:                prevBowlStats.fours          || 0,
            sixes:                prevBowlStats.sixes          || 0,
            fifties:              prevBowlStats.fifties        || 0,
            hundreds:             prevBowlStats.hundreds       || 0,
            highest_score:        prevBowlStats.highest_score  || 0,
            not_outs:             prevBowlStats.not_outs       || 0,
            batting_average:      prevBowlStats.batting_average     || 0,
            batting_strike_rate:  prevBowlStats.batting_strike_rate || 0,
            innings_bowled: Math.max(0, (prevBowlStats.innings_bowled || 0) - (wasFirstBowlBall ? 1 : 0)),
            overs_bowled:   newBowlOvers,
            wickets:        newBowlWickets,
            runs_conceded:  newBowlRuns,
            best_bowling_wickets: prevBowlStats.best_bowling_wickets || 0,
            best_bowling_runs:    prevBowlStats.best_bowling_runs    || 0,
            bowling_average:     newBowlWickets > 0 ? newBowlRuns / newBowlWickets : 0,
            economy:             realBowlOvers  > 0 ? newBowlRuns / realBowlOvers  : 0,
            bowling_strike_rate: newBowlWickets > 0 ? newBowlBalls / newBowlWickets : 0,
            catches:   prevBowlStats.catches   || 0,
            stumpings: prevBowlStats.stumpings || 0,
            run_outs:  prevBowlStats.run_outs  || 0,
            player_of_match_count: prevBowlStats.player_of_match_count || 0,
          })
        }

        // Undo fielding stats
        if (last.is_wicket && last.fielder_id) {
          const prevFieldStats = await getPlayerStats(last.fielder_id, seasonId)
          if (prevFieldStats) {
            await upsertPlayerStats({
              ...prevFieldStats,
              catches:   Math.max(0, (prevFieldStats.catches   || 0) - (last.wicket_type === 'caught'  ? 1 : 0)),
              stumpings: Math.max(0, (prevFieldStats.stumpings || 0) - (last.wicket_type === 'stumped' ? 1 : 0)),
              run_outs:  Math.max(0, (prevFieldStats.run_outs  || 0) - (last.wicket_type === 'run_out' ? 1 : 0)),
            })
          }
        }

        qc.invalidateQueries({ queryKey: ['player-stats-detail', last.batsman_id, seasonId] })
        qc.invalidateQueries({ queryKey: ['player-stats-detail', last.bowler_id,  seasonId] })
      }

      // Update local over state
      if (isLegal) {
        setBallInOver(legalCount % 6)
        if (legalCount % 6 === 0) setCurrentOverId(null)
      }
      setCurrentOverBalls(prev => prev.slice(0, -1))
      // Undo free hit if deleted ball was a no-ball
      if (last.is_no_ball) setIsFreeHit(false)

      qc.invalidateQueries({ queryKey: ['last-balls',        innings.id] })
      qc.invalidateQueries({ queryKey: ['batting-scorecard', innings.id] })
      qc.invalidateQueries({ queryKey: ['bowling-scorecard', innings.id] })
      qc.invalidateQueries({ queryKey: ['innings',           match.id] })
      toast.success('Last ball deleted')
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete ball')
    } finally {
      setIsRecording(false)
    }
  }

  const overDisplay = `${Math.floor(innings.total_overs)}.${Math.round((innings.total_overs % 1) * 10)}`
  const crr = innings.total_overs > 0
    ? (innings.total_runs / innings.total_overs).toFixed(2)
    : '0.00'

  return (
    <div className="space-y-3">
      {/* Score Display */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #020B2D 0%, #0A1B52 55%, #0C2080 100%)' }}>
        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-5xl font-black text-white tracking-tight">
                {innings.total_runs}/{innings.total_wickets}
              </div>
              <div className="text-blue-200 mt-1 text-sm">{overDisplay} overs</div>
            </div>
            <div className="text-right space-y-1">
              <div>
                <div className="text-blue-300 text-xs uppercase tracking-wider">CRR</div>
                <div className="text-2xl font-black text-amber-300">{crr}</div>
              </div>
              {inningsNumber === 2 && targetScore && (
                <div className="text-right">
                  <div className="text-blue-300 text-xs uppercase tracking-wider">Need</div>
                  <div className="text-lg font-black text-white">
                    {Math.max(0, targetScore - innings.total_runs)} off {Math.max(0, (match.overs || 6) - Math.floor(innings.total_overs))} ov
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FREE HIT banner */}
          {isFreeHit && (
            <div className="mt-3 flex items-center justify-center gap-2 bg-amber-400/20 border border-amber-400/40 rounded-xl py-2">
              <span className="text-amber-300 font-black text-sm tracking-widest uppercase">🟡 FREE HIT</span>
            </div>
          )}

          {/* Current over balls */}
          {currentOverBalls.length > 0 && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="text-blue-200/60 text-[10px] uppercase tracking-widest mb-2">
                Over {Math.floor(innings.total_overs) + 1}
              </div>
              <div className="flex items-center gap-1.5">
                {currentOverBalls.map((b, i) => <BallDot key={i} label={b.label} type={b.type} />)}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Last balls (recent history) */}
      {lastBalls && lastBalls.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4">
          <div className="flex items-center justify-between mb-2.5">
            <p className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider">Recent Balls</p>
            <Button
              size="sm"
              variant="secondary"
              className="h-7 rounded-lg text-xs gap-1 text-red-600 hover:bg-red-50"
              onClick={handleDeleteLastBall}
              disabled={isRecording}
            >
              <RotateCcw className="h-3 w-3" /> Undo Last
            </Button>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {lastBalls.map((ball, i) => {
              const type =
                ball.is_wicket    ? 'wicket' :
                ball.is_six       ? 'six'    :
                ball.is_four      ? 'four'   :
                ball.is_wide      ? 'wide'   :
                ball.is_no_ball   ? 'noball' :
                ball.runs === 0   ? 'dot'    : 'run'
              const label =
                ball.is_wicket  ? 'W'  :
                ball.is_wide    ? 'Wd' :
                ball.is_no_ball ? 'NB' :
                ball.runs === 0 ? '·'  : String(ball.runs)
              return <BallDot key={i} label={label} type={type} />
            })}
          </div>
        </div>
      )}

      {/* Player Selection */}
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4 space-y-3">
        <p className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider">Players on Field</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Striker (Batting)</Label>
            <Select value={striker} onValueChange={setStriker}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select batsman" /></SelectTrigger>
              <SelectContent>
                {teamPlayers.map((tp: { player_id: string; player?: { name: string } }) => (
                  <SelectItem key={tp.player_id} value={tp.player_id}>{tp.player?.name || tp.player_id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Non-Striker</Label>
            <Select value={nonStriker} onValueChange={setNonStriker}>
              <SelectTrigger className="h-9 text-sm"><SelectValue placeholder="Select batsman" /></SelectTrigger>
              <SelectContent>
                {teamPlayers.map((tp: { player_id: string; player?: { name: string } }) => (
                  <SelectItem key={tp.player_id} value={tp.player_id}>{tp.player?.name || tp.player_id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Current Bowler</Label>
            <Select value={bowler} onValueChange={setBowler}>
              <SelectTrigger className={cn('h-9 text-sm', bowler === lastOverBowlerId && 'border-amber-400')}><SelectValue placeholder="Select bowler" /></SelectTrigger>
              <SelectContent>
                {bowlingTeamPlayers.map((tp: { player_id: string; player?: { name: string } }) => (
                  <SelectItem
                    key={tp.player_id}
                    value={tp.player_id}
                    className={tp.player_id === lastOverBowlerId ? 'text-amber-600' : ''}
                  >
                    {tp.player?.name || tp.player_id}
                    {tp.player_id === lastOverBowlerId ? ' (prev over)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {bowler === lastOverBowlerId && (
              <p className="text-[10px] text-amber-600 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" /> Same bowler as last over — not allowed
              </p>
            )}
          </div>
        </div>
        {(!striker || !bowler) && (
          <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Select striker and bowler to start scoring
          </p>
        )}
      </div>

      {/* Run Buttons */}
      <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-4 space-y-3">
        <p className="text-xs font-bold text-[#94A3C4] uppercase tracking-wider">Score Ball</p>

        {/* Runs */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {[0, 1, 2, 3].map(r => (
            <Button
              key={r}
              variant="secondary"
              className="h-12 text-lg font-black rounded-xl text-[#0D1635]"
              onClick={() => recordBall(r, {})}
              disabled={isRecording}
            >
              {r === 0 ? '·' : r}
            </Button>
          ))}
          <Button
            className="h-12 text-lg font-black rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
            onClick={() => recordBall(4, {})}
            disabled={isRecording}
          >
            4
          </Button>
          <Button
            className="h-12 text-lg font-black rounded-xl bg-green-600 hover:bg-green-700 text-white"
            onClick={() => recordBall(6, {})}
            disabled={isRecording}
          >
            6
          </Button>
        </div>

        {/* Extras row */}
        <div className="grid grid-cols-3 gap-2">
          <Button
            variant="secondary"
            className="h-11 font-bold rounded-xl text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200"
            onClick={() => recordBall(0, { noBall: true })}
            disabled={isRecording}
          >
            No Ball +1
          </Button>
          <Button
            variant="secondary"
            className="h-11 font-bold rounded-xl text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200"
            onClick={() => recordBall(4, { noBall: true })}
            disabled={isRecording}
          >
            NB + 4
          </Button>
          <Button
            variant="secondary"
            className="h-11 font-bold rounded-xl text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200"
            onClick={() => recordBall(0, { wide: true })}
            disabled={isRecording}
          >
            Wide
          </Button>
        </div>

        {/* Wicket Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-[#F3F6FF]">
          <Button
            className="h-12 font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white gap-2"
            onClick={() => handleWicketClick(0)}
            disabled={isRecording}
          >
            🏏 Wicket (0 runs)
          </Button>
          <Button
            className="h-12 font-bold rounded-xl bg-red-700 hover:bg-red-800 text-white gap-2"
            onClick={() => handleWicketClick(1)}
            disabled={isRecording}
          >
            🏏 Wicket + 1 run
          </Button>
        </div>
      </div>

      {/* Wicket Dialog */}
      {showWicketDialog && (
        <WicketDialog
          bowlingTeamPlayers={bowlingTeamPlayers}
          pendingRuns={pendingRuns}
          isFreeHit={isFreeHit}
          onConfirm={(wicketType, fielderId) => {
            setShowWicketDialog(false)
            recordBall(pendingRuns, { wicket: true, wicketType, fielderId })
          }}
          onCancel={() => setShowWicketDialog(false)}
        />
      )}
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────

export default function LiveScoringPage({ params }: { params: Promise<{ matchId: string }> }) {
  const qc = useQueryClient()
  const { matchId } = use(params)

  const { data: match, isLoading } = useQuery({
    queryKey: QUERY_KEYS.match(matchId),
    queryFn: () => getMatch(matchId),
  })

  const { data: innings } = useQuery({
    queryKey: ['innings', matchId],
    queryFn: () => getInnings(matchId),
    enabled: !!matchId,
  })

  const updateMatchMutation = useMutation({
    mutationFn: (data: Partial<Match>) => updateMatch(matchId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: QUERY_KEYS.match(matchId) }),
    onError: (e: Error) => toast.error(e.message),
  })

  const updateInningsMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Innings> }) => updateInnings(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['innings', matchId] }),
    onError: (e: Error) => toast.error(e.message),
  })

  async function startInnings(inningsNumber: 1 | 2) {
    if (!match) return
    const battingTeamId  = inningsNumber === 1
      ? match.batting_first_id!
      : (match.batting_first_id === match.team1_id ? match.team2_id : match.team1_id)
    const bowlingTeamId  = battingTeamId === match.team1_id ? match.team2_id : match.team1_id

    // Validate player counts
    const battingTeam  = match.team1?.id === battingTeamId ? match.team1 : match.team2
    const bowlingTeam  = match.team1?.id === bowlingTeamId ? match.team1 : match.team2
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const battingCount = (battingTeam as any)?.team_players?.length || 0
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bowlingCount = (bowlingTeam as any)?.team_players?.length || 0
    if (battingCount < MIN_PLAYERS || bowlingCount < MIN_PLAYERS) {
      toast.error(`Both teams need at least ${MIN_PLAYERS} players. ${battingTeam?.name}: ${battingCount}, ${bowlingTeam?.name}: ${bowlingCount}`)
      return
    }

    try {
      await createInnings({
        match_id: matchId, batting_team_id: battingTeamId, bowling_team_id: bowlingTeamId,
        innings_number: inningsNumber, total_runs: 0, total_wickets: 0, total_overs: 0,
        extras: 0, wide_balls: 0, no_balls: 0, byes: 0, leg_byes: 0, status: 'in_progress',
      })
      qc.invalidateQueries({ queryKey: ['innings', matchId] })
      toast.success(`Innings ${inningsNumber} started!`)
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Error')
    }
  }

  function cricketOversToReal(overs: number): number {
    const full    = Math.floor(overs)
    const partial = Math.round((overs - full) * 10)
    return full + partial / 6
  }

  async function completeMatch(winnerId: string, resultText: string) {
    if (!match) return
    // Mark innings as completed too
    if (innings2 && innings2.status === 'in_progress') {
      await updateInnings(innings2.id, { status: 'completed' })
    }
    await updateMatch(matchId, { status: 'completed', winner_id: winnerId, result_text: resultText })

    // Auto-update standings
    if (match.season_id && innings1 && innings2) {
      try {
        const team1Id  = match.team1_id
        const team2Id  = match.team2_id
        const seasonId = match.season_id

        const team1Inn = innings1.batting_team_id === team1Id ? innings1 : innings2
        const team2Inn = innings1.batting_team_id === team2Id ? innings1 : innings2

        const t1Runs  = team1Inn?.total_runs  || 0
        const t2Runs  = team2Inn?.total_runs  || 0
        const t1Overs = cricketOversToReal(team1Inn?.total_overs || 0)
        const t2Overs = cricketOversToReal(team2Inn?.total_overs || 0)
        const team1Won = winnerId === team1Id
        const team2Won = winnerId === team2Id

        const [ex1, ex2] = await Promise.all([
          getTeamStanding(seasonId, team1Id),
          getTeamStanding(seasonId, team2Id),
        ])

        const t1RF = (ex1?.runs_for      || 0) + t1Runs
        const t1OF = (ex1?.overs_for     || 0) + t1Overs
        const t1RA = (ex1?.runs_against  || 0) + t2Runs
        const t1OA = (ex1?.overs_against || 0) + t2Overs
        const t1NRR = t1OF > 0 && t1OA > 0 ? (t1RF / t1OF) - (t1RA / t1OA) : 0
        await upsertStanding({
          season_id: seasonId, team_id: team1Id,
          matches_played: (ex1?.matches_played || 0) + 1,
          wins:       (ex1?.wins       || 0) + (team1Won ? 1 : 0),
          losses:     (ex1?.losses     || 0) + (team2Won ? 1 : 0),
          ties:        ex1?.ties        || 0,
          no_results:  ex1?.no_results  || 0,
          points:     (ex1?.points     || 0) + (team1Won ? 2 : 0),
          runs_for: t1RF, overs_for: t1OF, runs_against: t1RA, overs_against: t1OA,
          net_run_rate: parseFloat(t1NRR.toFixed(3)),
        })

        const t2RF = (ex2?.runs_for      || 0) + t2Runs
        const t2OF = (ex2?.overs_for     || 0) + t2Overs
        const t2RA = (ex2?.runs_against  || 0) + t1Runs
        const t2OA = (ex2?.overs_against || 0) + t1Overs
        const t2NRR = t2OF > 0 && t2OA > 0 ? (t2RF / t2OF) - (t2RA / t2OA) : 0
        await upsertStanding({
          season_id: seasonId, team_id: team2Id,
          matches_played: (ex2?.matches_played || 0) + 1,
          wins:       (ex2?.wins       || 0) + (team2Won ? 1 : 0),
          losses:     (ex2?.losses     || 0) + (team1Won ? 1 : 0),
          ties:        ex2?.ties        || 0,
          no_results:  ex2?.no_results  || 0,
          points:     (ex2?.points     || 0) + (team2Won ? 2 : 0),
          runs_for: t2RF, overs_for: t2OF, runs_against: t2RA, overs_against: t2OA,
          net_run_rate: parseFloat(t2NRR.toFixed(3)),
        })

        qc.invalidateQueries({ queryKey: QUERY_KEYS.standings(seasonId) })
      } catch (e) {
        console.error('Failed to update standings:', e)
      }

      // Update matches_played for all participating players
      const mSeason = match.season_id
      if (mSeason) try {
        const [b1, bw1, b2, bw2] = await Promise.all([
          getBattingScorecard(innings1.id),
          getBowlingScorecard(innings1.id),
          innings2 ? getBattingScorecard(innings2.id) : Promise.resolve([]),
          innings2 ? getBowlingScorecard(innings2.id) : Promise.resolve([]),
        ])
        const participantIds = new Set([
          ...b1.map(c => c.player_id),
          ...bw1.map(c => c.player_id),
          ...b2.map(c => c.player_id),
          ...bw2.map(c => c.player_id),
        ])
        const allTeamPlayers: Array<{ player_id: string; team_id: string }> = [
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...((match.team1 as any)?.team_players || []).map((tp: any) => ({ player_id: tp.player_id, team_id: match.team1_id })),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...((match.team2 as any)?.team_players || []).map((tp: any) => ({ player_id: tp.player_id, team_id: match.team2_id })),
        ]
        await Promise.all([...participantIds].map(async (playerId) => {
          const existing = await getPlayerStats(playerId, mSeason)
          const teamId   = allTeamPlayers.find(tp => tp.player_id === playerId)?.team_id || null
          await upsertPlayerStats({
            ...(existing || {}),
            player_id: playerId,
            season_id: mSeason,
            team_id: existing?.team_id || teamId,
            matches_played: (existing?.matches_played || 0) + 1,
            innings_batted:       existing?.innings_batted || 0,
            total_runs:           existing?.total_runs || 0,
            balls_faced:          existing?.balls_faced || 0,
            fours:                existing?.fours || 0,
            sixes:                existing?.sixes || 0,
            fifties:              existing?.fifties || 0,
            hundreds:             existing?.hundreds || 0,
            highest_score:        existing?.highest_score || 0,
            not_outs:             existing?.not_outs || 0,
            batting_average:      existing?.batting_average || 0,
            batting_strike_rate:  existing?.batting_strike_rate || 0,
            innings_bowled:       existing?.innings_bowled || 0,
            overs_bowled:         existing?.overs_bowled || 0,
            wickets:              existing?.wickets || 0,
            runs_conceded:        existing?.runs_conceded || 0,
            best_bowling_wickets: existing?.best_bowling_wickets || 0,
            best_bowling_runs:    existing?.best_bowling_runs || 0,
            bowling_average:      existing?.bowling_average || 0,
            economy:              existing?.economy || 0,
            bowling_strike_rate:  existing?.bowling_strike_rate || 0,
            catches:              existing?.catches || 0,
            stumpings:            existing?.stumpings || 0,
            run_outs:             existing?.run_outs || 0,
            player_of_match_count: existing?.player_of_match_count || 0,
          })
        }))
      } catch (e) {
        console.error('Failed to update matches_played:', e)
      }
    }

    qc.invalidateQueries({ queryKey: QUERY_KEYS.match(matchId) })
    qc.invalidateQueries({ queryKey: ['innings', matchId] })
    toast.success('Match completed! Standings updated.')
  }

  async function handleInnings1Complete() {
    if (!innings1) return
    await updateInnings(innings1.id, { status: 'completed' })
    await updateMatch(matchId, { status: 'innings_break' })
    qc.invalidateQueries({ queryKey: ['innings', matchId] })
    qc.invalidateQueries({ queryKey: QUERY_KEYS.match(matchId) })
  }

  if (isLoading || !match) return (
    <div className="animate-pulse space-y-4 max-w-2xl">
      <div className="h-8 w-48 bg-[#EEF2FF] rounded-xl" />
      <div className="h-48 bg-[#EEF2FF] rounded-2xl" />
    </div>
  )

  const innings1 = innings?.find(i => i.innings_number === 1)
  const innings2 = innings?.find(i => i.innings_number === 2)
  const isCompleted = match.status === 'completed'

  return (
    <div className="max-w-2xl space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="secondary" size="sm" asChild className="rounded-xl">
          <Link href="/admin/matches"><ChevronLeft className="h-4 w-4" /> Back</Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-lg font-extrabold text-[#0D1635]">
            {match.team1?.short_name} <span className="text-[#94A3C4] font-normal">vs</span> {match.team2?.short_name}
          </h1>
          <p className="text-xs text-[#94A3C4]">Match {match.match_number} · {match.overs} overs</p>
        </div>
        <Badge variant={isCompleted ? 'success' : match.status === 'live' ? 'live' : 'info'}>
          {isCompleted ? 'Completed' : match.status === 'live' ? 'Live' : match.status}
        </Badge>
      </div>

      {/* Toss */}
      {match.status === 'scheduled' && (
        <TossSection match={match} onUpdate={data => updateMatchMutation.mutate(data)} />
      )}

      {/* Start 1st Innings */}
      {match.status === 'live' && !innings1 && (
        <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-5">
          <p className="text-sm text-[#94A3C4] mb-3">Toss done. Ready to start innings.</p>
          <Button variant="cricket" className="rounded-xl gap-2" onClick={() => startInnings(1)}>
            <Zap className="h-4 w-4" /> Start 1st Innings
          </Button>
        </div>
      )}

      {/* 1st Innings Scoring */}
      {!isCompleted && innings1 && innings1.status === 'in_progress' && (
        <>
          <div className="flex items-center gap-2 px-1">
            <div className="h-2 w-2 rounded-full bg-red-500 live-dot" />
            <span className="text-sm font-semibold text-[#0D1635]">
              1st Innings — {(innings1.batting_team as { name: string })?.name} batting
            </span>
          </div>
          <ScoringPanel
            match={match}
            innings={innings1}
            inningsNumber={1}
            onInningsUpdate={(id, data) => updateInningsMutation.mutate({ id, data })}
            onInningsComplete={handleInnings1Complete}
            onMatchAutoComplete={completeMatch}
          />
          <Button
            variant="secondary"
            className="w-full rounded-xl font-semibold"
            onClick={async () => {
              await updateInnings(innings1.id, { status: 'completed' })
              await updateMatch(matchId, { status: 'innings_break' })
              qc.invalidateQueries({ queryKey: ['innings', matchId] })
              qc.invalidateQueries({ queryKey: QUERY_KEYS.match(matchId) })
              toast.success('1st Innings complete!')
            }}
          >
            End 1st Innings
          </Button>
        </>
      )}

      {/* 1st Innings Completed */}
      {innings1 && innings1.status === 'completed' && !innings2 && match.status !== 'innings_break' && (
        <div className="bg-green-50 rounded-2xl border border-green-200 p-4 text-sm text-green-700">
          1st Innings: {innings1.total_runs}/{innings1.total_wickets} ({innings1.total_overs} overs)
        </div>
      )}

      {/* Innings Break */}
      {match.status === 'innings_break' && !innings2 && (
        <div className="bg-white rounded-2xl border border-[#D6DFFC] card-shadow p-5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#0D1635]">Innings Break</p>
            <span className="text-sm font-black text-[#1B2B6B]">Target: {(innings1?.total_runs || 0) + 1}</span>
          </div>
          <p className="text-xs text-[#94A3C4]">
            1st Innings: {innings1?.total_runs}/{innings1?.total_wickets} ({innings1?.total_overs} ov)
          </p>
          <Button variant="cricket" className="rounded-xl gap-2" onClick={() => { startInnings(2); updateMatch(matchId, { status: 'live' }) }}>
            <Zap className="h-4 w-4" /> Start 2nd Innings
          </Button>
        </div>
      )}

      {/* 2nd Innings Scoring */}
      {!isCompleted && innings2 && innings2.status === 'in_progress' && (
        <>
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-red-500 live-dot" />
              <span className="text-sm font-semibold text-[#0D1635]">
                2nd Innings — {(innings2.batting_team as { name: string })?.name} batting
              </span>
            </div>
            <span className={cn('text-xs font-bold px-2.5 py-1 rounded-lg',
              innings2.total_runs > (innings1?.total_runs || 0)
                ? 'bg-green-100 text-green-700'
                : 'bg-[#EEF2FF] text-[#1B2B6B]'
            )}>
              Need {Math.max(0, (innings1?.total_runs || 0) + 1 - innings2.total_runs)} more
            </span>
          </div>
          <ScoringPanel
            match={match}
            innings={innings2}
            inningsNumber={2}
            targetScore={(innings1?.total_runs || 0) + 1}
            onInningsUpdate={(id, data) => updateInningsMutation.mutate({ id, data })}
            onInningsComplete={() => {}}
            onMatchAutoComplete={completeMatch}
          />
          <Button
            variant="cricket"
            className="w-full rounded-xl font-semibold"
            onClick={() => {
              const winner = innings2.total_runs > (innings1?.total_runs || 0)
                ? innings2.batting_team_id
                : innings2.bowling_team_id
              const margin = innings2.total_runs > (innings1?.total_runs || 0)
                ? `${10 - innings2.total_wickets} wickets`
                : `${(innings1?.total_runs || 0) - innings2.total_runs} runs`
              const winnerName = match.team1?.id === winner ? match.team1?.name : match.team2?.name
              completeMatch(winner, `${winnerName} won by ${margin}`)
            }}
          >
            Complete Match
          </Button>
        </>
      )}

      {/* Match Completed */}
      {isCompleted && (
        <div className="bg-green-50 rounded-2xl border border-green-200 p-5 text-center">
          <div className="text-green-700 font-bold text-lg">Match Completed</div>
          {match.result_text && <p className="text-green-600 text-sm mt-1">{match.result_text}</p>}
          <p className="text-xs text-green-500 mt-2">Scoring is disabled for completed matches.</p>
        </div>
      )}
    </div>
  )
}
