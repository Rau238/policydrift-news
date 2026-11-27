import 'package:material_ui/material_ui.dart';
import '../services/app_state.dart';
import '../widgets/news_card.dart';
import 'article_screen.dart';

class BookmarksScreen extends StatelessWidget {
  final AppState appState;

  const BookmarksScreen({super.key, required this.appState});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Saved Stories', style: TextStyle(fontWeight: FontWeight.w800))),
      body: AnimatedBuilder(
        animation: appState,
        builder: (context, _) {
          final items = appState.bookmarks;
          if (items.isEmpty) {
            return const Center(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Text('No bookmarked articles yet. Tap the bookmark icon on any story to save it.'),
              ),
            );
          }
          return ListView.separated(
            padding: const EdgeInsets.all(14),
            itemCount: items.length,
            separatorBuilder: (_, _) => const SizedBox(height: 10),
            itemBuilder: (_, idx) {
              final post = items[idx];
              return CompactNewsCard(
                post: post,
                baseUrl: appState.apiBaseUrl,
                bookmarked: true,
                onTap: () => Navigator.of(context).push(
                  MaterialPageRoute(
                    builder: (_) => ArticleScreen(appState: appState, initialPost: post),
                  ),
                ),
                onToggleBookmark: () => appState.toggleBookmark(post),
              );
            },
          );
        },
      ),
    );
  }
}
