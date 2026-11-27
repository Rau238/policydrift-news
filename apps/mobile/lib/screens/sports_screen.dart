import 'package:material_ui/material_ui.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';
import '../widgets/brand_logo.dart';

class SportsScreen extends StatefulWidget {
  final AppState appState;

  const SportsScreen({super.key, required this.appState});

  @override
  State<SportsScreen> createState() => _SportsScreenState();
}

class _SportsScreenState extends State<SportsScreen> {
  int _sportTab = 0; // 0 = Cricket, 1 = Football
  bool _loading = true;
  String? _error;
  CricketOverview _cricket = const CricketOverview(live: [], recent: [], upcoming: []);
  FootballOverview _football = const FootballOverview(live: [], recent: [], upcoming: []);

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final results = await Future.wait([
        widget.appState.api.fetchCricketOverview(),
        widget.appState.api.fetchFootballOverview(),
      ]);
      if (!mounted) return;
      setState(() {
        _cricket = results[0] as CricketOverview;
        _football = results[1] as FootballOverview;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString().replaceFirst('Exception: ', '');
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const NewsFree365HeaderBrand(sectionLabel: 'Sports'),
        actions: [
          IconButton(icon: const Icon(Icons.refresh_rounded), onPressed: _load),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 8),
            child: SegmentedButton<int>(
              segments: const [
                ButtonSegment(value: 0, icon: Icon(Icons.sports_cricket_rounded), label: Text('Cricket')),
                ButtonSegment(value: 1, icon: Icon(Icons.sports_soccer_rounded), label: Text('Football')),
              ],
              selected: {_sportTab},
              onSelectionChanged: (sel) => setState(() => _sportTab = sel.first),
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _error != null
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(_error!),
                            const SizedBox(height: 8),
                            FilledButton(onPressed: _load, child: const Text('Retry')),
                          ],
                        ),
                      )
                    : RefreshIndicator(
                        onRefresh: _load,
                        child: _sportTab == 0 ? _buildCricketList() : _buildFootballList(),
                      ),
          ),
        ],
      ),
    );
  }

  Widget _buildSectionHeader(String title, Color color) {
    return Padding(
      padding: const EdgeInsets.only(top: 8, bottom: 8),
      child: Row(
        children: [
          Container(width: 8, height: 8, decoration: BoxDecoration(color: color, shape: BoxShape.circle)),
          const SizedBox(width: 8),
          Text(title, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
        ],
      ),
    );
  }

  Widget _buildCricketList() {
    final allEmpty = _cricket.live.isEmpty && _cricket.recent.isEmpty && _cricket.upcoming.isEmpty;
    if (allEmpty) {
      return ListView(
        children: const [
          SizedBox(height: 120),
          Center(child: Text('No active cricket telemetry cached right now.')),
        ],
      );
    }

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        if (_cricket.live.isNotEmpty) ...[
          _buildSectionHeader('Live Cricket', const Color(0xFFE11D48)),
          ..._cricket.live.map((m) => _cricketCard(m, isLive: true)),
        ],
        if (_cricket.recent.isNotEmpty) ...[
          _buildSectionHeader('Recent Results', const Color(0xFF0D9488)),
          ..._cricket.recent.map((m) => _cricketCard(m)),
        ],
        if (_cricket.upcoming.isNotEmpty) ...[
          _buildSectionHeader('Upcoming Fixtures', const Color(0xFF0284C7)),
          ..._cricket.upcoming.map((m) => _cricketCard(m)),
        ],
      ],
    );
  }

  Widget _cricketCard(CricketMatchSummary m, {bool isLive = false}) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Card(
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute(
              builder: (_) => _CricketDetailScreen(appState: widget.appState, summary: m),
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        m.series ?? m.title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                      ),
                    ),
                    if (isLive)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                        decoration: BoxDecoration(
                          color: const Color(0xFFE11D48).withValues(alpha: 0.14),
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: const Text(
                          'LIVE',
                          style: TextStyle(color: Color(0xFFE11D48), fontSize: 10, fontWeight: FontWeight.w800),
                        ),
                      ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(m.title, style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
                if (m.team1Name != null || m.team2Name != null) ...[
                  const SizedBox(height: 8),
                  if (m.team1Name != null)
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(m.team1Name!, style: const TextStyle(fontWeight: FontWeight.w600)),
                        Text(m.team1Score ?? '-', style: const TextStyle(fontWeight: FontWeight.w800)),
                      ],
                    ),
                  if (m.team2Name != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(m.team2Name!, style: const TextStyle(fontWeight: FontWeight.w600)),
                          Text(m.team2Score ?? '-', style: const TextStyle(fontWeight: FontWeight.w800)),
                        ],
                      ),
                    ),
                ],
                const SizedBox(height: 8),
                Text(
                  m.status,
                  style: theme.textTheme.bodySmall?.copyWith(
                    color: theme.colorScheme.primary,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildFootballList() {
    final allEmpty = _football.live.isEmpty && _football.recent.isEmpty && _football.upcoming.isEmpty;
    if (allEmpty) {
      return ListView(
        children: const [
          SizedBox(height: 120),
          Center(child: Text('No active football fixtures cached right now.')),
        ],
      );
    }

    return ListView(
      padding: const EdgeInsets.all(14),
      children: [
        if (_football.live.isNotEmpty) ...[
          _buildSectionHeader('Live Football', const Color(0xFFE11D48)),
          ..._football.live.map((m) => _footballCard(m, isLive: true)),
        ],
        if (_football.recent.isNotEmpty) ...[
          _buildSectionHeader('Recent Results', const Color(0xFF0D9488)),
          ..._football.recent.map((m) => _footballCard(m)),
        ],
        if (_football.upcoming.isNotEmpty) ...[
          _buildSectionHeader('Upcoming Matches', const Color(0xFF0284C7)),
          ..._football.upcoming.map((m) => _footballCard(m)),
        ],
      ],
    );
  }

  Widget _footballCard(FootballMatchSummary m, {bool isLive = false}) {
    final theme = Theme.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: Card(
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute(
              builder: (_) => _FootballDetailScreen(appState: widget.appState, summary: m),
            ),
          ),
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Expanded(
                      child: Text(
                        m.league,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.textTheme.labelSmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                      ),
                    ),
                    Text(
                      isLive ? (m.minute ?? m.statusText) : m.statusText,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: isLive ? const Color(0xFFE11D48) : theme.colorScheme.primary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: Text(
                        m.homeTeam,
                        textAlign: TextAlign.end,
                        style: const TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                    Container(
                      margin: const EdgeInsets.symmetric(horizontal: 12),
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                      decoration: BoxDecoration(
                        color: theme.colorScheme.surfaceContainerHighest.withValues(alpha: 0.45),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        m.homeScore != null && m.awayScore != null
                            ? '${m.homeScore} : ${m.awayScore}'
                            : 'vs',
                        style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 15),
                      ),
                    ),
                    Expanded(
                      child: Text(
                        m.awayTeam,
                        textAlign: TextAlign.start,
                        style: const TextStyle(fontWeight: FontWeight.w700),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _CricketDetailScreen extends StatefulWidget {
  final AppState appState;
  final CricketMatchSummary summary;

  const _CricketDetailScreen({required this.appState, required this.summary});

  @override
  State<_CricketDetailScreen> createState() => _CricketDetailScreenState();
}

class _CricketDetailScreenState extends State<_CricketDetailScreen> {
  Map<String, dynamic>? _detail;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final d = await widget.appState.api.fetchCricketMatchDetail(widget.summary.matchId);
      if (!mounted) return;
      setState(() {
        _detail = d;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final innings = (_detail?['innings'] as List?) ?? [];
    final batsmen = (_detail?['current_batsmen'] as List?) ?? [];
    final bowlers = (_detail?['current_bowlers'] as List?) ?? [];
    final commentary = (_detail?['recent_commentary'] as List?) ?? [];

    return Scaffold(
      appBar: AppBar(title: Text(widget.summary.title)),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _detail?['status_text']?.toString() ?? widget.summary.status,
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w800,
                              color: theme.colorScheme.primary,
                            ),
                          ),
                          if (_detail?['venue'] != null) ...[
                            const SizedBox(height: 6),
                            Text(_detail!['venue'].toString(), style: theme.textTheme.bodySmall),
                          ],
                          const SizedBox(height: 10),
                          for (final inn in innings.whereType<Map>())
                            Padding(
                              padding: const EdgeInsets.only(bottom: 4),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(inn['team_name']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w700)),
                                  Text(inn['score_str']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w800)),
                                ],
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                  if (batsmen.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    Text('Batters', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 6),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          children: batsmen.whereType<Map>().map((b) {
                            return Padding(
                              padding: const EdgeInsets.symmetric(vertical: 4),
                              child: Row(
                                children: [
                                  Expanded(child: Text(b['name']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w600))),
                                  Text('${b['runs'] ?? 0} (${b['balls'] ?? 0})  SR ${b['strike_rate'] ?? 0}'),
                                ],
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                    ),
                  ],
                  if (bowlers.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    Text('Bowlers', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 6),
                    Card(
                      child: Padding(
                        padding: const EdgeInsets.all(12),
                        child: Column(
                          children: bowlers.whereType<Map>().map((bw) {
                            return Padding(
                              padding: const EdgeInsets.symmetric(vertical: 4),
                              child: Row(
                                children: [
                                  Expanded(child: Text(bw['name']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w600))),
                                  Text('${bw['overs'] ?? 0}ov  ${bw['wickets'] ?? 0}/${bw['runs'] ?? 0}  Econ ${bw['economy'] ?? 0}'),
                                ],
                              ),
                            );
                          }).toList(),
                        ),
                      ),
                    ),
                  ],
                  if (commentary.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    Text('Recent Commentary', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 6),
                    for (final line in commentary.take(10))
                      Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Card(
                          child: Padding(
                            padding: const EdgeInsets.all(12),
                            child: Text(line.toString()),
                          ),
                        ),
                      ),
                  ],
                ],
              ),
            ),
    );
  }
}

