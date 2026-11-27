import 'package:material_ui/material_ui.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';

class QuizScreen extends StatefulWidget {
  final AppState appState;

  const QuizScreen({super.key, required this.appState});

  @override
  State<QuizScreen> createState() => _QuizScreenState();
}

class _QuizScreenState extends State<QuizScreen> {
  bool _loading = true;
  String? _error;
  List<QuizQuestion> _questions = [];
  int _index = 0;
  int? _selectedOption;
  int _score = 0;
  bool _completed = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
      _index = 0;
      _selectedOption = null;
      _score = 0;
      _completed = false;
    });
    try {
      final list = await widget.appState.api.fetchTodayQuiz();
      if (!mounted) return;
      setState(() {
        _questions = list;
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

  void _selectOption(int optionIdx) {
    if (_selectedOption != null) return;
    final q = _questions[_index];
    setState(() {
      _selectedOption = optionIdx;
      if (optionIdx == q.correctIndex) {
        _score += 1;
      }
    });
  }

  void _nextQuestion() {
    if (_index + 1 >= _questions.length) {
      setState(() => _completed = true);
      return;
    }
    setState(() {
      _index += 1;
      _selectedOption = null;
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Scaffold(
      appBar: AppBar(title: const Text('Daily News Quiz', style: TextStyle(fontWeight: FontWeight.w800))),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(_error!),
                      const SizedBox(height: 10),
                      FilledButton(onPressed: _load, child: const Text('Retry')),
                    ],
                  ),
                )
              : _questions.isEmpty
                  ? const Center(child: Text('No quiz questions available today.'))
                  : _completed
                      ? Center(
                          child: Padding(
                            padding: const EdgeInsets.all(24),
                            child: Card(
                              child: Padding(
                                padding: const EdgeInsets.all(24),
                                child: Column(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    Icon(Icons.emoji_events_rounded, size: 54, color: theme.colorScheme.primary),
                                    const SizedBox(height: 12),
                                    Text('Quiz Complete!', style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800)),
                                    const SizedBox(height: 8),
                                    Text(
                                      'You scored $_score / ${_questions.length}',
                                      style: theme.textTheme.titleLarge?.copyWith(
                                        color: theme.colorScheme.primary,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                    const SizedBox(height: 18),
                                    FilledButton.icon(
                                      onPressed: _load,
                                      icon: const Icon(Icons.replay_rounded),
                                      label: const Text('Play Again'),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        )
                      : _buildQuestionView(theme),
    );
  }

  Widget _buildQuestionView(ThemeData theme) {
    final q = _questions[_index];
    final answered = _selectedOption != null;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'Question ${_index + 1} of ${_questions.length}',
              style: theme.textTheme.labelLarge?.copyWith(fontWeight: FontWeight.w700),
            ),
            Text(
              q.category,
              style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.primary, fontWeight: FontWeight.w700),
            ),
          ],
        ),
        const SizedBox(height: 8),
        LinearProgressIndicator(value: (_index + 1) / _questions.length, borderRadius: BorderRadius.circular(999)),
        const SizedBox(height: 18),
        Text(
          q.question,
          style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800, height: 1.35),
        ),
        const SizedBox(height: 16),
        for (var i = 0; i < q.options.length; i++)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: _optionCard(theme, q, i, answered),
          ),
        if (answered) ...[
          const SizedBox(height: 10),
          Card(
            color: theme.colorScheme.primary.withValues(alpha: 0.08),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  if (q.keyTerm.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Text(
                        'Key Term: ${q.keyTerm}',
                        style: TextStyle(fontWeight: FontWeight.w800, color: theme.colorScheme.primary),
                      ),
                    ),
                  Text(q.explanation, style: theme.textTheme.bodyMedium?.copyWith(height: 1.5)),
                ],
              ),
            ),
          ),
          const SizedBox(height: 14),
          FilledButton(
            onPressed: _nextQuestion,
            child: Text(_index + 1 >= _questions.length ? 'See Final Score' : 'Next Question'),
          ),
        ],
      ],
    );
  }

  Widget _optionCard(ThemeData theme, QuizQuestion q, int idx, bool answered) {
    final isCorrect = idx == q.correctIndex;
    final isSelected = idx == _selectedOption;
    Color? borderColor;
    Color? bgColor;

    if (answered) {
      if (isCorrect) {
        borderColor = const Color(0xFF16A34A);
        bgColor = const Color(0xFF16A34A).withValues(alpha: 0.12);
      } else if (isSelected) {
        borderColor = const Color(0xFFE11D48);
        bgColor = const Color(0xFFE11D48).withValues(alpha: 0.12);
      }
    }

    final votePct = idx < q.audienceVotes.length ? q.audienceVotes[idx] : null;
    return Card(
      color: bgColor,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14),
        side: BorderSide(color: borderColor ?? theme.dividerColor.withValues(alpha: 0.35), width: borderColor != null ? 1.6 : 1),
      ),
      child: InkWell(
        borderRadius: BorderRadius.circular(14),
        onTap: answered ? null : () => _selectOption(idx),
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Row(
            children: [
              Expanded(
                child: Text(q.options[idx], style: const TextStyle(fontWeight: FontWeight.w600)),
              ),
              if (answered && votePct != null)
                Text(
                  '$votePct%',
                  style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                ),
            ],
          ),
        ),
      ),
    );
  }
}
