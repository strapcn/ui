// Each exercise doubles as a one-page, printable studio brief.
import { courses } from './catalogue.mjs';

const sheets = [
  {
    topic: 'type',
    slug: 'type',
    date: '2026-06-12',
    tools: 'A marker, two sheets of paper and a wall',
    intro:
      'A passer-by might only catch a single word of your poster. Decide what that word should be before you choose a size.',
    example:
      'On a concert poster, the band usually gets top billing. If the date changes after tickets go on sale, the date suddenly has the harder job.',
    steps: [
      [
        'Start at the same size',
        'Write the event, venue and date in a regular weight on three separate lines. Stand back and pick the one fact that needs to travel furthest.'
      ],
      [
        'Change one line',
        'Double the size of that line. On the second sheet, enlarge only the date. Keep the other lines in exactly the same place.'
      ],
      [
        'Try three seconds',
        'Show each version to a different person for three seconds. Ask them to write the first word they remember. If you’re alone, take a photo and view it as a thumbnail.'
      ]
    ],
    check: ['The first word matches the purpose of the poster.', 'The venue and time are easy to find up close.'],
    extra: 'Swap the headline for a longer name. Keep the size and find a line break that sounds natural when spoken.'
  },
  {
    topic: 'layout',
    slug: 'layout',
    date: '2026-07-05',
    tools: 'A sheet of paper, a photograph and two strips of card',
    intro:
      'One shared edge can turn scattered pieces of a page into a group. Try this with a picture, a caption and a headline.',
    example:
      'On a museum label, a caption aligned to the artwork often needs no box around it. The edge tells you what the words describe.',
    steps: [
      [
        'Make a grid',
        'Fold your page down the middle. Open it and fold both outside edges to the centre. Now you have four strips without using a ruler.'
      ],
      [
        'Place the caption',
        'Put a photograph across three strips. Write a caption on a strip of card. Try it under the left edge, at the centre fold and against the right edge.'
      ],
      [
        'Connect the title',
        'Set the headline on the second strip. Photograph two versions. Draw a vertical line through the edges that connect the photograph, caption and title.'
      ]
    ],
    check: ['The caption belongs clearly to the image.', 'The left edge leads me to the next item.'],
    extra: 'Turn the page through ninety degrees. Keep one alignment and let the other two elements find new positions.'
  },
  {
    topic: 'colour',
    slug: 'colour',
    date: '2026-08-21',
    tools: 'Orange, pink and blue paper, scissors and tape',
    intro:
      'The same orange can look quiet on a warm ground and almost fluorescent against blue. Make a pair of swatches that let you test the illusion.',
    example:
      'Book designers sometimes use one spot ink across a series. Changing the surrounding colour can make each volume feel different.',
    steps: [
      [
        'Cut a matching pair',
        'Trace two circles on the same orange sheet. Put one on pink and the other on dark blue. Tape one edge so you can lift them.'
      ],
      [
        'Switch the circles',
        'Swap their positions. Which one comes forward now? Put both on plain white paper to check that the two oranges still match.'
      ],
      [
        'Bridge the seam',
        'Bring the backgrounds together. Place one orange circle on the seam and cover one side, then the other, with your hand.'
      ]
    ],
    check: ['Both circles came from the same sheet.', 'I can describe which pair has the clearer edge and why.'],
    extra: 'Repeat the exercise with a square of newspaper. Compare the legibility of the tiny print on each ground.'
  },
  {
    topic: 'type',
    slug: 'line-breaks',
    title: 'Read it in one breath',
    date: '2026-09-09',
    minutes: 10,
    tools: 'A pencil and three index cards',
    intro:
      'Where a line ends changes the rhythm of a headline. Take one short sentence and give it three different voices.',
    example:
      'Read “Music for the last train home” aloud. A line ending after “last” creates suspense. A break after “Music” gives the event more weight.',
    steps: [
      [
        'Copy the sentence',
        'On the first card, set the words in two lines of equal length. Avoid splitting a word just to fill the line.'
      ],
      [
        'Follow the voice',
        'Say the words aloud. Mark where you pause and use that point as the only break on the second card.'
      ],
      [
        'Try a surprise',
        'Give one word a line of its own on the third card. Read each version in the rhythm the lines suggest. Circle the most natural one.'
      ]
    ],
    check: ['Each line can be read as a phrase.', 'The final word has enough room to land.'],
    extra: 'Narrow the card to the width of a phone. Keep the same rhythm with one additional break.'
  },
  {
    topic: 'layout',
    slug: 'page-turns',
    title: 'Put a pause in the story',
    date: '2026-10-17',
    minutes: 25,
    tools: 'Two A4 sheets, a pencil and three photographs',
    intro:
      'A booklet has a rhythm that a single spread cannot show. Build a small paper model before committing to the layout.',
    example:
      'A street scene feels busier if the previous page is nearly empty. Use the page turn to create the contrast.',
    steps: [
      [
        'Number the booklet',
        'Fold two sheets together and number the pages one to eight. Mark the cover and back, leaving six inside pages.'
      ],
      [
        'Set the pace',
        'Sketch a wide view on pages two and three. Give page four a short caption. On page five, draw a single close-up that changes the story.'
      ],
      [
        'Turn slowly',
        'Use the final spread for the third photograph. Close the booklet and turn each page once. Put a pencil dot where your hand naturally stops.'
      ]
    ],
    check: ['The reader finds a place to pause.', 'Important details stay visible near the fold.'],
    extra: 'Swap the first and last pictures. Does the story now feel like an arrival or a departure?'
  },
  {
    topic: 'colour',
    slug: 'value',
    title: 'Take the colour away',
    date: '2026-11-24',
    minutes: 10,
    tools: 'Three scraps of coloured paper and a phone camera',
    intro:
      'Two swatches can look very different in colour and nearly identical in grey. Find out whether a shape can stand on its own.',
    example:
      'A bright red title on green paper can be hard to read when the lightness of the two colours is similar. A quick greyscale proof makes this easy to spot.',
    steps: [
      [
        'Pick three swatches',
        'Choose a light, a middle and a dark scrap. Tear a small strip from the middle one and lay it across the other two.'
      ],
      [
        'Make the proof',
        'Photograph all three in even light. Turn the saturation down to zero and look for the first edge that disappears.'
      ],
      [
        'Change the order',
        'Replace one ground with a darker or lighter sheet. Repeat the photograph without changing the lighting. Compare the two versions side by side.'
      ]
    ],
    check: ['The focal shape survives the greyscale proof.', 'I can order the three colours by lightness.'],
    extra:
      'Make a book cover with the same three colours. Shrink it to the size of a postage stamp and try the test again.'
  }
];

export const workbook = sheets.map((sheet, index) => {
  const course = courses.find((c) => c.slug === sheet.topic);
  return { title: course.note, minutes: course.minutes, number: String(index + 1).padStart(2, '0'), course, ...sheet };
});
