-- FCL (Farara Premier League) Database Schema
-- Complete production-ready schema with RLS

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- SEASONS
-- ============================================================
CREATE TABLE seasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  year INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'completed')),
  start_date DATE,
  end_date DATE,
  description TEXT,
  logo_url TEXT,
  banner_url TEXT,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- VENUES
-- ============================================================
CREATE TABLE venues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  location TEXT,
  capacity INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TEAMS
-- ============================================================
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  logo_url TEXT,
  primary_color TEXT DEFAULT '#1a1a2e',
  secondary_color TEXT DEFAULT '#e94560',
  home_venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  captain_id UUID,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- PLAYERS
-- ============================================================
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  date_of_birth DATE,
  batting_style TEXT CHECK (batting_style IN ('right-hand', 'left-hand')),
  bowling_style TEXT,
  role TEXT NOT NULL CHECK (role IN ('batsman', 'bowler', 'all-rounder', 'wicket-keeper')),
  image_url TEXT,
  jersey_number INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TEAM PLAYERS (Junction)
-- ============================================================
CREATE TABLE team_players (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  is_captain BOOLEAN DEFAULT false,
  is_vice_captain BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, player_id)
);

-- Add captain FK now that team_players exists
ALTER TABLE teams ADD CONSTRAINT teams_captain_fk
  FOREIGN KEY (captain_id) REFERENCES players(id) ON DELETE SET NULL;

-- ============================================================
-- MATCHES
-- ============================================================
CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  match_number INTEGER NOT NULL,
  match_type TEXT NOT NULL DEFAULT 'league' CHECK (match_type IN ('league', 'qualifier', 'eliminator', 'semi-final', 'final')),
  team1_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  team2_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  venue_id UUID REFERENCES venues(id) ON DELETE SET NULL,
  scheduled_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'toss', 'live', 'innings_break', 'completed', 'abandoned')),
  toss_winner_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  toss_decision TEXT CHECK (toss_decision IN ('bat', 'bowl')),
  batting_first_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  winner_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  result_text TEXT,
  player_of_match UUID REFERENCES players(id) ON DELETE SET NULL,
  overs INTEGER NOT NULL DEFAULT 20,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INNINGS
-- ============================================================
CREATE TABLE innings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  batting_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  bowling_team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  innings_number INTEGER NOT NULL CHECK (innings_number IN (1, 2)),
  total_runs INTEGER DEFAULT 0,
  total_wickets INTEGER DEFAULT 0,
  total_overs NUMERIC(4,1) DEFAULT 0,
  extras INTEGER DEFAULT 0,
  wide_balls INTEGER DEFAULT 0,
  no_balls INTEGER DEFAULT 0,
  byes INTEGER DEFAULT 0,
  leg_byes INTEGER DEFAULT 0,
  status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(match_id, innings_number)
);

-- ============================================================
-- OVERS
-- ============================================================
CREATE TABLE overs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  innings_id UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE,
  over_number INTEGER NOT NULL,
  bowler_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  runs_in_over INTEGER DEFAULT 0,
  wickets_in_over INTEGER DEFAULT 0,
  is_maiden BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(innings_id, over_number)
);

-- ============================================================
-- BALLS (Ball-by-ball)
-- ============================================================
CREATE TABLE balls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  over_id UUID NOT NULL REFERENCES overs(id) ON DELETE CASCADE,
  innings_id UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE,
  ball_number INTEGER NOT NULL,
  batsman_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  bowler_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  runs INTEGER NOT NULL DEFAULT 0,
  is_four BOOLEAN DEFAULT false,
  is_six BOOLEAN DEFAULT false,
  is_wide BOOLEAN DEFAULT false,
  is_no_ball BOOLEAN DEFAULT false,
  is_bye BOOLEAN DEFAULT false,
  is_leg_bye BOOLEAN DEFAULT false,
  is_wicket BOOLEAN DEFAULT false,
  wicket_type TEXT CHECK (wicket_type IN ('bowled', 'caught', 'lbw', 'run_out', 'stumped', 'hit_wicket', 'handled_ball', 'obstructed_field')),
  fielder_id UUID REFERENCES players(id) ON DELETE SET NULL,
  commentary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- SCORECARDS (Batting)
