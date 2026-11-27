import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/app_config.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';
import '../widgets/app_footer.dart';
import '../widgets/brand_logo.dart';
import 'bookmarks_screen.dart';
import 'quiz_screen.dart';

class HubScreen extends StatefulWidget {
  final AppState appState;

  const HubScreen({super.key, required this.appState});

  @override
  State<HubScreen> createState() => _HubScreenState();
}

class _HubScreenState extends State<HubScreen> {
  final TextEditingController _emailCtrl = TextEditingController();
  final TextEditingController _serverCtrl = TextEditingController();

  ActivePoll? _poll;
  bool _pollLoading = true;
  bool _hasVoted = false;
  bool _subscribing = false;
  bool _testingHealth = false;
  String? _healthStatus;

  @override
  void initState() {
    super.initState();
    _serverCtrl.text = widget.appState.apiBaseUrl;
    _loadPoll();
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _serverCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadPoll() async {
    setState(() => _pollLoading = true);
    final poll = await widget.appState.api.fetchActivePoll();
    if (!mounted) return;
    setState(() {
      _poll = poll;
      _pollLoading = false;
    });
  }

  Future<void> _vote(String optionId) async {
    if (_poll == null || _hasVoted) return;
    try {
      final updated = await widget.appState.api.votePoll(_poll!.id, optionId);
      if (!mounted) return;
      setState(() {
        if (updated != null) _poll = updated;
        _hasVoted = true;
      });
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
      );
    }
  }

