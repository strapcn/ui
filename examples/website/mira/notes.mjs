// Newest first. Keep IDs stable so shared links keep working.
export const notes = [
  {
    id: 'folio',
    project: 'folio',
    date: '2026-11-18',
    topic: 'Design',
    title: 'A shorter checkout',
    intro: 'I learned more from a stack of paper order slips than from the checkout diagram on my screen.',
    before: 'Create an account to keep track of your order.',
    after: 'Where should we send your receipt?',
    paragraphs: [
      [
        'Start at the counter',
        'I went to Folio with a printout of the basket page. The bookseller took one look and reached under the till for a pad of carbon paper. On a busy Saturday, she explained, a customer sometimes phones ahead to put a book aside. The slip has three lines. A name, a title and a way to get in touch.',
        'I had brought a form with eleven fields. Some of them belonged there. Posting a parcel takes more information than putting one on a shelf. I wanted to know which of the others had arrived by accident.'
      ],
      [
        'Give every field a job',
        'Back at the studio I copied every question onto a separate piece of paper. Underneath each one I wrote the first moment somebody would use the answer. An address mattered for shipping. An email address mattered for the receipt. The password card sat on the table for quite a while.',
        'The first time a password helped was the next time someone bought a book. I moved that card to the far side of the receipt. That small move also took a verification screen out of the queue.'
      ],
      [
        'Read the new question aloud',
        '“Enter email” was technically enough. Asking where to send the receipt made a much more useful promise. It also gave the bookseller an easy answer when a customer asked why we needed an address.',
        'There was one more edge to draw. A returning customer could still sign in from the basket. A quiet link beside the heading kept that route close without making a new reader choose between two kinds of customer.'
      ]
    ],
    exercise:
      'Take the longest form in your product. Next to every question write who needs the answer, when they need it and what happens if it stays blank. Try moving one question a page later.'
  },
  {
    id: 'handover',
    project: 'cove',
    date: '2026-09-03',
    topic: 'Practice',
    title: 'What goes in a handover?',
    intro: 'The most useful file in my last handover was a short list of things that looked like mistakes.',
    before: 'Use the final version of the address form.',
    after: 'If postcode lookup fails, keep the typed postcode and open the address fields.',
    paragraphs: [
      [
        'Leave a trace of the argument',
        'The engineer taking over our address form sent a screenshot with a thoughtful question. Did I mean to show the manual entry link even when the lookup service was working? I did. A few recently built flats were missing from the address list.',
        'Everyone who had been in the room remembered the reason. The person responsible for maintaining the screen six months later would have to guess.'
      ],
      [
        'Three files I keep together',
        'I send a working page, the editable design and a short decision log. The page answers what happens. The design tells a colleague what they can reuse. The log records the few decisions it would be easy to undo by tidying up.',
        'Each entry has a date, a link to the relevant state and a couple of sentences about the constraint. If a different team owns a service I include the name they use for it. That makes the first support conversation much easier.'
      ],
      [
        'Try handing it back',
        'On the last call I ask someone else to drive. We change one label, run the page and try the failure case. If I have to say “oh, that lives somewhere else”, the location goes into the log.',
        'The best result of that half hour is an uneventful change. A person who has never opened the file should be able to make one safely.'
      ]
    ],
    exercise:
      'Open a finished project and find one detail that looks accidental. Write down the constraint behind it, the person who can confirm it and the quickest way to reproduce it.'
  },
  {
    id: 'type',
    project: 'airtime',
    date: '2026-05-21',
    topic: 'Code',
    title: 'Typesetting a moving target',
    intro:
      'A radio schedule gets a new headline every hour. I use an awkward handful of show titles to decide how much space a name deserves.',
    before: 'A fixed 64 pixel title in a box sized for one line.',
    after: 'A flexible heading with a readable minimum and room for another line.',
    paragraphs: [
      [
        'Make a small type drawer',
        'One Airtime presenter called their show “AM”. Another brought a title long enough to fill the width of a notebook. Both looked good on the poster. The live player gave them exactly the same piece of screen.',
        'I collected the shortest, longest and most typical show names, then added a word with no convenient break and a title with accents. I keep that list beside the type settings while I work.'
      ],
      [
        'Look at the neighbours',
        'The real constraint on a title was the space left after the presenter, time and play button had taken their share. I put the control in its own grid column and let the title use the rest. At narrow widths the details moved below the title.',
        'A large heading can carry snug spacing. At the smallest size the same letters began to touch, especially where an r met an n. I eased the spacing for the compact player.'
      ],
      [
        'Print the worst version',
        'I pin a small screenshot of the least attractive title beside the nicest one. If a type change helps both, it stays. If it only helps the short title, I keep looking.',
        'When the schedule went back to the station, the presenters could use the title they actually wanted. Nobody had to remember a character limit while writing a show description.'
      ]
    ],
    exercise:
      'In the type playground, try the same settings on “AM” and “Night Shift”. Increase the weight, then open the tracking a little. Look at the gap between the first two letters.'
  },
  {
    id: 'stride',
    project: 'stride',
    date: '2025-10-08',
    topic: 'Design',
    title: 'A kinder running log',
    intro: 'A runner wrote “rest” over the small grey zero in my sketch. It was the most useful edit of the afternoon.',
    before: '0 km · Target missed',
    after: 'Rest day · Easy run tomorrow',
    paragraphs: [
      [
        'Bring a pencil to the test',
        'We gave each runner a printed week. The bars matched their distances and the total was correct. I asked them to write down anything the page had left out. The notes clustered around the gaps.',
        'A blank Thursday belonged to a long shift at work. One Sunday was a planned day off before a race. To the chart they were identical. To the runner they told two different stories.'
      ],
      [
        'Keep the original plan',
        'My first revision let people replace a run with a rest day. It worked until somebody asked what distance they had been planning to cover. We had thrown the answer away as soon as they changed the session.',
        'The second version kept a line for the plan and a line for the decision. Wednesday could say “Rest” and still offer “Restore 6 km run”. The words on that button tell you what you’ll get back.'
      ],
      [
        'Give the total a subject',
        'At the top of the page I had written “This week”. A runner looking at the log on Tuesday reasonably wondered why Friday’s planned distance was already included. We gave the planned and completed views explicit names.',
        'I still draw the empty week first when starting a chart. A page with seven perfect bars can hide a surprising number of guesses.'
      ]
    ],
    exercise:
      'Draw three empty versions of a chart you use. One for a person who just joined, one for someone who chose a break and one for a failed import. Write the headline for each.'
  },
  {
    id: 'airtime',
    project: 'airtime',
    date: '2025-04-16',
    topic: 'Code',
    title: 'Designing for live radio',
    intro:
      'I wanted to read about the next presenter without interrupting the track I was playing. A small change in where the player lived made that possible.',
    before: 'Opening a programme replaces the player.',
    after: 'Browsing updates the guide. Pressing play changes the sound.',
    paragraphs: [
      [
        'Follow the interruption',
        'A listener hears the end of a song, recognises the voice that comes in over the fade and opens the programme page to check a name. At precisely that moment the audio goes quiet. It happened to us on a Friday afternoon while reviewing the new guide.',
        'We were rebuilding the player every time we replaced the programme details. From the perspective of the page it made sense. From the listener’s chair it felt like somebody had unplugged the radio.'
      ],
      [
        'Give the sound one owner',
        'We drew two boxes. One held the title, presenter and description being browsed. The other held the current recording and its controls. Changing the first box had no reason to touch the second.',
        'The play button names the show it will start. The player names the one you can hear. Putting both names on the same screen made the change obvious before someone pressed the button.'
      ],
      [
        'Test with your eyes elsewhere',
        'I went back to the start, put a record on and opened every show in the guide with the keyboard. This time the music carried on. Then I switched recordings and listened for the moment the first one stopped.',
        'That last check matters. Two tracks playing at once make a perfectly tidy screen sound thoroughly broken. We added it to the release checklist.'
      ]
    ],
    exercise:
      'Start the sound on the Airtime case study. Browse another show, move focus away and come back. Before pressing play again, check whether you can tell exactly what will change.'
  },
  {
    id: 'cove',
    project: 'cove',
    date: '2023-12-05',
    topic: 'Practice',
    title: 'The button after the click',
    intro:
      'The first page of our component inventory had fourteen blue buttons. The next page had fourteen very different ideas about saving.',
    before: 'An indefinite spinner and an inactive form.',
    after: '“Unable to save. Your changes are here.” Followed by a retry action.',
    paragraphs: [
      [
        'Count the verbs',
        'At Cove we put every save control into a single design file. We spent a morning getting the padding right. Just before lunch an engineer asked what should happen if the response came back late.',
        'We pulled up the running product. Some screens said “Saving”, a few showed an icon and one took us back to the account page while the request was still in flight. Our inventory was missing everything after the click.'
      ],
      [
        'Write a short script',
        'I started writing the sequence as if I were handing it to someone on the phone. Change a preference. Press save. Wait for a response. Check the result. In the failure version the person needs to know whether their choice survived.',
        'We used the same words in the prototype and in the acceptance test. When somebody changed the copy it was easy to see which expectation needed a second look.'
      ],
      [
        'Keep the retry close',
        'The original error message sat at the top of a long form. On a small screen the message and the button were never visible together. We put the status beside the action and left the choice in place.',
        'The component library now opens with an example you can make fail. It gives people a fast way to try the most expensive part of the interaction before it lands in their feature.'
      ]
    ],
    exercise:
      'Choose one action in a product you maintain. Write the words a person sees while waiting, after success and after failure. Read all three in order and check where the cursor ends up.'
  }
];
