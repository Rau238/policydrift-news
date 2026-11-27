import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:material_ui/material_ui.dart';

/// Shared application constants matching `@newsfree365/shared`.
class AppConfig {
  static const String appName = 'NewsFree365';
  static const String tagline = 'Real-Time News, Global Policy & Market Briefs';
  static const String publicWebUrl = 'https://www.newsfree365.live';
  static const String adminPortalUrl = 'https://admin.newsfree365.live';
  static const String appPortalUrl = 'https://app.newsfree365.live';
  static const String androidApkDownloadUrl = 'https://app.newsfree365.live/downloads/newsfree365.apk';
  static const String androidApkArm32DownloadUrl = 'https://app.newsfree365.live/downloads/newsfree365-arm32.apk';

  static const String defaultApiBaseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'https://api.newsfree365.live',
  );

  static String resolveInitialBaseUrl() {
    if (kIsWeb) {
      final host = Uri.base.host.toLowerCase();
      if (host == 'app.newsfree365.live' ||
          host == 'www.newsfree365.live' ||
          host == 'newsfree365.live' ||
          host == '192.168.1.12') {
        return Uri.base.origin;
      }
    }
    return defaultApiBaseUrl;
  }

  static const List<MapEntry<String, String>> presetServers = [
    MapEntry('Production API (HTTPS)', 'https://api.newsfree365.live'),
    MapEntry('App Portal (HTTPS)', 'https://app.newsfree365.live'),
    MapEntry('Public Web (HTTPS)', 'https://www.newsfree365.live'),
    MapEntry('Local LAN Caddy', 'http://192.168.1.12'),
    MapEntry('Local API Direct', 'http://127.0.0.1:4050'),
    MapEntry('Android Emulator API', 'http://10.0.2.2:4050'),
  ];

  static const List<String> categories = [
    'All',
    'Breaking',
    'World News',
    'India',
    'Sports',
    'Business',
    'Banking & Economics',
    'Politics',
    'Stocks & Markets',
    'Technology',
    'Crypto',
    'Entertainment',
    'Science',
    'Health',
    'Auto',
    'Startups',
  ];

  static const List<MapEntry<String, String>> feedTabs = [
    MapEntry('latest', 'Latest'),
    MapEntry('trending', 'Trending'),
    MapEntry('top', 'Top'),
    MapEntry('popular', 'Popular'),
    MapEntry('editorial', 'Editorial'),
  ];

  static const List<MapEntry<String, String>> calendarTypes = [
    MapEntry('all', 'All'),
    MapEntry('economy', 'Economy'),
    MapEntry('holiday', 'Holidays'),
    MapEntry('result', 'Results'),
    MapEntry('ipo', 'IPO'),
    MapEntry('dividend', 'Dividends'),
    MapEntry('commodity', 'Commodities'),
  ];

  static Color categoryColor(String category) {
    switch (category) {
      case 'Breaking':
        return const Color(0xFFE11D48);
      case 'World News':
        return const Color(0xFF0284C7);
      case 'India':
        return const Color(0xFFD97706);
      case 'Sports':
        return const Color(0xFF16A34A);
      case 'Business':
        return const Color(0xFF7C3AED);
      case 'Banking & Economics':
        return const Color(0xFF0891B2);
      case 'Politics':
        return const Color(0xFFDC2626);
      case 'Stocks & Markets':
        return const Color(0xFF0D9488);
      case 'Technology':
        return const Color(0xFF2563EB);
      case 'Crypto':
        return const Color(0xFFCA8A04);
      case 'Science':
        return const Color(0xFF4F46E5);
      case 'Health':
        return const Color(0xFF059669);
      default:
        return const Color(0xFF0F766E);
    }
  }
}
