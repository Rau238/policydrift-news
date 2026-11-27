import 'package:material_ui/material_ui.dart';
import '../config/app_config.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';
import '../widgets/brand_logo.dart';

class MarketsCalendarScreen extends StatefulWidget {
  final AppState appState;

  const MarketsCalendarScreen({super.key, required this.appState});

  @override
  State<MarketsCalendarScreen> createState() => _MarketsCalendarScreenState();
}

class _MarketsCalendarScreenState extends State<MarketsCalendarScreen> {
  int _tab = 0; // 0 = Markets, 1 = Calendar
  bool _loading = true;
  String? _error;
  List<MarketQuote> _quotes = [];
  List<CalendarEvent> _events = [];
  String _calendarType = 'all';
  String _impactFilter = 'all';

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
        widget.appState.api.fetchMarketQuotes(),
        widget.appState.api.fetchCalendar(type: _calendarType, impact: _impactFilter),
      ]);
      if (!mounted) return;
      setState(() {
        _quotes = results[0] as List<MarketQuote>;
        _events = results[1] as List<CalendarEvent>;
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

  Future<void> _reloadCalendarOnly() async {
    setState(() => _loading = true);
    try {
      final items = await widget.appState.api.fetchCalendar(
        type: _calendarType,
        impact: _impactFilter,
      );
      if (!mounted) return;
      setState(() {
        _events = items;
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
        title: const NewsFree365HeaderBrand(sectionLabel: 'Markets'),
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
                ButtonSegment(value: 0, icon: Icon(Icons.candlestick_chart_rounded), label: Text('Live Markets')),
                ButtonSegment(value: 1, icon: Icon(Icons.calendar_month_rounded), label: Text('Calendar')),
              ],
              selected: {_tab},
              onSelectionChanged: (sel) => setState(() => _tab = sel.first),
            ),
          ),
          if (_tab == 1) ...[
            SizedBox(
              height: 36,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 14),
                itemCount: AppConfig.calendarTypes.length,
                separatorBuilder: (_, _) => const SizedBox(width: 6),
                itemBuilder: (_, idx) {
                  final entry = AppConfig.calendarTypes[idx];
                  return FilterChip(
                    label: Text(entry.value, style: const TextStyle(fontSize: 12)),
                    selected: _calendarType == entry.key,
                    visualDensity: VisualDensity.compact,
                    onSelected: (_) {
                      setState(() => _calendarType = entry.key);
                      _reloadCalendarOnly();
                    },
                  );
                },
              ),
            ),
            const SizedBox(height: 6),
            SizedBox(
              height: 32,
              child: ListView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 14),
                children: ['all', 'high', 'medium', 'low'].map((imp) {
                  final label = imp == 'all' ? 'All Impact' : '${imp[0].toUpperCase()}${imp.substring(1)} Impact';
                  return Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: ChoiceChip(
                      label: Text(label, style: const TextStyle(fontSize: 11.5)),
                      selected: _impactFilter == imp,
                      visualDensity: VisualDensity.compact,
                      onSelected: (_) {
                        setState(() => _impactFilter = imp);
                        _reloadCalendarOnly();
                      },
                    ),
                  );
                }).toList(),
              ),
            ),
            const SizedBox(height: 6),
          ],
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
                        child: _tab == 0 ? _buildMarketsList() : _buildCalendarList(),
                      ),
          ),
        ],
      ),
    );
  }

  Widget _buildMarketsList() {
    if (_quotes.isEmpty) {
      return ListView(
        children: const [
          SizedBox(height: 120),
          Center(child: Text('No market quotes available.')),
        ],
      );
    }

    final grouped = <String, List<MarketQuote>>{};
    for (final q in _quotes) {
      grouped.putIfAbsent(q.group, () => []).add(q);
    }

    final theme = Theme.of(context);
    return ListView(
      padding: const EdgeInsets.all(14),
      children: grouped.entries.map((entry) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Padding(
              padding: const EdgeInsets.only(top: 6, bottom: 8),
              child: Text(
                entry.key.toUpperCase(),
                style: theme.textTheme.labelMedium?.copyWith(
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.8,
                  color: theme.colorScheme.primary,
                ),
              ),
            ),
            ...entry.value.map((q) {
              final pct = q.changePercent ?? 0;
              final up = pct >= 0;
              final deltaColor = up ? const Color(0xFF16A34A) : const Color(0xFFE11D48);
              return Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Card(
                  child: ListTile(
                    title: Text(q.label, style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Text('${q.symbol} • ${q.country}', style: theme.textTheme.bodySmall),
                    trailing: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text(
                          q.price != null ? q.price!.toStringAsFixed(q.price! > 100 ? 2 : 4) : '--',
                          style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                        ),
                        const SizedBox(height: 2),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                          decoration: BoxDecoration(
                            color: deltaColor.withValues(alpha: 0.12),
                            borderRadius: BorderRadius.circular(6),
                          ),
                          child: Text(
                            '${up ? '+' : ''}${pct.toStringAsFixed(2)}%',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: deltaColor,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              );
            }),
            const SizedBox(height: 8),
          ],
        );
      }).toList(),
    );
  }

  Widget _buildCalendarList() {
    if (_events.isEmpty) {
      return ListView(
        children: const [
          SizedBox(height: 120),
          Center(child: Text('No calendar events match your filter.')),
        ],
      );
    }

    final theme = Theme.of(context);
    return ListView.separated(
      padding: const EdgeInsets.all(14),
      itemCount: _events.length,
      separatorBuilder: (_, _) => const SizedBox(height: 10),
      itemBuilder: (_, idx) {
        final ev = _events[idx];
        final impColor = switch (ev.impact.toLowerCase()) {
          'high' => const Color(0xFFE11D48),
          'medium' => const Color(0xFFD97706),
          _ => const Color(0xFF0D9488),
        };
        return Card(
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Text('${ev.flag} ${ev.country}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                      decoration: BoxDecoration(
                        color: impColor.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        ev.impact.toUpperCase(),
                        style: TextStyle(fontSize: 10, fontWeight: FontWeight.w800, color: impColor),
                      ),
                    ),
                    const Spacer(),
                    Text(
                      ev.countdown.isNotEmpty ? ev.countdown : ev.date,
                      style: theme.textTheme.labelSmall?.copyWith(
                        fontWeight: FontWeight.w700,
                        color: theme.colorScheme.primary,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(ev.title, style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
                const SizedBox(height: 4),
                Text(
                  '${ev.date} • ${ev.time}${ev.authority.isNotEmpty ? ' • ${ev.authority}' : ''}',
                  style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                ),
                if (ev.forecast != null || ev.previous != null || ev.actual != null) ...[
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 14,
                    runSpacing: 4,
                    children: [
                      if (ev.actual != null) Text('Actual: ${ev.actual}', style: const TextStyle(fontWeight: FontWeight.w700)),
                      if (ev.forecast != null) Text('Forecast: ${ev.forecast}', style: theme.textTheme.bodySmall),
                      if (ev.previous != null) Text('Previous: ${ev.previous}', style: theme.textTheme.bodySmall),
                    ],
                  ),
                ],
              ],
            ),
          ),
        );
      },
    );
  }
}
