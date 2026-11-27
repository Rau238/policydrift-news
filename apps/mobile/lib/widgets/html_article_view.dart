import 'package:material_ui/material_ui.dart';
import 'package:html/dom.dart' as dom;
import 'package:html/parser.dart' as html_parser;

class HtmlArticleView extends StatelessWidget {
  final String rawContent;

  const HtmlArticleView({super.key, required this.rawContent});

  @override
  Widget build(BuildContext context) {
    final trimmed = rawContent.trim();
    if (trimmed.isEmpty) {
      return const SizedBox.shrink();
    }

    final hasHtmlTags = RegExp(r'<[a-zA-Z][^>]*>').hasMatch(trimmed);
    if (!hasHtmlTags) {
      return _buildPlainBlocks(context, trimmed);
    }

    final doc = html_parser.parse(trimmed);
    final body = doc.body;
    if (body == null || body.nodes.isEmpty) {
      return _buildPlainBlocks(context, trimmed);
    }

    final widgets = <Widget>[];
    for (final node in body.nodes) {
      _collectBlock(context, node, widgets);
    }

    if (widgets.isEmpty) {
      final text = body.text.trim();
      if (text.isEmpty) return const SizedBox.shrink();
      return _buildPlainBlocks(context, text);
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: widgets,
    );
  }

  Widget _buildPlainBlocks(BuildContext context, String raw) {
    final theme = Theme.of(context);
    final blocks = raw.split(RegExp(r'\n\s*\n')).map((b) => b.trim()).where((b) => b.isNotEmpty);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: blocks.map((block) {
        if (block.startsWith('## ') || block.startsWith('### ')) {
          final heading = block.replaceFirst(RegExp(r'^#{1,4}\s*'), '');
          return Padding(
            padding: const EdgeInsets.only(top: 14, bottom: 8),
            child: Text(
              heading,
              style: theme.textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w800),
            ),
          );
        }
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: SelectableText(
            block,
            style: theme.textTheme.bodyLarge?.copyWith(height: 1.62),
          ),
        );
      }).toList(),
    );
  }

  void _collectBlock(BuildContext context, dom.Node node, List<Widget> out) {
    final theme = Theme.of(context);

    if (node is dom.Text) {
      final text = node.text.trim();
      if (text.isNotEmpty) {
        out.add(
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: SelectableText(
              text,
              style: theme.textTheme.bodyLarge?.copyWith(height: 1.62),
            ),
          ),
        );
      }
      return;
    }

    if (node is! dom.Element) return;
    final tag = node.localName?.toLowerCase() ?? '';

    if (tag == 'script' || tag == 'style' || tag == 'noscript') return;

    if (tag == 'h1' || tag == 'h2' || tag == 'h3' || tag == 'h4') {
      final text = node.text.trim();
      if (text.isNotEmpty) {
        out.add(
          Padding(
            padding: const EdgeInsets.only(top: 14, bottom: 8),
            child: Text(
              text,
              style: (tag == 'h1' || tag == 'h2'
                      ? theme.textTheme.titleLarge
                      : theme.textTheme.titleMedium)
                  ?.copyWith(fontWeight: FontWeight.w800, height: 1.3),
            ),
          ),
        );
      }
      return;
    }

    if (tag == 'blockquote') {
      final text = node.text.trim();
      if (text.isNotEmpty) {
        out.add(
          Container(
            margin: const EdgeInsets.symmetric(vertical: 10),
            padding: const EdgeInsets.fromLTRB(14, 10, 12, 10),
            decoration: BoxDecoration(
              border: Border(left: BorderSide(color: theme.colorScheme.primary, width: 3.5)),
              color: theme.colorScheme.primary.withValues(alpha: 0.06),
              borderRadius: const BorderRadius.horizontal(right: Radius.circular(10)),
            ),
            child: SelectableText(
              text,
              style: theme.textTheme.bodyMedium?.copyWith(
                fontStyle: FontStyle.italic,
                height: 1.55,
              ),
            ),
          ),
        );
      }
      return;
    }

    if (tag == 'ul' || tag == 'ol') {
      final items = node.children.where((c) => c.localName?.toLowerCase() == 'li').toList();
      for (var i = 0; i < items.length; i++) {
        final text = items[i].text.trim();
        if (text.isEmpty) continue;
        final bullet = tag == 'ol' ? '${i + 1}.' : '•';
        out.add(
          Padding(
            padding: const EdgeInsets.only(left: 8, bottom: 8),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  '$bullet ',
                  style: theme.textTheme.bodyLarge?.copyWith(
                    fontWeight: FontWeight.w700,
                    color: theme.colorScheme.primary,
                  ),
                ),
                Expanded(
                  child: SelectableText(
                    text,
                    style: theme.textTheme.bodyLarge?.copyWith(height: 1.55),
                  ),
                ),
              ],
            ),
          ),
        );
      }
      return;
    }

    if (tag == 'img') {
      final src = node.attributes['src']?.trim();
      if (src != null && src.startsWith('http')) {
        out.add(
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 10),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(12),
              child: Image.network(
                src,
                fit: BoxFit.cover,
                errorBuilder: (_, _, _) => const SizedBox.shrink(),
              ),
            ),
          ),
        );
      }
      return;
    }

    if (tag == 'p' || tag == 'div' || tag == 'section' || tag == 'article') {
      final hasNestedBlocks = node.children.any((c) {
        final ct = c.localName?.toLowerCase() ?? '';
        return const {'p', 'div', 'h1', 'h2', 'h3', 'h4', 'ul', 'ol', 'blockquote', 'img'}.contains(ct);
      });
      if (hasNestedBlocks) {
        for (final child in node.nodes) {
          _collectBlock(context, child, out);
        }
        return;
      }
      final text = node.text.trim();
      if (text.isNotEmpty) {
        out.add(
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: SelectableText(
              text,
              style: theme.textTheme.bodyLarge?.copyWith(height: 1.62),
            ),
          ),
        );
      }
      return;
    }

    final fallbackText = node.text.trim();
    if (fallbackText.isNotEmpty) {
      out.add(
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: SelectableText(
            fallbackText,
            style: theme.textTheme.bodyLarge?.copyWith(height: 1.62),
          ),
        ),
      );
    }
  }
}
