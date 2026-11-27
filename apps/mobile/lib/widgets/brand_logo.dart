import 'dart:math' as math;
import 'package:material_ui/material_ui.dart';

/// Vector NewsFree365 emblem matching the web & mobile SVG brand mark.
class NewsFree365Logo extends StatelessWidget {
  final double size;
  final bool showBorder;

  const NewsFree365Logo({
    super.key,
    this.size = 36,
    this.showBorder = true,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF0F766E).withValues(alpha: 0.35),
            blurRadius: size * 0.32,
            offset: const Offset(0, 3),
          ),
        ],
        border: showBorder
            ? Border.all(
                color: Colors.white.withValues(alpha: 0.24),
                width: math.max(1.0, size * 0.03),
              )
            : null,
      ),
      child: ClipOval(
        child: CustomPaint(
          size: Size.square(size),
          painter: _BrandMarkPainter(),
        ),
      ),
    );
  }
}

class _BrandMarkPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final center = Offset(w / 2, h / 2);
    final radius = w / 2;

    final bgPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Color(0xFF0F9F8F), Color(0xFF0F766E), Color(0xFF031F1D)],
        stops: [0.0, 0.45, 1.0],
      ).createShader(Rect.fromLTWH(0, 0, w, h));

    canvas.drawCircle(center, radius, bgPaint);

    final ringPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = w * (8 / 512)
      ..color = const Color(0xFFCCFBF1).withValues(alpha: 0.22);
    canvas.drawCircle(center, radius * (228 / 256), ringPaint);

    // Draw slanted crisp '#' glyph
    canvas.save();
    canvas.translate(w / 2, h / 2);
    canvas.rotate(-8 * math.pi / 180);
    canvas.translate(-w / 2, -h / 2);

    final barPaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.fill;

    double sx(double v) => v * w / 512;
    double sy(double v) => v * h / 512;
    final r = Radius.circular(sx(14));

    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(sx(168), sy(112), sx(48), sy(288)), r), barPaint);
    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(sx(296), sy(112), sx(48), sy(288)), r), barPaint);
    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(sx(120), sy(176), sx(272), sy(48)), r), barPaint);
    canvas.drawRRect(RRect.fromRectAndRadius(Rect.fromLTWH(sx(120), sy(288), sx(272), sy(48)), r), barPaint);

    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Modern AppBar title lockup with vector brand mark, app name & live desk badge.
class NewsFree365HeaderBrand extends StatelessWidget {
  final String? sectionLabel;

  const NewsFree365HeaderBrand({super.key, this.sectionLabel});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        const NewsFree365Logo(size: 32),
        const SizedBox(width: 10),
        Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Text(
                  'NewsFree365',
                  style: TextStyle(
                    fontWeight: FontWeight.w800,
                    fontSize: 17,
                    letterSpacing: -0.4,
                    color: Colors.white,
                  ),
                ),
                const SizedBox(width: 6),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(
                    color: const Color(0xFF14B8A6).withValues(alpha: 0.2),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(
                      color: const Color(0xFF2DD4BF).withValues(alpha: 0.45),
                      width: 0.8,
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Container(
                        width: 5,
                        height: 5,
                        decoration: const BoxDecoration(
                          color: Color(0xFF34D399),
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 4),
                      Text(
                        sectionLabel?.toUpperCase() ?? 'LIVE',
                        style: const TextStyle(
                          fontSize: 9,
                          fontWeight: FontWeight.w800,
                          letterSpacing: 0.6,
                          color: Color(0xFF99F6E4),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const Text(
              'Policy • Markets • World • Sports',
              style: TextStyle(
                fontSize: 10.5,
                fontWeight: FontWeight.w500,
                color: Color(0xFF94A3B8),
                letterSpacing: 0.1,
              ),
            ),
          ],
        ),
      ],
    );
  }
}