-- ============================================================
CREATE TABLE batting_scorecards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  innings_id UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  batting_position INTEGER,
  runs INTEGER DEFAULT 0,
  balls_faced INTEGER DEFAULT 0,
  fours INTEGER DEFAULT 0,
  sixes INTEGER DEFAULT 0,
  strike_rate NUMERIC(6,2) DEFAULT 0,
  is_out BOOLEAN DEFAULT false,
  dismissal_type TEXT,
  bowler_id UUID REFERENCES players(id) ON DELETE SET NULL,
  fielder_id UUID REFERENCES players(id) ON DELETE SET NULL,
  is_not_out BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(innings_id, player_id)
);

-- ============================================================
-- SCORECARDS (Bowling)
-- ============================================================
CREATE TABLE bowling_scorecards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  innings_id UUID NOT NULL REFERENCES innings(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  overs NUMERIC(4,1) DEFAULT 0,
  maidens INTEGER DEFAULT 0,
  runs_conceded INTEGER DEFAULT 0,
  wickets INTEGER DEFAULT 0,
  economy NUMERIC(5,2) DEFAULT 0,
  wides INTEGER DEFAULT 0,
  no_balls INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(innings_id, player_id)
);

-- ============================================================
-- STANDINGS
-- ============================================================
CREATE TABLE standings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  matches_played INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  ties INTEGER DEFAULT 0,
  no_results INTEGER DEFAULT 0,
  points INTEGER DEFAULT 0,
  runs_for INTEGER DEFAULT 0,
  overs_for NUMERIC(6,1) DEFAULT 0,
  runs_against INTEGER DEFAULT 0,
  overs_against NUMERIC(6,1) DEFAULT 0,
  net_run_rate NUMERIC(6,3) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(season_id, team_id)
);

-- ============================================================
-- PLAYER STATISTICS (Season-level aggregate)
-- ============================================================
CREATE TABLE player_statistics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  player_id UUID NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  -- Batting
  matches_played INTEGER DEFAULT 0,
  innings_batted INTEGER DEFAULT 0,
  total_runs INTEGER DEFAULT 0,
  balls_faced INTEGER DEFAULT 0,
  highest_score INTEGER DEFAULT 0,
  fours INTEGER DEFAULT 0,
  sixes INTEGER DEFAULT 0,
  fifties INTEGER DEFAULT 0,
  hundreds INTEGER DEFAULT 0,
  batting_average NUMERIC(6,2) DEFAULT 0,
  batting_strike_rate NUMERIC(6,2) DEFAULT 0,
  not_outs INTEGER DEFAULT 0,
  -- Bowling
  innings_bowled INTEGER DEFAULT 0,
  overs_bowled NUMERIC(6,1) DEFAULT 0,
  wickets INTEGER DEFAULT 0,
  runs_conceded INTEGER DEFAULT 0,
  best_bowling_wickets INTEGER DEFAULT 0,
  best_bowling_runs INTEGER DEFAULT 0,
  bowling_average NUMERIC(6,2) DEFAULT 0,
  economy NUMERIC(5,2) DEFAULT 0,
  bowling_strike_rate NUMERIC(6,2) DEFAULT 0,
  -- Fielding
  catches INTEGER DEFAULT 0,
  stumpings INTEGER DEFAULT 0,
  run_outs INTEGER DEFAULT 0,
  -- Awards
  player_of_match_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(season_id, player_id)
);

-- ============================================================
-- SPONSORS
-- ============================================================
CREATE TABLE sponsors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo_url TEXT,
  banner_url TEXT,
  website_url TEXT,
  category TEXT NOT NULL DEFAULT 'silver' CHECK (category IN ('title', 'gold', 'silver', 'match')),
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ANNOUNCEMENTS / NEWS
-- ============================================================
CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID REFERENCES seasons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  is_published BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- GALLERY
-- ============================================================
CREATE TABLE gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  season_id UUID REFERENCES seasons(id) ON DELETE CASCADE,
  match_id UUID REFERENCES matches(id) ON DELETE SET NULL,
  title TEXT,
  image_url TEXT NOT NULL,
  caption TEXT,
  category TEXT DEFAULT 'match' CHECK (category IN ('match', 'team', 'ceremony', 'training', 'other')),
  display_order INTEGER DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- MATCH EVENTS (Commentary / Timeline)
