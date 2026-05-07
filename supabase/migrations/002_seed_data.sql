-- FCL Seed Data for Development

-- Sample Season
INSERT INTO seasons (id, name, year, status, start_date, end_date, description, is_current)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'FCL 2026',
  2026,
  'active',
  '2026-03-01',
  '2026-05-31',
  'The inaugural season of Farara Premier League',
  true
);

-- Sample Venue
INSERT INTO venues (id, name, location, capacity)
VALUES (
  'b1c2d3e4-f5a6-7890-bcde-f12345678901',
  'Farara Cricket Ground',
  'Farara Village',
  5000
);

-- Sample Teams
INSERT INTO teams (id, season_id, name, short_name, primary_color, secondary_color, home_venue_id)
VALUES
  ('c1d2e3f4-a5b6-7890-cdef-123456789012', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Farara Warriors', 'FW', '#1a1a2e', '#e94560', 'b1c2d3e4-f5a6-7890-bcde-f12345678901'),
  ('d1e2f3a4-b5c6-7890-defa-234567890123', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Village Kings', 'VK', '#2d6a4f', '#ffd166', 'b1c2d3e4-f5a6-7890-bcde-f12345678901'),
  ('e1f2a3b4-c5d6-7890-efab-345678901234', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Farara Royals', 'FR', '#7209b7', '#f72585', 'b1c2d3e4-f5a6-7890-bcde-f12345678901'),
  ('f1a2b3c4-d5e6-7890-fabc-456789012345', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Thunder Strikers', 'TS', '#f77f00', '#023e8a', 'b1c2d3e4-f5a6-7890-bcde-f12345678901');

-- Sample Players
INSERT INTO players (id, season_id, name, role, batting_style, jersey_number)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Raju Sharma', 'batsman', 'right-hand', 1),
  ('22222222-2222-2222-2222-222222222222', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Suresh Patel', 'bowler', 'right-hand', 7),
  ('33333333-3333-3333-3333-333333333333', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Mohan Kumar', 'all-rounder', 'left-hand', 11),
  ('44444444-4444-4444-4444-444444444444', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Arjun Singh', 'wicket-keeper', 'right-hand', 4),
  ('55555555-5555-5555-5555-555555555555', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Vinay Yadav', 'batsman', 'right-hand', 5),
  ('66666666-6666-6666-6666-666666666666', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Prakash Verma', 'bowler', 'right-hand', 9),
  ('77777777-7777-7777-7777-777777777777', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Dinesh Tiwari', 'all-rounder', 'right-hand', 3),
  ('88888888-8888-8888-8888-888888888888', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Ramesh Gupta', 'batsman', 'left-hand', 12);

-- Assign players to teams
INSERT INTO team_players (team_id, player_id, is_captain) VALUES
  ('c1d2e3f4-a5b6-7890-cdef-123456789012', '11111111-1111-1111-1111-111111111111', true),
  ('c1d2e3f4-a5b6-7890-cdef-123456789012', '22222222-2222-2222-2222-222222222222', false),
  ('d1e2f3a4-b5c6-7890-defa-234567890123', '33333333-3333-3333-3333-333333333333', true),
  ('d1e2f3a4-b5c6-7890-defa-234567890123', '44444444-4444-4444-4444-444444444444', false),
  ('e1f2a3b4-c5d6-7890-efab-345678901234', '55555555-5555-5555-5555-555555555555', true),
  ('e1f2a3b4-c5d6-7890-efab-345678901234', '66666666-6666-6666-6666-666666666666', false),
  ('f1a2b3c4-d5e6-7890-fabc-456789012345', '77777777-7777-7777-7777-777777777777', true),
  ('f1a2b3c4-d5e6-7890-fabc-456789012345', '88888888-8888-8888-8888-888888888888', false);

-- Initialize standings
INSERT INTO standings (season_id, team_id, matches_played, wins, losses, points, net_run_rate)
VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'c1d2e3f4-a5b6-7890-cdef-123456789012', 3, 2, 1, 4, 0.845),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'd1e2f3a4-b5c6-7890-defa-234567890123', 3, 2, 1, 4, 0.612),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'e1f2a3b4-c5d6-7890-efab-345678901234', 2, 1, 1, 2, -0.150),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'f1a2b3c4-d5e6-7890-fabc-456789012345', 2, 0, 2, 0, -1.200);

-- Sample Announcement
INSERT INTO announcements (season_id, title, content, is_published, published_at)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'FCL 2026 Season Kickoff!',
  'We are thrilled to announce the launch of the Farara Premier League 2026! Join us for an exciting season of cricket featuring the best players from our village. Matches will be played every weekend at Farara Cricket Ground.',
  true,
  NOW()
);

-- Sample Sponsor
INSERT INTO sponsors (season_id, name, category, is_active, display_order)
VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Village Mart', 'title', true, 1),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Farara Dhaba', 'gold', true, 2),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Kisan Credit Union', 'silver', true, 3);
