import 'dart:convert';

int _asInt(dynamic v, [int fallback = 0]) {
  if (v is int) return v;
  if (v is num) return v.toInt();
  if (v is String) return int.tryParse(v) ?? fallback;
  return fallback;
}

double? _asDouble(dynamic v) {
  if (v is double) return v;
  if (v is num) return v.toDouble();
  if (v is String) return double.tryParse(v);
  return null;
}

String _asString(dynamic v, [String fallback = '']) {
  if (v == null) return fallback;
  return v.toString();
}

String? _asNullableString(dynamic v) {
  if (v == null) return null;
  final s = v.toString().trim();
  return s.isEmpty ? null : s;
}

class PostItem {
  final int id;
  final String slug;
  final String title;
  final String? excerpt;
  final String? imageUrl;
  final String category;
  final int viewCount;
  final String publishedAt;
  final bool isBreaking;
  final bool isFeatured;
  final int readingTimeMinutes;
  final int likeCount;
  final int shareCount;
  final String? sourceFeed;
  final String? originalUrl;

  const PostItem({
    required this.id,
    required this.slug,
    required this.title,
    this.excerpt,
    this.imageUrl,
    required this.category,
    required this.viewCount,
    required this.publishedAt,
    this.isBreaking = false,
    this.isFeatured = false,
    this.readingTimeMinutes = 2,
    this.likeCount = 0,
    this.shareCount = 0,
    this.sourceFeed,
    this.originalUrl,
  });

  factory PostItem.fromJson(Map<String, dynamic> json) {
    return PostItem(
      id: _asInt(json['id']),
      slug: _asString(json['slug']),
      title: _asString(json['title']),
      excerpt: _asNullableString(json['excerpt']),
      imageUrl: _asNullableString(json['image_url']),
      category: _asString(json['category'], 'General'),
      viewCount: _asInt(json['view_count']),
      publishedAt: _asString(json['published_at'], _asString(json['created_at'])),
      isBreaking: _asInt(json['is_breaking']) == 1,
      isFeatured: _asInt(json['is_featured']) == 1,
      readingTimeMinutes: _asInt(json['reading_time_minutes'], 2).clamp(1, 60),
      likeCount: _asInt(json['like_count']),
      shareCount: _asInt(json['share_count']),
      sourceFeed: _asNullableString(json['source_feed']),
      originalUrl: _asNullableString(json['original_url']),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'slug': slug,
        'title': title,
        'excerpt': excerpt,
        'image_url': imageUrl,
        'category': category,
        'view_count': viewCount,
        'published_at': publishedAt,
        'is_breaking': isBreaking ? 1 : 0,
        'is_featured': isFeatured ? 1 : 0,
        'reading_time_minutes': readingTimeMinutes,
        'like_count': likeCount,
        'share_count': shareCount,
        'source_feed': sourceFeed,
        'original_url': originalUrl,
      };
}

class PostDetail extends PostItem {
  final String body;
  final List<String> keyTakeaways;
  final String? author;

  const PostDetail({
    required super.id,
    required super.slug,
    required super.title,
    super.excerpt,
    super.imageUrl,
    required super.category,
    required super.viewCount,
    required super.publishedAt,
    super.isBreaking,
    super.isFeatured,
    super.readingTimeMinutes,
    super.likeCount,
    super.shareCount,
    super.sourceFeed,
    super.originalUrl,
    required this.body,
    this.keyTakeaways = const [],
    this.author,
  });

  factory PostDetail.fromJson(Map<String, dynamic> json) {
    final rawTakeaways = json['key_takeaways'];
    final takeaways = <String>[];
    if (rawTakeaways is List) {
      for (final item in rawTakeaways) {
        final s = _asNullableString(item);
        if (s != null) takeaways.add(s);
      }
    } else if (rawTakeaways is String && rawTakeaways.trim().isNotEmpty) {
      final trimmed = rawTakeaways.trim();
      if (trimmed.startsWith('[')) {
        try {
          final parsed = jsonDecode(trimmed);
          if (parsed is List) {
            for (final item in parsed) {
              final s = _asNullableString(item);
              if (s != null) takeaways.add(s);
            }
          }
        } catch (_) {}
      }
      if (takeaways.isEmpty) {
        for (final line in trimmed.split('\n')) {
          final cleaned = line.replaceFirst(RegExp(r'^[-*•]\s*'), '').trim();
          if (cleaned.isNotEmpty) takeaways.add(cleaned);
        }
      }
    }

    return PostDetail(
      id: _asInt(json['id']),
      slug: _asString(json['slug']),
      title: _asString(json['title']),
      excerpt: _asNullableString(json['excerpt']),
      imageUrl: _asNullableString(json['image_url']),
      category: _asString(json['category'], 'General'),
      viewCount: _asInt(json['view_count']),
      publishedAt: _asString(json['published_at'], _asString(json['created_at'])),
      isBreaking: _asInt(json['is_breaking']) == 1,
      isFeatured: _asInt(json['is_featured']) == 1,
      readingTimeMinutes: _asInt(json['reading_time_minutes'], 2).clamp(1, 60),
      likeCount: _asInt(json['like_count']),
      shareCount: _asInt(json['share_count']),
      sourceFeed: _asNullableString(json['source_feed']),
      originalUrl: _asNullableString(json['original_url']),
      body: _asString(json['body']),
      keyTakeaways: takeaways,
      author: _asNullableString(json['author']),
    );
  }
}

class MarketQuote {
  final bool ok;
  final String id;
  final String label;
  final String group;
  final String country;
  final String symbol;
  final String? currency;
  final double? price;
  final double? change;
  final double? changePercent;

