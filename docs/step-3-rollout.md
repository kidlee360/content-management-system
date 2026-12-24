# Step 3: the brown magazine design

Branch: `step-3-magazine-design` (built on `step-2-connected-pages`; merge steps 1 and 2 first)

No database change in this step.

## The look

- **Paper and ink:** a warm, brownish off-white page (`#EFE3CF`) with brown type and rules.
  Colours are named once in `app/globals.css` (`@theme`) and used everywhere:

  | Name | Colour | Used for |
  | --- | --- | --- |
  | paper | `#EFE3CF` | page background |
  | paper-deep | `#E4D4BA` | panels, newsletter box, image placeholders |
  | card | `#F8F0E3` | editor surfaces, fields |
  | ink | `#2B1D14` | body text |
  | walnut | `#5A3A22` | headlines, buttons, footer |
  | tobacco | `#8B5E34` | section names, focus rings, drop caps |
  | rule | `#CDB89A` | lines and borders |
  | muted | `#6E5A48` | dates, captions, secondary text |

- **Type:** Bodoni Moda (a high-contrast magazine serif) for the nameplate and headlines, and
  Newsreader (a serif made for reading on screens) for everything else. Both load through
  `next/font`, so there's no flash of the wrong font.
- **Front page:** a large nameplate with the tagline, today's date and story count between double
  rules, section names in small capitals, the lead story large beside its picture, then "More
  stories" in three columns. Stories without a picture get a quiet ¶ placeholder.
- **Stories:** centred headline, date and reading time, the featured picture full width, a drop cap
  on the first paragraph, a comfortable reading width, brown pull-quotes, and "More in …" at the foot.
- **Admin ("editor's desk"):** the same palette and fonts. The dashboard shows counts as large
  numerals, stories as headline-style rows; the editor shows the story roughly as readers will see it.
- Square corners, no drop shadows, no dark mode.

## Also in this step

- Editor toolbar: quote, bulleted and numbered list buttons; the image placement buttons have their
  own icons (they used to look identical to the text alignment buttons); every button has a label
  for screen readers.
- The title box grows to fit long titles instead of cutting them off.
- Empty paragraphs (used as spacers in older stories) no longer leave big gaps.
- Published stories with no web address (there is one, an untitled "Hello World!" from Feb 5) are
  left off the front page, since they can't be opened. Untitled stories show as "Untitled".
- Visible focus outlines for keyboard users, and motion is turned off for people who ask for less.

## Rollout

1. Merge steps 1 and 2 first.
2. Merge `step-3-magazine-design`. Vercel deploys it.
3. To rename the publication from "ContentCMS", change `SITE_NAME` in `lib/site.ts` or set
   `NEXT_PUBLIC_SITE_NAME` in Vercel.