  Future<void> _subscribeNewsletter() async {
    final email = _emailCtrl.text.trim();
    if (!email.contains('@')) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a valid email address.')),
      );
      return;
    }
    setState(() => _subscribing = true);
    try {
      final msg = await widget.appState.api.subscribeNewsletter(email);
      if (!mounted) return;
      _emailCtrl.clear();
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
      );
    } finally {
      if (mounted) setState(() => _subscribing = false);
    }
  }

  Future<void> _saveAndTestServer(String url) async {
    _serverCtrl.text = url;
    await widget.appState.setApiBaseUrl(url);
    setState(() {
      _testingHealth = true;
      _healthStatus = null;
    });
    try {
      final ok = await widget.appState.api.checkHealth();
      if (!mounted) return;
      setState(() {
        _healthStatus = ok ? 'Connected (200 OK)' : 'Unexpected response';
        _testingHealth = false;
      });
      _loadPoll();
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _healthStatus = 'Failed: ${e.toString().replaceFirst('Exception: ', '')}';
        _testingHealth = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: const NewsFree365HeaderBrand(sectionLabel: 'Hub')),
      body: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          _buildQuizCard(theme),
          const SizedBox(height: 12),
          _buildBookmarksTile(theme),
          const SizedBox(height: 14),
          _buildPollCard(theme),
          const SizedBox(height: 14),
          _buildNewsletterCard(theme),
          const SizedBox(height: 14),
          _buildAppDownloadCard(theme),
          const SizedBox(height: 14),
          _buildSettingsCard(theme),
          const SizedBox(height: 8),
          const AppFooter(),
        ],
      ),
    );
  }

  Widget _buildQuizCard(ThemeData theme) {
    return Card(
      color: theme.colorScheme.primary.withValues(alpha: 0.08),
      child: ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        leading: CircleAvatar(
          backgroundColor: theme.colorScheme.primary,
          child: const Icon(Icons.quiz_rounded, color: Colors.white),
        ),
        title: const Text('Daily 5-Question News Quiz', style: TextStyle(fontWeight: FontWeight.w800)),
        subtitle: const Text('Test your policy, market & world affairs pulse'),
        trailing: const Icon(Icons.chevron_right_rounded),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute(builder: (_) => QuizScreen(appState: widget.appState)),
        ),
      ),
    );
  }

  Widget _buildBookmarksTile(ThemeData theme) {
    return AnimatedBuilder(
      animation: widget.appState,
      builder: (_, _) => Card(
        child: ListTile(
          leading: Icon(Icons.bookmarks_rounded, color: theme.colorScheme.primary),
          title: const Text('Saved Bookmarks', style: TextStyle(fontWeight: FontWeight.w700)),
          subtitle: Text('${widget.appState.bookmarks.length} saved stories'),
          trailing: const Icon(Icons.chevron_right_rounded),
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute(builder: (_) => BookmarksScreen(appState: widget.appState)),
          ),
        ),
      ),
    );
  }

  Widget _buildPollCard(ThemeData theme) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.poll_rounded, size: 18, color: theme.colorScheme.primary),
                const SizedBox(width: 6),
                const Text('Poll of the Day', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
                const Spacer(),
                if (_poll != null)
                  Text('${_poll!.totalVotes} votes', style: theme.textTheme.labelSmall),
              ],
            ),
            const SizedBox(height: 10),
            if (_pollLoading)
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 16),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_poll == null)
              const Text('No active poll right now.')
            else ...[
              Text(_poll!.question, style: theme.textTheme.titleSmall?.copyWith(fontWeight: FontWeight.w700)),
              const SizedBox(height: 12),
              for (final opt in _poll!.options) ...[
                Builder(builder: (_) {
                  final total = _poll!.totalVotes > 0 ? _poll!.totalVotes : 1;
                  final ratio = opt.votes / total;
                  final pct = (ratio * 100).round();
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(10),
                      onTap: _hasVoted ? null : () => _vote(opt.id),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(10),
                          border: Border.all(color: theme.dividerColor.withValues(alpha: 0.35)),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Expanded(child: Text(opt.text, style: const TextStyle(fontWeight: FontWeight.w600))),
                                if (_hasVoted) Text('$pct%', style: const TextStyle(fontWeight: FontWeight.w700)),
                              ],
                            ),
                            if (_hasVoted) ...[
                              const SizedBox(height: 6),
                              LinearProgressIndicator(value: ratio, minHeight: 5, borderRadius: BorderRadius.circular(999)),
                            ],
                          ],
                        ),
                      ),
                    ),
                  );
                }),
              ],
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildNewsletterCard(ThemeData theme) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.mark_email_read_outlined, size: 18, color: theme.colorScheme.primary),
                const SizedBox(width: 6),
                const Text('10 AM Daily Briefing', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              'Subscribe for curated policy, world, and market summaries.',
              style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _emailCtrl,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(
                      hintText: 'you@example.com',
                      isDense: true,
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(
                  onPressed: _subscribing ? null : _subscribeNewsletter,
                  child: _subscribing
                      ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
                      : const Text('Join'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildAppDownloadCard(ThemeData theme) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.install_mobile_rounded, size: 18, color: theme.colorScheme.primary),
                const SizedBox(width: 6),
                Text(
                  kIsWeb ? 'NewsFree365 Android App & Portal' : 'NewsFree365 Multi-Platform Links',
                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 15),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              kIsWeb
                  ? 'Install the native Android APK on your phone or read full desktop articles on www.newsfree365.live.'
                  : 'Open the web newsroom or share the direct app download link.',
              style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
            ),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                FilledButton.icon(
                  onPressed: () => launchUrl(
                    Uri.parse(AppConfig.androidApkDownloadUrl),
                    mode: LaunchMode.externalApplication,
                  ),
                  icon: const Icon(Icons.android_rounded, size: 18),
                  label: const Text('Download Android APK (64-bit Compact)'),
                ),
                OutlinedButton.icon(
                  onPressed: () => launchUrl(
                    Uri.parse(AppConfig.androidApkArm32DownloadUrl),
                    mode: LaunchMode.externalApplication,
                  ),
                  icon: const Icon(Icons.download_for_offline_outlined, size: 17),
                  label: const Text('32-bit APK'),
                ),
                OutlinedButton.icon(
                  onPressed: () => launchUrl(
                    Uri.parse(AppConfig.publicWebUrl),
                    mode: LaunchMode.externalApplication,
                  ),
                  icon: const Icon(Icons.public_rounded, size: 18),
                  label: const Text('Website'),
                ),
                OutlinedButton.icon(
                  onPressed: () => launchUrl(
                    Uri.parse(AppConfig.adminPortalUrl),
                    mode: LaunchMode.externalApplication,
                  ),
                  icon: const Icon(Icons.admin_panel_settings_outlined, size: 17),
                  label: const Text('Admin Portal'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSettingsCard(ThemeData theme) {
    return AnimatedBuilder(
      animation: widget.appState,
      builder: (_, _) => Card(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('App Appearance & API Server', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 15)),
              const SizedBox(height: 10),
              SegmentedButton<ThemeMode>(
                segments: const [
                  ButtonSegment(value: ThemeMode.system, label: Text('System')),
                  ButtonSegment(value: ThemeMode.light, label: Text('Light')),
                  ButtonSegment(value: ThemeMode.dark, label: Text('Dark')),
                ],
                selected: {widget.appState.themeMode},
                onSelectionChanged: (sel) => widget.appState.setThemeMode(sel.first),
              ),
              const SizedBox(height: 14),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: AppConfig.presetServers.map((preset) {
                  return ActionChip(
                    label: Text(preset.key, style: const TextStyle(fontSize: 11.5)),
                    onPressed: () => _saveAndTestServer(preset.value),
                  );
                }).toList(),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _serverCtrl,
                      decoration: const InputDecoration(
                        labelText: 'API Base URL',
                        isDense: true,
                        border: OutlineInputBorder(),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton.tonal(
                    onPressed: _testingHealth ? null : () => _saveAndTestServer(_serverCtrl.text),
                    child: _testingHealth
                        ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
                        : const Text('Test'),
                  ),
                ],
              ),
              if (_healthStatus != null) ...[
                const SizedBox(height: 8),
                Text(
                  _healthStatus!,
                  style: theme.textTheme.bodySmall?.copyWith(
                    fontWeight: FontWeight.w700,
                    color: _healthStatus!.startsWith('Connected')
                        ? const Color(0xFF16A34A)
                        : theme.colorScheme.error,
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