  const MarketQuote({
    required this.ok,
    required this.id,
    required this.label,
    required this.group,
    required this.country,
    required this.symbol,
    this.currency,
    this.price,
    this.change,
    this.changePercent,
  });

  factory MarketQuote.fromJson(Map<String, dynamic> json) {
    return MarketQuote(
      ok: json['ok'] != false,
      id: _asString(json['id']),
      label: _asString(json['label'], _asString(json['shortName'])),
      group: _asString(json['group'], 'Markets'),
      country: _asString(json['country'], 'GLOBAL'),
      symbol: _asString(json['symbol']),
      currency: _asNullableString(json['currency']),
      price: _asDouble(json['price']),
      change: _asDouble(json['change']),
      changePercent: _asDouble(json['changePercent']),
    );
  }
}

class CalendarEvent {
  final String id;
  final String type;
  final String title;
  final String date;
  final String time;
  final String country;
  final String countryName;
  final String flag;
  final String authority;
  final String impact;
  final String? forecast;
  final String? previous;
  final String? actual;
  final String countdown;
  final String status;

  const CalendarEvent({
    required this.id,
    required this.type,
    required this.title,
    required this.date,
    required this.time,
    required this.country,
    required this.countryName,
    required this.flag,
    required this.authority,
    required this.impact,
    this.forecast,
    this.previous,
    this.actual,
    required this.countdown,
    required this.status,
  });

  factory CalendarEvent.fromJson(Map<String, dynamic> json) {
    return CalendarEvent(
      id: _asString(json['id']),
      type: _asString(json['type'], 'economy'),
      title: _asString(json['title']),
      date: _asString(json['date']),
      time: _asString(json['time'], 'All Day'),
      country: _asString(json['country'], 'GLOBAL'),
      countryName: _asString(json['countryName'], 'Global'),
      flag: _asString(json['flag']),
      authority: _asString(json['authority']),
      impact: _asString(json['impact'], 'medium'),
      forecast: _asNullableString(json['forecast']),
      previous: _asNullableString(json['previous']),
      actual: _asNullableString(json['actual']),
      countdown: _asString(json['countdown']),
      status: _asString(json['status'], 'upcoming'),
    );
  }
}

class PollOption {
  final String id;
  final String text;
  final int votes;

  const PollOption({required this.id, required this.text, required this.votes});

  factory PollOption.fromJson(Map<String, dynamic> json) {
    return PollOption(
      id: _asString(json['id']),
      text: _asString(json['text']),
      votes: _asInt(json['votes']),
    );
  }
}

class ActivePoll {
  final int id;
  final String question;
  final String category;
  final List<PollOption> options;
  final int totalVotes;

  const ActivePoll({
    required this.id,
    required this.question,
    required this.category,
    required this.options,
    required this.totalVotes,
  });

  factory ActivePoll.fromJson(Map<String, dynamic> json) {
    final rawOpts = json['options'];
    final opts = rawOpts is List
        ? rawOpts.whereType<Map<String, dynamic>>().map(PollOption.fromJson).toList()
        : <PollOption>[];
    return ActivePoll(
      id: _asInt(json['id']),
      question: _asString(json['question']),
      category: _asString(json['category'], 'General'),
      options: opts,
      totalVotes: _asInt(json['total_votes']),
    );
  }
}

class QuizQuestion {
  final int id;
  final String editionDate;
  final String category;
  final String question;
  final List<String> options;
  final int correctIndex;
  final String explanation;
  final List<int> audienceVotes;
  final String keyTerm;

  const QuizQuestion({
    required this.id,
    required this.editionDate,
    required this.category,
    required this.question,
    required this.options,
    required this.correctIndex,
    required this.explanation,
    required this.audienceVotes,
    required this.keyTerm,
  });

