import 'package:material_ui/material_ui.dart';
import '../config/app_config.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';
import '../widgets/app_footer.dart';
import '../widgets/brand_logo.dart';
import '../widgets/news_card.dart';
import 'article_screen.dart';
import 'bookmarks_screen.dart';
import 'search_screen.dart';

class NewsScreen extends StatefulWidget {
  final AppState appState;

  const NewsScreen({super.key, required this.appState});

  @override
  State<NewsScreen> createState() => _NewsScreenState();
}

class _NewsScreenState extends State<NewsScreen> {
  final ScrollController _scrollController = ScrollController();

  String _feedType = 'latest';
  String _category = 'All';
  int _page = 1;
  bool _loading = true;
  bool _loadingMore = false;
  bool _hasMore = true;
  String? _error;
  List<PostItem> _posts = [];

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
    _loadInitial();
  }

  @override
  void dispose() {
    _scrollController.dispose();
    super.dispose();
  }

  bool get _supportsPagination => _feedType == 'latest' || _category != 'All';

  void _onScroll() {
    if (!_supportsPagination || _loadingMore || !_hasMore || _loading) return;
    if (_scrollController.position.pixels >= _scrollController.position.maxScrollExtent - 300) {
      _loadMore();
    }
  }

  Future<void> _loadInitial() async {
    setState(() {
      _loading = true;
      _error = null;
      _page = 1;
      _hasMore = true;
    });
    try {
      final items = await widget.appState.api.fetchNewsFeed(
        _feedType,
        category: _category,
        page: 1,
        limit: 20,
      );
      if (!mounted) return;
      setState(() {
        _posts = items;
        _hasMore = _supportsPagination && items.length >= 20;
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

  Future<void> _loadMore() async {
    setState(() => _loadingMore = true);
    try {
      final nextPage = _page + 1;
      final more = await widget.appState.api.fetchNewsFeed(
        _feedType,
        category: _category,
        page: nextPage,
        limit: 20,
      );
      if (!mounted) return;
      setState(() {
        _page = nextPage;
        _posts.addAll(more);
        _hasMore = more.length >= 20;
        _loadingMore = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _loadingMore = false);
    }
  }

  void _openArticle(PostItem post) {
    Navigator.of(context).push(
      MaterialPageRoute(
        builder: (_) => ArticleScreen(appState: widget.appState, initialPost: post),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(
        title: const NewsFree365HeaderBrand(),
        actions: [
          IconButton(
            tooltip: 'Bookmarks',
            icon: const Icon(Icons.bookmarks_outlined),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => BookmarksScreen(appState: widget.appState)),
            ),
          ),
          IconButton(
            tooltip: 'Search news',
            icon: const Icon(Icons.search_rounded),
            onPressed: () => Navigator.of(context).push(
              MaterialPageRoute(builder: (_) => SearchScreen(appState: widget.appState)),
            ),
          ),
        ],
      ),
      body: Column(
        children: [
          Container(
            color: theme.colorScheme.surface,
            padding: const EdgeInsets.only(top: 10, bottom: 6),
            child: Column(
              children: [
                SizedBox(
                  height: 36,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    itemCount: AppConfig.feedTabs.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 8),
                    itemBuilder: (_, idx) {
                      final entry = AppConfig.feedTabs[idx];
                      final selected = _feedType == entry.key && _category == 'All';
                      return ChoiceChip(
                        label: Text(entry.value),
                        selected: selected,
                        onSelected: (_) {
                          setState(() {
                            _feedType = entry.key;
                            _category = 'All';
                          });
                          _loadInitial();
                        },
                      );
                    },
                  ),
                ),
                const SizedBox(height: 6),
                SizedBox(
                  height: 34,
                  child: ListView.separated(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 14),
                    itemCount: AppConfig.categories.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 6),
                    itemBuilder: (_, idx) {
                      final cat = AppConfig.categories[idx];
                      final selected = _category == cat;
                      return FilterChip(
                        label: Text(cat, style: const TextStyle(fontSize: 12)),
                        selected: selected,
                        visualDensity: VisualDensity.compact,
                        onSelected: (_) {
                          setState(() => _category = cat);
                          _loadInitial();
                        },
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
          const Divider(height: 1),
          Expanded(
            child: _buildBody(theme),
          ),
        ],
      ),
    );
  }

  Widget _buildBody(ThemeData theme) {
    if (_loading) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.cloud_off_rounded, size: 44, color: theme.colorScheme.error),
              const SizedBox(height: 12),
              Text('Unable to load newsroom feed', style: theme.textTheme.titleMedium),
              const SizedBox(height: 6),
              Text(
                '${_error!}\nServer: ${widget.appState.apiBaseUrl}',
                textAlign: TextAlign.center,
                style: theme.textTheme.bodySmall?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
              const SizedBox(height: 14),
              FilledButton.icon(
                onPressed: _loadInitial,
                icon: const Icon(Icons.refresh_rounded),
                label: const Text('Retry'),
              ),
            ],
          ),
        ),
      );
    }

    if (_posts.isEmpty) {
      return RefreshIndicator(
        onRefresh: _loadInitial,
        child: ListView(
          children: const [
            SizedBox(height: 120),
            Center(child: Text('No articles found for this filter.')),
          ],
        ),
      );
    }

    return AnimatedBuilder(
      animation: widget.appState,
      builder: (context, _) {
        return RefreshIndicator(
          onRefresh: _loadInitial,
          child: ListView.separated(
            controller: _scrollController,
            padding: const EdgeInsets.all(14),
            itemCount: _posts.length + (_loadingMore ? 1 : (!_hasMore ? 1 : 0)),
            separatorBuilder: (_, _) => const SizedBox(height: 12),
            itemBuilder: (_, idx) {
              if (idx >= _posts.length) {
                if (_loadingMore) {
                  return const Padding(
                    padding: EdgeInsets.symmetric(vertical: 16),
                    child: Center(child: CircularProgressIndicator()),
                  );
                }
                return const AppFooter();
              }
              final post = _posts[idx];
              final saved = widget.appState.isBookmarked(post.id);
              if (idx == 0) {
                return HeroNewsCard(
                  post: post,
                  baseUrl: widget.appState.apiBaseUrl,
                  bookmarked: saved,
                  onTap: () => _openArticle(post),
                  onToggleBookmark: () => widget.appState.toggleBookmark(post),
                );
              }
              return CompactNewsCard(
                post: post,
                baseUrl: widget.appState.apiBaseUrl,
                bookmarked: saved,
                onTap: () => _openArticle(post),
                onToggleBookmark: () => widget.appState.toggleBookmark(post),
              );
            },
          ),
        );
      },
    );
  }
}
