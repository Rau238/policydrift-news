import 'package:material_ui/material_ui.dart';
import 'config/app_config.dart';
import 'screens/hub_screen.dart';
import 'screens/markets_calendar_screen.dart';
import 'screens/news_screen.dart';
import 'screens/splash_screen.dart';
import 'screens/sports_screen.dart';
import 'services/app_state.dart';
import 'theme/app_theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final appState = AppState();
  await appState.init();
  runApp(NewsFree365App(appState: appState));
}

class NewsFree365App extends StatelessWidget {
  final AppState appState;
  final bool showSplash;

  const NewsFree365App({
    super.key,
    required this.appState,
    this.showSplash = true,
  });

  @override
  Widget build(BuildContext context) {
    return AnimatedBuilder(
      animation: appState,
      builder: (context, _) {
        return MaterialApp(
          title: AppConfig.appName,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.light(),
          darkTheme: AppTheme.dark(),
          themeMode: appState.themeMode,
          home: showSplash
              ? SplashScreen(appState: appState)
              : MainShell(appState: appState),
        );
      },
    );
  }
}

class MainShell extends StatefulWidget {
  final AppState appState;

  const MainShell({super.key, required this.appState});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _currentIndex = 0;

  late final List<Widget> _pages = [
    NewsScreen(appState: widget.appState),
    SportsScreen(appState: widget.appState),
    MarketsCalendarScreen(appState: widget.appState),
    HubScreen(appState: widget.appState),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: IndexedStack(index: _currentIndex, children: _pages),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _currentIndex,
        onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.newspaper_outlined),
            selectedIcon: Icon(Icons.newspaper_rounded),
            label: 'News',
          ),
          NavigationDestination(
            icon: Icon(Icons.scoreboard_outlined),
            selectedIcon: Icon(Icons.scoreboard_rounded),
            label: 'Sports',
          ),
          NavigationDestination(
            icon: Icon(Icons.candlestick_chart_outlined),
            selectedIcon: Icon(Icons.candlestick_chart_rounded),
            label: 'Markets',
          ),
          NavigationDestination(
            icon: Icon(Icons.apps_outlined),
            selectedIcon: Icon(Icons.apps_rounded),
            label: 'Hub',
          ),
        ],
      ),
    );
  }
}