  factory QuizQuestion.fromJson(Map<String, dynamic> json) {
    final rawOpts = json['options'];
    final opts = rawOpts is List ? rawOpts.map((e) => e.toString()).toList() : <String>[];
    final rawVotes = json['audienceVotes'];
    final votes = rawVotes is List ? rawVotes.map((e) => _asInt(e)).toList() : <int>[];
    return QuizQuestion(
      id: _asInt(json['id']),
      editionDate: _asString(json['editionDate']),
      category: _asString(json['category'], 'World Policy'),
      question: _asString(json['question']),
      options: opts,
      correctIndex: _asInt(json['correctIndex']),
      explanation: _asString(json['explanation']),
      audienceVotes: votes,
      keyTerm: _asString(json['keyTerm']),
    );
  }
}

class CricketMatchSummary {
  final String matchId;
  final String title;
  final String? series;
  final String? matchFormat;
  final String state;
  final String status;
  final String? venue;
  final String? team1Name;
  final String? team1Score;
  final String? team2Name;
  final String? team2Score;

  const CricketMatchSummary({
    required this.matchId,
    required this.title,
    this.series,
    this.matchFormat,
    required this.state,
    required this.status,
    this.venue,
    this.team1Name,
    this.team1Score,
    this.team2Name,
    this.team2Score,
  });

  factory CricketMatchSummary.fromJson(Map<String, dynamic> json) {
    return CricketMatchSummary(
      matchId: _asString(json['match_id']),
      title: _asString(json['title']),
      series: _asNullableString(json['series']),
      matchFormat: _asNullableString(json['match_format'] ?? json['match_type']),
      state: _asString(json['state'], 'UNKNOWN'),
      status: _asString(json['status']),
      venue: _asNullableString(json['venue']),
      team1Name: _asNullableString(json['team1_name']),
      team1Score: _asNullableString(json['team1_score']),
      team2Name: _asNullableString(json['team2_name']),
      team2Score: _asNullableString(json['team2_score']),
    );
  }
}

class CricketOverview {
  final List<CricketMatchSummary> live;
  final List<CricketMatchSummary> recent;
  final List<CricketMatchSummary> upcoming;

  const CricketOverview({
    required this.live,
    required this.recent,
    required this.upcoming,
  });

  factory CricketOverview.fromJson(Map<String, dynamic> json) {
    List<CricketMatchSummary> parseList(dynamic raw) {
      if (raw is! List) return [];
      return raw.whereType<Map<String, dynamic>>().map(CricketMatchSummary.fromJson).toList();
    }

    return CricketOverview(
      live: parseList(json['live_matches']),
      recent: parseList(json['recent_matches']),
      upcoming: parseList(json['upcoming_matches']),
    );
  }
}

class FootballMatchSummary {
  final String matchId;
  final String title;
  final String league;
  final String state;
  final String statusText;
  final String? minute;
  final String homeTeam;
  final String awayTeam;
  final int? homeScore;
  final int? awayScore;

  const FootballMatchSummary({
    required this.matchId,
    required this.title,
    required this.league,
    required this.state,
    required this.statusText,
    this.minute,
    required this.homeTeam,
    required this.awayTeam,
    this.homeScore,
    this.awayScore,
  });

  factory FootballMatchSummary.fromJson(Map<String, dynamic> json) {
    return FootballMatchSummary(
      matchId: _asString(json['match_id']),
      title: _asString(json['title']),
      league: _asString(json['league'], 'Football'),
      state: _asString(json['state'], 'UNKNOWN'),
      statusText: _asString(json['status_text']),
      minute: _asNullableString(json['minute']),
      homeTeam: _asString(json['home_team']),
      awayTeam: _asString(json['away_team']),
      homeScore: json['home_score'] != null ? _asInt(json['home_score']) : null,
      awayScore: json['away_score'] != null ? _asInt(json['away_score']) : null,
    );
  }
}

class FootballOverview {
  final List<FootballMatchSummary> live;
  final List<FootballMatchSummary> recent;
  final List<FootballMatchSummary> upcoming;

  const FootballOverview({
    required this.live,
    required this.recent,
    required this.upcoming,
  });

  factory FootballOverview.fromJson(Map<String, dynamic> json) {
    List<FootballMatchSummary> parseList(dynamic raw) {
      if (raw is! List) return [];
      return raw.whereType<Map<String, dynamic>>().map(FootballMatchSummary.fromJson).toList();
    }

    return FootballOverview(
      live: parseList(json['live_matches']),
      recent: parseList(json['recent_matches']),
      upcoming: parseList(json['upcoming_matches']),
    );
  }
}
