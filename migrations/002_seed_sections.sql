-- Phase 1: Seed 13 fixed sections (idempotent)

INSERT INTO sections (`key`, label, tab_group, icon, color, sort_order) VALUES
  ('risk',           'Risk & Outlook',              'Risk & Outlook',         'alert-triangle', 'red',      1),
  ('demographics',   'Demographics & Society',      'Identity & Overview',    'users',          'blue',     2),
  ('geography',      'Geography & Resources',       'Identity & Overview',    'map',            'green',    3),
  ('health',         'Health & Pandemic',           'Identity & Overview',    'activity',       'teal',     4),
  ('governance',     'Human Rights & Governance',   'Leadership & Politics',  'scale',          'purple',   5),
  ('energy',         'Energy & Minerals',           'Economy & Trade',        'zap',            'orange',   6),
  ('infrastructure', 'Infrastructure & Connectivity', 'Economy & Trade',        'construction',   'gray',     7),
  ('finance',        'Finance & Investment',        'Economy & Trade',        'coins',          'gold',     8),
  ('cyber',          'Technology, Cyber & Space',   'Defence & Sanctions',    'shield',         'red',      9),
  ('treaties',       'Treaties & Compliance',       'Diplomacy & History',    'scroll',         'navy',    10),
  ('soft_power',     'Culture & Soft Power',        'Diplomacy & History',    'drama',          'pink',    11),
  ('disinfo',        'Disinformation',              'News & Security',        'radio',          'dark-red',12),
  ('calendar',       'Calendar & Events',           'Organizations & Events', 'calendar',       'blue',    13)
ON DUPLICATE KEY UPDATE
  label = VALUES(label),
  tab_group = VALUES(tab_group),
  icon = VALUES(icon),
  color = VALUES(color),
  sort_order = VALUES(sort_order);
