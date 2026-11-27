import 'dart:async';
import 'package:material_ui/material_ui.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';
import '../widgets/news_card.dart';
import 'article_screen.dart';

class SearchScreen extends StatefulWidget {
  final AppState appState;

  const SearchScreen({super.key, required this.appState});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final TextEditingController _controller = TextEditingController();
  Timer? _debounce;
  bool _loading = false;
  String? _error;
  List<PostItem> _results = [];

  @override
  void dispose() {
    _debounce?.cancel();
    _controller.dispose();
    super.dispose();
  }

  void _onChanged(String value) {
    _debounce?.cancel();
    final q = value.trim();
    if (q.length < 2) {
      setState(() {
        _results = [];
        _loading = false;
        _error = null;
      });
      return;
    }
    _debounce = Timer(const Duration(milliseconds: 350), () => _runSearch(q));
  }

  Future<void> _runSearch(String query) async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final items = await widget.appState.api.searchPosts(query);
      if (!mounted) return;
      setState(() {
        _results = items;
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
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(
        title: TextField(
          controller: _controller,
          autofocus: true,
          onChanged: _onChanged,
          onSubmitted: (v) {
            if (v.trim().isNotEmpty) _runSearch(v.trim());
          },
          style: const TextStyle(color: Colors.white),
          cursorColor: const Color(0xFF5EEAD4),
          decoration: const InputDecoration(
            hintText: 'Search headlines, policy, markets...',
            hintStyle: TextStyle(color: Colors.white60),
            border: InputBorder.none,
          ),
        ),
        actions: [
          if (_controller.text.isNotEmpty)
            IconButton(
              icon: const Icon(Icons.close_rounded),
              onPressed: () {
                _controller.clear();
                _onChanged('');
              },
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
              ? Center(child: Text(_error!, style: TextStyle(color: theme.colorScheme.error)))
              : _controller.text.trim().length < 2
                  ? Center(
                      child: Text(
                        'Type at least 2 characters to search NewsFree365.',
                        style: theme.textTheme.bodyMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
                      ),
                    )
                  : _results.isEmpty
                      ? const Center(child: Text('No matching stories found.'))
                      : AnimatedBuilder(
                          animation: widget.appState,
                          builder: (_, _) => ListView.separated(
                            padding: const EdgeInsets.all(14),
                            itemCount: _results.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 10),
                            itemBuilder: (_, idx) {
                              final post = _results[idx];
                              return CompactNewsCard(
                                post: post,
                                baseUrl: widget.appState.apiBaseUrl,
                                bookmarked: widget.appState.isBookmarked(post.id),
                                onTap: () => Navigator.of(context).push(
                                  MaterialPageRoute(
                                    builder: (_) => ArticleScreen(
                                      appState: widget.appState,
                                      initialPost: post,
                                    ),
                                  ),
                                ),
                                onToggleBookmark: () => widget.appState.toggleBookmark(post),
                              );
                            },
                          ),
                        ),
    );
  }
}
