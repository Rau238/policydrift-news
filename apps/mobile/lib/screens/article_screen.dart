import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import '../models/news_models.dart';
import '../services/app_state.dart';
import '../widgets/html_article_view.dart';
import '../widgets/news_card.dart';

class ArticleScreen extends StatefulWidget {
  final AppState appState;
  final PostItem initialPost;

  const ArticleScreen({
    super.key,
    required this.appState,
    required this.initialPost,
  });

  @override
  State<ArticleScreen> createState() => _ArticleScreenState();
}

class _ArticleScreenState extends State<ArticleScreen> {
  PostDetail? _detail;
  bool _loading = true;
  String? _error;
  bool _liked = false;
  late int _likeCount;

  @override
  void initState() {
    super.initState();
    _likeCount = widget.initialPost.likeCount;
    _loadDetail();
  }

  Future<void> _loadDetail() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final detail = await widget.appState.api.fetchPostDetail(widget.initialPost.slug);
      if (!mounted) return;
      setState(() {
        _detail = detail;
        _likeCount = detail.likeCount;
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

  Future<void> _handleLike() async {
    if (_liked) return;
    setState(() {
      _liked = true;
      _likeCount += 1;
    });
    try {
      await widget.appState.api.recordEngagement(widget.initialPost.id, 'like');
    } catch (_) {}
  }

  Future<void> _handleShare() async {
    final post = _detail ?? widget.initialPost;
    final cleanBase = widget.appState.apiBaseUrl.replaceAll(RegExp(r'/+$'), '');
    final url = '$cleanBase/news/${post.slug}';
    await SharePlus.instance.share(ShareParams(text: '${post.title}\n$url', subject: post.title));
    widget.appState.api.recordEngagement(post.id, 'share').catchError((_) {});
  }

  Future<void> _openOriginal() async {
    final urlStr = _detail?.originalUrl ?? widget.initialPost.originalUrl;
    if (urlStr == null || urlStr.isEmpty) return;
    final uri = Uri.tryParse(urlStr);
    if (uri != null) {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final post = _detail ?? widget.initialPost;

    return Scaffold(
      appBar: AppBar(
        title: Text(post.category, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
        actions: [
          AnimatedBuilder(
            animation: widget.appState,
            builder: (_, _) {
              final saved = widget.appState.isBookmarked(post.id);
              return IconButton(
                icon: Icon(saved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded),
                onPressed: () => widget.appState.toggleBookmark(post),
              );
            },
          ),
          IconButton(icon: const Icon(Icons.share_rounded), onPressed: _handleShare),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          CategoryBadge(category: post.category, isBreaking: post.isBreaking),
          const SizedBox(height: 10),
          Text(
            post.title,
            style: theme.textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w800, height: 1.25),
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 12,
            runSpacing: 4,
            children: [
              Text(
                formatRelativeTime(post.publishedAt),
                style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
              Text(
                '${post.readingTimeMinutes} min read',
                style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
              Text(
                '${post.viewCount} views',
                style: theme.textTheme.labelMedium?.copyWith(color: theme.colorScheme.onSurfaceVariant),
              ),
            ],
          ),
          const SizedBox(height: 14),
          StoryImage(
            imageUrl: post.imageUrl,
            baseUrl: widget.appState.apiBaseUrl,
            category: post.category,
            height: 220,
            borderRadius: 14,
          ),
          if (post.excerpt != null && post.excerpt!.isNotEmpty) ...[
            const SizedBox(height: 14),
            Text(
              post.excerpt!,
              style: theme.textTheme.titleSmall?.copyWith(
                color: theme.colorScheme.onSurfaceVariant,
                height: 1.5,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
          if (_detail != null && _detail!.keyTakeaways.isNotEmpty) ...[
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: theme.colorScheme.primary.withValues(alpha: 0.08),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: theme.colorScheme.primary.withValues(alpha: 0.28)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Icon(Icons.auto_awesome_rounded, size: 18, color: theme.colorScheme.primary),
                      const SizedBox(width: 6),
                      Text(
                        'Key Takeaways',
                        style: theme.textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w800,
                          color: theme.colorScheme.primary,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  for (final item in _detail!.keyTakeaways)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 6),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('• ', style: TextStyle(color: theme.colorScheme.primary, fontWeight: FontWeight.w700)),
                          Expanded(child: Text(item, style: theme.textTheme.bodyMedium?.copyWith(height: 1.45))),
                        ],
                      ),
                    ),
                ],
              ),
            ),
          ],
          const SizedBox(height: 18),
          if (_loading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 28),
              child: Center(child: CircularProgressIndicator()),
            )
          else if (_error != null)
            Column(
              children: [
                Text(_error!, style: TextStyle(color: theme.colorScheme.error)),
                const SizedBox(height: 8),
                OutlinedButton(onPressed: _loadDetail, child: const Text('Retry loading full story')),
              ],
            )
          else if (_detail != null)
            HtmlArticleView(rawContent: _detail!.body),
          if ((_detail?.originalUrl ?? widget.initialPost.originalUrl) != null) ...[
            const SizedBox(height: 14),
            OutlinedButton.icon(
              onPressed: _openOriginal,
              icon: const Icon(Icons.open_in_new_rounded, size: 18),
              label: const Text('Read Primary Source'),
            ),
          ],
          const SizedBox(height: 24),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
          decoration: BoxDecoration(
            color: theme.colorScheme.surface,
            border: Border(top: BorderSide(color: theme.dividerColor.withValues(alpha: 0.4))),
          ),
          child: Row(
            children: [
              FilledButton.tonalIcon(
                onPressed: _handleLike,
                icon: Icon(_liked ? Icons.favorite_rounded : Icons.favorite_border_rounded, size: 18),
                label: Text('$_likeCount'),
              ),
              const SizedBox(width: 10),
              AnimatedBuilder(
                animation: widget.appState,
                builder: (_, _) {
                  final saved = widget.appState.isBookmarked(post.id);
                  return OutlinedButton.icon(
                    onPressed: () => widget.appState.toggleBookmark(post),
                    icon: Icon(saved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded, size: 18),
                    label: Text(saved ? 'Saved' : 'Save'),
                  );
                },
              ),
              const Spacer(),
              FilledButton.icon(
                onPressed: _handleShare,
                icon: const Icon(Icons.share_rounded, size: 18),
                label: const Text('Share'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
