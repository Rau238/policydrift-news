import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';
import '../config/app_config.dart';
import 'brand_logo.dart';

class AppFooter extends StatelessWidget {
  const AppFooter({super.key});

  Future<void> _openUrl(String rawUrl) async {
    final uri = Uri.parse(rawUrl);
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Container(
      margin: const EdgeInsets.only(top: 16, bottom: 8),
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(18),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: isDark
              ? const [Color(0xFF0A1628), Color(0xFF050B14)]
              : const [Color(0xFF0A1628), Color(0xFF0F2933)],
        ),
        border: Border.all(
          color: const Color(0xFF14B8A6).withValues(alpha: 0.25),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const NewsFree365Logo(size: 34),
              const SizedBox(width: 10),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'NewsFree365',
                      style: TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w800,
                        fontSize: 16,
                        letterSpacing: -0.3,
                      ),
                    ),
                    Text(
                      'Verified Journalism • 16 Live Desks',
                      style: TextStyle(
                        color: Color(0xFF94A3B8),
                        fontSize: 11.5,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981).withValues(alpha: 0.16),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: const Color(0xFF34D399).withValues(alpha: 0.35),
                  ),
                ),
                child: const Text(
                  'v1.0 LIVE',
                  style: TextStyle(
                    color: Color(0xFF6EE7B7),
                    fontSize: 10,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          const Text(
            'Plain-language briefs on global law, governance, macroeconomics, markets, and live cricket & football with transparent primary attribution.',
            style: TextStyle(
              color: Color(0xFFCBD5E1),
              fontSize: 12,
              height: 1.45,
            ),
          ),
          const SizedBox(height: 14),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              _FooterLinkPill(
                icon: Icons.public_rounded,
                label: 'Web Portal',
                onTap: () => _openUrl(AppConfig.publicWebUrl),
              ),
              _FooterLinkPill(
                icon: Icons.android_rounded,
                label: 'Android APK',
                onTap: () => _openUrl(AppConfig.androidApkDownloadUrl),
              ),
              _FooterLinkPill(
                icon: Icons.api_rounded,
                label: 'API Portal',
                onTap: () => _openUrl('${AppConfig.defaultApiBaseUrl}/api/docs'),
              ),
              _FooterLinkPill(
                icon: Icons.admin_panel_settings_outlined,
                label: 'Newsroom Admin',
                onTap: () => _openUrl(AppConfig.adminPortalUrl),
              ),
            ],
          ),
          const SizedBox(height: 14),
          Divider(color: Colors.white.withValues(alpha: 0.1), height: 1),
          const SizedBox(height: 10),
          Row(
            children: [
              const Expanded(
                child: Text(
                  '© 2026 NewsFree365 • All Rights Reserved',
                  style: TextStyle(color: Color(0xFF64748B), fontSize: 11),
                ),
              ),
              InkWell(
                onTap: () => _openUrl('${AppConfig.publicWebUrl}/privacy'),
                child: const Text(
                  'Privacy & Terms',
                  style: TextStyle(
                    color: Color(0xFF5EEAD4),
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _FooterLinkPill extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;

  const _FooterLinkPill({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(999),
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.06),
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: Colors.white.withValues(alpha: 0.12)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 13.5, color: const Color(0xFF5EEAD4)),
            const SizedBox(width: 5),
            Text(
              label,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
