import 'dart:convert';
import 'package:material_ui/material_ui.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../config/app_config.dart';
import '../models/news_models.dart';
import 'api_client.dart';

class AppState extends ChangeNotifier {
  static const _bookmarksKey = 'nf365_bookmarks_v1';
  static const _baseUrlKey = 'nf365_api_base_url_v1';
  static const _themeModeKey = 'nf365_theme_mode_v1';

  late final ApiClient api = ApiClient(baseUrl: _apiBaseUrl);
  String _apiBaseUrl = AppConfig.resolveInitialBaseUrl();
  ThemeMode _themeMode = ThemeMode.system;
  List<PostItem> _bookmarks = [];
  bool _loaded = false;

  String get apiBaseUrl => _apiBaseUrl;
  ThemeMode get themeMode => _themeMode;
  List<PostItem> get bookmarks => List.unmodifiable(_bookmarks);
  bool get isLoaded => _loaded;

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    final savedUrl = prefs.getString(_baseUrlKey);
    if (savedUrl != null && savedUrl.trim().isNotEmpty) {
      _apiBaseUrl = savedUrl.trim();
      api.baseUrl = _apiBaseUrl;
    }

    final savedTheme = prefs.getString(_themeModeKey);
    _themeMode = switch (savedTheme) {
      'light' => ThemeMode.light,
      'dark' => ThemeMode.dark,
      _ => ThemeMode.system,
    };

    final rawBookmarks = prefs.getString(_bookmarksKey);
    if (rawBookmarks != null && rawBookmarks.isNotEmpty) {
      try {
        final decoded = jsonDecode(rawBookmarks);
        if (decoded is List) {
          _bookmarks = decoded
              .whereType<Map<String, dynamic>>()
              .map(PostItem.fromJson)
              .toList();
        }
      } catch (_) {}
    }

    _loaded = true;
    notifyListeners();
  }

  bool isBookmarked(int postId) => _bookmarks.any((b) => b.id == postId);

  Future<void> toggleBookmark(PostItem post) async {
    final exists = isBookmarked(post.id);
    if (exists) {
      _bookmarks.removeWhere((b) => b.id == post.id);
    } else {
      _bookmarks.insert(0, post);
      api.recordEngagement(post.id, 'bookmark').catchError((_) {});
    }
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      _bookmarksKey,
      jsonEncode(_bookmarks.map((b) => b.toJson()).toList()),
    );
  }

  Future<void> setApiBaseUrl(String url) async {
    final clean = url.trim().replaceAll(RegExp(r'/+$'), '');
    if (clean.isEmpty) return;
    _apiBaseUrl = clean;
    api.baseUrl = clean;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_baseUrlKey, clean);
  }

  Future<void> setThemeMode(ThemeMode mode) async {
    _themeMode = mode;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    final str = switch (mode) {
      ThemeMode.light => 'light',
      ThemeMode.dark => 'dark',
      ThemeMode.system => 'system',
    };
    await prefs.setString(_themeModeKey, str);
  }
}
