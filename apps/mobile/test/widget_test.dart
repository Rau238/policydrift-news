import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:newsfree365_mobile/main.dart';
import 'package:newsfree365_mobile/models/news_models.dart';
import 'package:newsfree365_mobile/services/app_state.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  test('Model JSON deserialization handles real API payloads', () {
    final post = PostDetail.fromJson({
      'id': 304956,
      'slug': 'policy-rate-brief',
      'title': 'Central Bank Holds Policy Rate Steady',
      'excerpt': 'Summary deck',
      'category': 'Banking & Economics',
      'view_count': 42,
      'published_at': '2026-11-27T04:00:00.000Z',
      'body': '<p>Full story text.</p>',
      'key_takeaways': 'Point one\nPoint two',
      'original_url': 'https://example.com/story',
    });
    expect(post.id, 304956);
    expect(post.keyTakeaways, ['Point one', 'Point two']);

    final quote = MarketQuote.fromJson({
      'ok': true,
      'id': 'nifty_50',
      'label': 'NIFTY 50',
      'group': 'India',
      'country': 'IN',
      'symbol': '^NSEI',
      'price': 25350.2,
      'changePercent': 0.57,
    });
    expect(quote.label, 'NIFTY 50');
    expect(quote.changePercent, 0.57);

    final poll = ActivePoll.fromJson({
      'id': 1,
      'question': 'Rate cuts?',
      'category': 'Economy',
      'total_votes': 100,
      'options': [
        {'id': 'opt_1', 'text': 'Yes', 'votes': 60},
      ],
    });
    expect(poll.options.single.id, 'opt_1');
  });

  testWidgets('NewsFree365App shows animated splash then 4-tab shell', (tester) async {
    SharedPreferences.setMockInitialValues({});
    final state = AppState();
    await state.init();

    await tester.pumpWidget(NewsFree365App(appState: state));
    expect(find.text('NewsFree365'), findsOneWidget);
    expect(find.text('POLICY • MARKETS • SPORTS • WORLD'), findsOneWidget);

    await tester.pump(const Duration(milliseconds: 1200));
    await tester.pump(const Duration(milliseconds: 400));

    final navBar = find.byType(NavigationBar);
    expect(navBar, findsOneWidget);
    expect(find.descendant(of: navBar, matching: find.text('News')), findsOneWidget);
    expect(find.descendant(of: navBar, matching: find.text('Sports')), findsOneWidget);
    expect(find.descendant(of: navBar, matching: find.text('Markets')), findsOneWidget);
    expect(find.descendant(of: navBar, matching: find.text('Hub')), findsOneWidget);
  });
}