class _FootballDetailScreen extends StatefulWidget {
  final AppState appState;
  final FootballMatchSummary summary;

  const _FootballDetailScreen({required this.appState, required this.summary});

  @override
  State<_FootballDetailScreen> createState() => _FootballDetailScreenState();
}

class _FootballDetailScreenState extends State<_FootballDetailScreen> {
  Map<String, dynamic>? _detail;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final d = await widget.appState.api.fetchFootballMatchDetail(widget.summary.matchId);
      if (!mounted) return;
      setState(() {
        _detail = d;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final events = (_detail?['events'] as List?) ?? [];

    return Scaffold(
      appBar: AppBar(title: Text(widget.summary.title)),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Column(
                        children: [
                          Text(widget.summary.league, style: theme.textTheme.labelMedium),
                          const SizedBox(height: 10),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceAround,
                            children: [
                              Expanded(
                                child: Text(
                                  widget.summary.homeTeam,
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                                ),
                              ),
                              Text(
                                '${_detail?['home_score'] ?? widget.summary.homeScore ?? '-'} : ${_detail?['away_score'] ?? widget.summary.awayScore ?? '-'}',
                                style: const TextStyle(fontWeight: FontWeight.w900, fontSize: 22),
                              ),
                              Expanded(
                                child: Text(
                                  widget.summary.awayTeam,
                                  textAlign: TextAlign.center,
                                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          Text(
                            _detail?['status_text']?.toString() ?? widget.summary.statusText,
                            style: TextStyle(color: theme.colorScheme.primary, fontWeight: FontWeight.w700),
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (events.isNotEmpty) ...[
                    const SizedBox(height: 14),
                    Text('Match Events', style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w800)),
                    const SizedBox(height: 8),
                    for (final ev in events.whereType<Map>())
                      Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Card(
                          child: ListTile(
                            leading: CircleAvatar(
                              radius: 16,
                              child: Text(ev['minute']?.toString() ?? '-', style: const TextStyle(fontSize: 11)),
                            ),
                            title: Text(ev['player_name']?.toString() ?? ''),
                            subtitle: Text('${ev['event_type'] ?? ''} (${ev['team_side'] ?? ''})'),
                            trailing: ev['score_after'] != null ? Text(ev['score_after'].toString()) : null,
                          ),
                        ),
                      ),
                  ],
                ],
              ),
            ),
    );
  }
}
