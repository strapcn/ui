export const projects = [
  {
    id: 'folio',
    name: 'Folio',
    role: 'Checkout design',
    year: '2026',
    tags: 'product web',
    title: 'A checkout without the detour',
    line: 'Buying an art book as a guest, from basket to receipt.',
    image: 'An open architecture book on a pile of clothbound editions',
    team: 'Founder, bookseller, developer',
    duration: '6 weeks',
    tools: 'Interviews, Figma, HTML and CSS',
    context:
      'A customer at Folio’s shop can put a book on the counter and pay. On the website, buying the same book began with a password. Readers kept asking the shop whether they could check out without opening an account.',
    remit:
      'I mapped the order journey with the booksellers, designed the guest checkout and built a responsive prototype. The developer owned payment processing and the connection to the shop’s stock system.',
    question: 'At what point does an account earn its place?',
    finding:
      'The list of things the shop needed to post a book was strikingly short. We laid out the order slips, crossed out every field that could wait and kept the three decisions a reader still had to make.',
    steps: [
      [
        'Start with delivery',
        'The address tells us which services are available. Showing the cost beside each option lets a reader decide whether a faster delivery is worth it.'
      ],
      [
        'Keep the total close',
        'On mobile, a separate order summary meant scrolling back to check the price. I placed the updated total directly under the delivery options.'
      ],
      [
        'Offer an account on the receipt',
        'A reader who wants order history can save their details after paying. The receipt and tracking link remain available to every guest.'
      ]
    ],
    tryTitle: 'Change the delivery method.',
    tryText:
      'Here’s the order summary from the prototype. Choose a delivery speed and see how the total and delivery estimate change together.',
    edge: 'What happens if a book sells out?',
    detail:
      'The review step checks stock again. A sold-out title stays visible with a plain explanation and a remove action. We keep the other books and the delivery address in place so the reader can finish the order.',
    outcome: 'Five steps became three.',
    result:
      'The original route went through account creation and email verification before delivery, payment and review. The guest version starts at delivery. I handed over the responsive flow, the receipt copy and a map of error states.',
    next: 'I’d track completed guest orders alongside the number of people asking where their receipt went. A shorter journey still needs a clear ending.'
  },
  {
    id: 'stride',
    name: 'Stride',
    role: 'Mobile product',
    year: '2025',
    tags: 'product',
    title: 'A running log for the days in between',
    line: 'A training week that gives recovery a place on the calendar.',
    image: 'A runner in white trainers crossing a lilac track',
    team: 'Coach, product lead, iOS engineer',
    duration: '5 weeks',
    tools: 'Diary study, prototyping, interface design',
    context:
      'The weekly view in Stride gave every day a distance bar. A planned recovery day produced an empty column with a missed-target label. Runners had to remember why their own chart looked unfinished.',
    remit:
      'I paired with a coach to define the types of training day, drew the weekly view and tested an interactive prototype with runners. An iOS engineer helped translate the decisions into the existing log.',
    question: 'What does an empty day mean?',
    finding:
      'We asked runners to annotate one week of their paper plans. Some blank squares meant a cancelled run, others meant a day deliberately kept free. A distance chart treated them all alike.',
    steps: [
      [
        'Separate the plan from the log',
        'The weekly plan is a starting point. The log records what the runner chose to do, with the original session available underneath.'
      ],
      [
        'Give each day the right unit',
        'A run has distance, a walk has time and rest has a label. Only runs contribute to the weekly kilometre count.'
      ],
      [
        'Make changes reversible',
        'A switch to recovery takes one action. The card still carries the planned distance, so a runner can restore the session without typing it again.'
      ]
    ],
    tryTitle: 'Change Wednesday’s plan.',
    tryText:
      'Switch the planned run to recovery. Watch the weekly distance and day labels update, then restore the run. The original plan stays intact.',
    edge: 'How do you show an unfinished week?',
    detail:
      'Future sessions use a lightweight outline and a written “Planned” label. The weekly distance describes the plan until the runner switches to the completed log. Both views use the same Monday-to-Sunday order.',
    outcome: 'A rest day has a name.',
    result:
      'We delivered a weekly view with distinct states for runs, walks and recovery. A training change preserved the planned session and recalculated the week without a destructive edit.',
    next: 'I’d revisit the view after a runner edits the same week several times. The important test is whether they can still explain what changed and why.'
  },
  {
    id: 'airtime',
    name: 'Airtime',
    role: 'Identity & development',
    year: '2025',
    tags: 'web',
    title: 'A home for independent radio',
    line: 'An identity, programme guide and player for seven weekly shows.',
    image: 'A vinyl record with a bright orange label on a blue turntable',
    team: 'Station producer and presenters',
    duration: '8 weeks',
    tools: 'Identity, CSS, JavaScript, audio',
    context:
      'Airtime had seven shows, a folder of recordings and a schedule maintained by volunteers. A listener arriving halfway through a broadcast had to guess which link would play the current show.',
    remit:
      'I created the wordmark and colour system, worked with the producer on the publishing fields, and built the responsive schedule and player. Presenters supplied the show descriptions and recordings.',
    question: 'Can you browse without losing the sound?',
    finding:
      'During a walkthrough, a producer opened the archive to check a guest’s name and accidentally stopped the show. A page change and a listening choice needed separate controls.',
    steps: [
      [
        'Start with one schedule',
        'Every programme has a start time, a presenter and a short description. The same entry supplies the schedule and the current show.'
      ],
      [
        'Give the player a permanent home',
        'A single player sits outside the changing programme area. Exploring another show updates the description while the active track keeps its place.'
      ],
      [
        'Put the source in words',
        '“On air” and “Replay” appear beside the title. The station red still catches the eye, and the words carry the same information in monochrome.'
      ]
    ],
    tryTitle: 'Listen while you browse.',
    tryText:
      'Start a short station ident, then browse the other show. The player keeps going until you choose to switch. Both sound signatures are made in your browser.',
    edge: 'What if there’s no broadcast?',
    detail:
      'A gap between shows gets an explicit off-air state and the time of the next programme. The most recent replay is available underneath, with its own play control and recording date.',
    outcome: 'One player, seven programmes.',
    result:
      'The station received a working schedule, a persistent player, reusable programme artwork and a one-page publishing guide. Volunteers can edit one entry to change the programme wherever it appears.',
    next: 'The next listening test is a long one. I’d follow someone through a whole show, past the change of presenter, with the screen locked for most of it.'
  },
  {
    id: 'cove',
    name: 'Cove',
    role: 'Design system',
    year: '2023',
    tags: 'systems product web',
    title: 'One language for checkout',
    line: 'A shared set of controls for the product and engineering teams.',
    image: 'A collection of interface controls for the Cove design system',
    team: 'Product designer and two engineers',
    duration: '12 weeks',
    tools: 'Figma, HTML, CSS, component tests',
    context:
      'Three teams at Cove had built their own version of the save button. One disabled itself while a request ran, one disappeared and one remained clickable. Customers saw all three behaviours during a single checkout.',
    remit:
      'I led the component inventory and interaction design. I worked with two engineers to agree on the names of states, pair the design library with running examples and migrate the first checkout screens.',
    question: 'What exactly should a button promise?',
    finding:
      'We pinned screenshots on the wall in the order a customer encountered them. The largest disagreement concerned what happened after a click. The colour differences were simple to fix once we had settled the behaviour.',
    steps: [
      [
        'Write down each transition',
        'For every action, we named the starting state, the pending message and both possible outcomes. Each transition included the next available action.'
      ],
      [
        'Keep focus in place',
        'The same control stays mounted during a save. An adjacent status message explains the result, and a failed attempt leaves the form available.'
      ],
      [
        'Test the least convenient path',
        'We forced a failed response, retried with the keyboard and checked that the second attempt completed without losing the entered details.'
      ]
    ],
    tryTitle: 'Put a save button under pressure.',
    tryText:
      'Choose a response and save the sample preference. Try a failure, then a successful retry. The switch and the result are local to this example.',
    edge: 'How does a team adopt a library mid-release?',
    detail:
      'We started with the address form, shipped its controls and recorded the differences from the old version. Each later migration came with a tiny checklist, a named reviewer and an easy way to roll back.',
    outcome: 'A component comes with a contract.',
    result:
      'The design files and the code examples now describe the same states. Teams can inspect the behaviour, try a failed request and reuse the test sequence in their own forms.',
    next: 'I’d audit the next feature a team ships without my help. Any questions they need to ask are good candidates for better documentation.'
  }
];
