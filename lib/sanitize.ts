import sanitizeHtml from 'sanitize-html';

/**
 * Cleans story HTML from the editor before it is shown to readers.
 * Pure JavaScript (no jsdom), so it runs anywhere, including Vercel functions.
 * Keeps what the editor can make: headings, lists, quotes, links, code,
 * images with their size and float, and text alignment.
 */
export function cleanPostHtml(html: string) {
  return sanitizeHtml(html || '', {
    allowedTags: [
      'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li',
      'strong', 'b', 'em', 'i', 'u', 's', 'code', 'pre', 'a', 'img', 'span', 'figure', 'figcaption',
    ],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'float', 'style', 'loading', 'decoding'],
      '*': ['style', 'class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    allowedSchemesByTag: { img: ['http', 'https'] },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/],
        float: [/^(left|right|none)$/],
        width: [/^\d+(\.\d+)?(px|%|em|rem)$/],
        height: [/^(auto|\d+(\.\d+)?(px|%|em|rem))$/],
      },
    },
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: attribs.target === '_blank' ? { ...attribs, rel: 'noopener noreferrer' } : attribs,
      }),
    },
  });
}
