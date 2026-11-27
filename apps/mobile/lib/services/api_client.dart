import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/news_models.dart';

class ApiClient {
  String baseUrl;
  final http.Client _client;

  ApiClient({required this.baseUrl, http.Client? client})
      : _client = client ?? http.Client();

  Uri _uri(String path, [Map<String, String>? query]) {
    final cleanBase = baseUrl.replaceAll(RegExp(r'/+$'), '');
    final uri = Uri.parse('$cleanBase$path');
    if (query == null || query.isEmpty) return uri;
    return uri.replace(queryParameters: query);
  }

  Future<dynamic> _getJson(String path, [Map<String, String>? query]) async {
    final res = await _client
        .get(_uri(path, query), headers: const {'Accept': 'application/json'})
        .timeout(const Duration(seconds: 15));
    if (res.statusCode < 200 || res.statusCode >= 300) {
      throw Exception('HTTP ${res.statusCode} on $path');
    }
    return jsonDecode(res.body);
  }

  Future<dynamic> _postJson(String path, Map<String, dynamic> body) async {
    final res = await _client
        .post(
          _uri(path),
          headers: const {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: jsonEncode(body),
        )
        .timeout(const Duration(seconds: 15));
    final decoded = jsonDecode(res.body);
    if (res.statusCode < 200 || res.statusCode >= 300) {
      final msg = decoded is Map ? (decoded['error']?.toString() ?? 'Request failed') : 'Request failed';
      throw Exception(msg);
    }
    return decoded;
  }

  Future<bool> checkHealth() async {
    final data = await _getJson('/health');
    return data is Map && data['ok'] == true;
  }

  Future<List<PostItem>> fetchNewsFeed(
    String feedType, {
    String? category,
    int page = 1,
    int limit = 20,
  }) async {
    final activeCategory = category != null && category != 'All' ? category : null;

    if (feedType == 'latest' || activeCategory != null) {
      final query = <String, String>{
        'page': '$page',
        'limit': '$limit',
        'category': ?activeCategory,
      };
      final path = feedType == 'latest' && activeCategory == null ? '/api/news/latest' : '/api/posts';
      if (path == '/api/posts') query['skipCount'] = '1';
      final data = await _getJson(path, query);
      final rawList = data is Map ? data['posts'] : data;
      if (rawList is! List) return [];
      return rawList.whereType<Map<String, dynamic>>().map(PostItem.fromJson).toList();
    }

    final endpoint = switch (feedType) {
      'trending' => '/api/news/trending',
      'top' => '/api/news/top',
      'popular' => '/api/news/popular',
      'editorial' => '/api/news/editorial',
      _ => '/api/news/latest',
    };
    final data = await _getJson(endpoint, {'limit': '$limit'});
    final rawList = data is List ? data : (data is Map ? data['posts'] : []);
    if (rawList is! List) return [];
    return rawList.whereType<Map<String, dynamic>>().map(PostItem.fromJson).toList();
  }

  Future<List<PostItem>> searchPosts(String query, {int limit = 25}) async {
    final data = await _getJson('/api/posts', {
      'search': query.trim(),
      'limit': '$limit',
      'skipCount': '1',
    });
    final rawList = data is Map ? data['posts'] : [];
    if (rawList is! List) return [];
    return rawList.whereType<Map<String, dynamic>>().map(PostItem.fromJson).toList();
  }

  Future<PostDetail> fetchPostDetail(String slug) async {
    final data = await _getJson('/api/news/${Uri.encodeComponent(slug)}');
    if (data is Map<String, dynamic>) {
      return PostDetail.fromJson(data);
    }
    throw Exception('Invalid article response');
  }

  Future<void> recordEngagement(int postId, String eventType) async {
    await _postJson('/api/news/$postId/events', {'eventType': eventType});
  }

  Future<List<MarketQuote>> fetchMarketQuotes() async {
    final data = await _getJson('/api/market-quotes');
    final raw = data is Map ? data['quotes'] : [];
    if (raw is! List) return [];
    return raw
        .whereType<Map<String, dynamic>>()
        .map(MarketQuote.fromJson)
        .where((q) => q.ok && q.price != null)
        .toList();
  }

  Future<List<CalendarEvent>> fetchCalendar({String type = 'all', String impact = 'all'}) async {
    final data = await _getJson('/api/calendar', {
      if (type != 'all') 'type': type,
      if (impact != 'all') 'impact': impact,
    });
    final raw = data is Map ? data['events'] : [];
    if (raw is! List) return [];
    return raw.whereType<Map<String, dynamic>>().map(CalendarEvent.fromJson).toList();
  }

  Future<CricketOverview> fetchCricketOverview() async {
    final res = await _getJson('/api/cricket/overview');
    final payload = res is Map ? res['data'] : null;
    if (payload is Map<String, dynamic>) return CricketOverview.fromJson(payload);
    return const CricketOverview(live: [], recent: [], upcoming: []);
  }

  Future<Map<String, dynamic>?> fetchCricketMatchDetail(String matchId) async {
    final res = await _getJson('/api/cricket/match/${Uri.encodeComponent(matchId)}');
    if (res is Map && res['data'] is Map<String, dynamic>) {
      return res['data'] as Map<String, dynamic>;
    }
    return null;
  }

  Future<FootballOverview> fetchFootballOverview() async {
    final res = await _getJson('/api/football/overview');
    final payload = res is Map ? res['data'] : null;
    if (payload is Map<String, dynamic>) return FootballOverview.fromJson(payload);
    return const FootballOverview(live: [], recent: [], upcoming: []);
  }

  Future<Map<String, dynamic>?> fetchFootballMatchDetail(String matchId) async {
    final res = await _getJson('/api/football/match/${Uri.encodeComponent(matchId)}');
    if (res is Map && res['data'] is Map<String, dynamic>) {
      return res['data'] as Map<String, dynamic>;
    }
    return null;
  }

  Future<ActivePoll?> fetchActivePoll() async {
    try {
      final res = await _getJson('/api/polls/active');
      if (res is Map && res['poll'] is Map<String, dynamic>) {
        return ActivePoll.fromJson(res['poll'] as Map<String, dynamic>);
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  Future<ActivePoll?> votePoll(int pollId, String optionId) async {
    final res = await _postJson('/api/polls/$pollId/vote', {'optionId': optionId});
    if (res is Map && res['poll'] is Map<String, dynamic>) {
      return ActivePoll.fromJson(res['poll'] as Map<String, dynamic>);
    }
    return null;
  }

  Future<List<QuizQuestion>> fetchTodayQuiz() async {
    final res = await _getJson('/api/quiz/today');
    final raw = res is Map ? res['questions'] : [];
    if (raw is! List) return [];
    return raw.whereType<Map<String, dynamic>>().map(QuizQuestion.fromJson).toList();
  }

  Future<String> subscribeNewsletter(String email) async {
    final res = await _postJson('/api/newsletter/subscribe', {'email': email.trim()});
    return (res is Map ? res['message']?.toString() : null) ?? 'Subscribed!';
  }
}