-- ============================================================
CREATE TABLE match_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  innings_id UUID REFERENCES innings(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('ball', 'wicket', 'four', 'six', 'over', 'innings_end', 'match_start', 'match_end', 'toss', 'drinks', 'custom')),
  description TEXT NOT NULL,
  over_number NUMERIC(4,1),
  runs_at_event INTEGER,
  wickets_at_event INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- BANNERS (Homepage)
-- ============================================================
CREATE TABLE banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT,
  image_url TEXT NOT NULL,
  link_url TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  season_id UUID REFERENCES seasons(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TOURNAMENT SETTINGS
-- ============================================================
CREATE TABLE tournament_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_teams_season ON teams(season_id);
CREATE INDEX idx_players_season ON players(season_id);
CREATE INDEX idx_matches_season ON matches(season_id);
CREATE INDEX idx_matches_status ON matches(status);
CREATE INDEX idx_innings_match ON innings(match_id);
CREATE INDEX idx_overs_innings ON overs(innings_id);
CREATE INDEX idx_balls_over ON balls(over_id);
CREATE INDEX idx_balls_innings ON balls(innings_id);
CREATE INDEX idx_batting_scorecard_innings ON batting_scorecards(innings_id);
CREATE INDEX idx_bowling_scorecard_innings ON bowling_scorecards(innings_id);
CREATE INDEX idx_standings_season ON standings(season_id);
CREATE INDEX idx_player_stats_season ON player_statistics(season_id);
CREATE INDEX idx_announcements_published ON announcements(is_published, published_at DESC);
CREATE INDEX idx_gallery_season ON gallery(season_id);
CREATE INDEX idx_match_events_match ON match_events(match_id);
CREATE INDEX idx_players_name ON players USING gin(name gin_trgm_ops);

-- ============================================================
-- UPDATED_AT TRIGGERS
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_seasons_updated_at BEFORE UPDATE ON seasons FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON teams FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON players FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON matches FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_innings_updated_at BEFORE UPDATE ON innings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_standings_updated_at BEFORE UPDATE ON standings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_player_stats_updated_at BEFORE UPDATE ON player_statistics FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE innings ENABLE ROW LEVEL SECURITY;
ALTER TABLE overs ENABLE ROW LEVEL SECURITY;
ALTER TABLE balls ENABLE ROW LEVEL SECURITY;
ALTER TABLE batting_scorecards ENABLE ROW LEVEL SECURITY;
ALTER TABLE bowling_scorecards ENABLE ROW LEVEL SECURITY;
ALTER TABLE standings ENABLE ROW LEVEL SECURITY;
ALTER TABLE player_statistics ENABLE ROW LEVEL SECURITY;
ALTER TABLE sponsors ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE match_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE venues ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Public read seasons" ON seasons FOR SELECT USING (true);
CREATE POLICY "Public read teams" ON teams FOR SELECT USING (true);
CREATE POLICY "Public read players" ON players FOR SELECT USING (true);
CREATE POLICY "Public read team_players" ON team_players FOR SELECT USING (true);
CREATE POLICY "Public read matches" ON matches FOR SELECT USING (true);
CREATE POLICY "Public read innings" ON innings FOR SELECT USING (true);
CREATE POLICY "Public read overs" ON overs FOR SELECT USING (true);
CREATE POLICY "Public read balls" ON balls FOR SELECT USING (true);
CREATE POLICY "Public read batting_scorecards" ON batting_scorecards FOR SELECT USING (true);
CREATE POLICY "Public read bowling_scorecards" ON bowling_scorecards FOR SELECT USING (true);
CREATE POLICY "Public read standings" ON standings FOR SELECT USING (true);
CREATE POLICY "Public read player_statistics" ON player_statistics FOR SELECT USING (true);
CREATE POLICY "Public read sponsors" ON sponsors FOR SELECT USING (is_active = true);
CREATE POLICY "Public read published announcements" ON announcements FOR SELECT USING (is_published = true);
CREATE POLICY "Public read gallery" ON gallery FOR SELECT USING (is_published = true);
CREATE POLICY "Public read match_events" ON match_events FOR SELECT USING (true);
CREATE POLICY "Public read active banners" ON banners FOR SELECT USING (is_active = true);
CREATE POLICY "Public read settings" ON tournament_settings FOR SELECT USING (true);
CREATE POLICY "Public read venues" ON venues FOR SELECT USING (true);

-- Admin write policies (authenticated users)
CREATE POLICY "Admin manage seasons" ON seasons FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage teams" ON teams FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage players" ON players FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage team_players" ON team_players FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage matches" ON matches FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage innings" ON innings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage overs" ON overs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage balls" ON balls FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage batting_scorecards" ON batting_scorecards FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage bowling_scorecards" ON bowling_scorecards FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage standings" ON standings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage player_statistics" ON player_statistics FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage sponsors" ON sponsors FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage announcements" ON announcements FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage gallery" ON gallery FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage match_events" ON match_events FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage banners" ON banners FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage settings" ON tournament_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage venues" ON venues FOR ALL USING (auth.role() = 'authenticated');

-- ============================================================
-- DEFAULT SETTINGS
-- ============================================================
INSERT INTO tournament_settings (key, value, description) VALUES
  ('tournament_name', 'Farara Premier League', 'Tournament display name'),
  ('tournament_short_name', 'FCL', 'Short name / abbreviation'),
  ('win_points', '2', 'Points for a win'),
  ('tie_points', '1', 'Points for a tie'),
  ('loss_points', '0', 'Points for a loss'),
  ('default_overs', '20', 'Default match overs'),
  ('primary_color', '#1a1a2e', 'Primary brand color'),
  ('secondary_color', '#e94560', 'Secondary brand color'),
  ('tagline', 'Cricket Ka Gaon Ka Jashn', 'Tournament tagline');

-- ============================================================
-- STORED PROCEDURE: Update Standings After Match
-- ============================================================
CREATE OR REPLACE FUNCTION update_standings_after_match(p_match_id UUID)
RETURNS void AS $$
DECLARE
  v_match matches%ROWTYPE;
  v_inn1 innings%ROWTYPE;
  v_inn2 innings%ROWTYPE;
  v_team1_nrr_runs NUMERIC;
  v_team2_nrr_runs NUMERIC;
BEGIN
  SELECT * INTO v_match FROM matches WHERE id = p_match_id AND status = 'completed';
  IF NOT FOUND THEN RETURN; END IF;

  SELECT * INTO v_inn1 FROM innings WHERE match_id = p_match_id AND innings_number = 1;
  SELECT * INTO v_inn2 FROM innings WHERE match_id = p_match_id AND innings_number = 2;

  -- Upsert standings for both teams
  INSERT INTO standings (season_id, team_id) VALUES (v_match.season_id, v_match.team1_id) ON CONFLICT (season_id, team_id) DO NOTHING;
  INSERT INTO standings (season_id, team_id) VALUES (v_match.season_id, v_match.team2_id) ON CONFLICT (season_id, team_id) DO NOTHING;

  -- Update matches played
  UPDATE standings SET matches_played = matches_played + 1 WHERE season_id = v_match.season_id AND team_id IN (v_match.team1_id, v_match.team2_id);

  -- Update wins/losses and points
  IF v_match.winner_id = v_match.team1_id THEN
    UPDATE standings SET wins = wins + 1, points = points + 2 WHERE season_id = v_match.season_id AND team_id = v_match.team1_id;
    UPDATE standings SET losses = losses + 1 WHERE season_id = v_match.season_id AND team_id = v_match.team2_id;
  ELSIF v_match.winner_id = v_match.team2_id THEN
    UPDATE standings SET wins = wins + 1, points = points + 2 WHERE season_id = v_match.season_id AND team_id = v_match.team2_id;
    UPDATE standings SET losses = losses + 1 WHERE season_id = v_match.season_id AND team_id = v_match.team1_id;
  ELSE
    UPDATE standings SET ties = ties + 1, points = points + 1 WHERE season_id = v_match.season_id AND team_id IN (v_match.team1_id, v_match.team2_id);
  END IF;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- REALTIME: Enable for key tables
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE matches;
ALTER PUBLICATION supabase_realtime ADD TABLE innings;
ALTER PUBLICATION supabase_realtime ADD TABLE balls;
ALTER PUBLICATION supabase_realtime ADD TABLE overs;
ALTER PUBLICATION supabase_realtime ADD TABLE standings;
ALTER PUBLICATION supabase_realtime ADD TABLE match_events;
ALTER PUBLICATION supabase_realtime ADD TABLE batting_scorecards;
ALTER PUBLICATION supabase_realtime ADD TABLE bowling_scorecards;
