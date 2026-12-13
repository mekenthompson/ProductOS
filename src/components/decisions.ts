// The examples are projections of examples/tempo, never reported product results.
type Row = [string, string];
interface Case {
  label: string;
  observation?: string;
  facts?: Row[];
  decision: Row;
}
interface Figure {
  topic: string;
  question: string;
  context?: string;
  choices?: Case[];
  steps?: Row[];
  conclusion?: Row;
}

export const figures = {
  pilot: {
    topic: 'Week two',
    question: '“Can you put all our sites on one calendar?”',
    context: 'We think schedulers will stop ringing around to fill a shift once they can see who’s free.',
    choices: [
      {
        label: 'Still calling',
        observation: 'They can see who’s free. They ring to find out who’s willing to swap.',
        decision: [
          'Hold the rollout.',
          'I’d listen to the next call before spending another week on the calendar.',
        ],
      },
      {
        label: 'Calls stopped',
        observation: 'We watched schedulers fill gaps across sites without a call. The bookings held.',
        decision: [
          'Consider a wider preview.',
          'Check the other release conditions and get approval before inviting the next group.',
        ],
      },
      {
        label: 'We can’t tell',
        observation: 'The booking shows up in our dashboard. The phone sits beside the keyboard.',
        decision: [
          'Go and watch.',
          'Hold the rollout until we know what happened between opening the calendar and booking the shift.',
        ],
      },
    ],
  },
  overview: {
    topic: 'The method',
    question: 'Who makes which decision?',
    steps: [
      ['Product Spec', 'The team agrees what should change. Schedulers can fill a shift across sites.'],
      [
        'Job Spec',
        'A person confirms the job. A scheduler can book someone without ringing around to check availability.',
      ],
      [
        'Delivery',
        'Design tests what happens when a slot disappears. Engineering and an agent build the recovery. A fresh reviewer tries to book the same person twice.',
      ],
      ['Release', 'Product and engineering check the evidence. The approver decides who gets access.'],
    ],
    conclusion: ['Did the calls stop?', 'Let the answer change what you fund next.'],
  },
  accounts: {
    topic: 'Priority',
    question: 'Which conversation comes first?',
    context:
      'Three accounts want to fill shifts across locations. Match each account across the records before comparing demand. Fictional snapshot, 6 May 2026.',
    choices: [
      {
        label: 'FitClub',
        facts: [
          ['Feedback', '24 requests'],
          ['CRM', 'Renewal · 30 Sep 2026'],
          ['Revenue', '$120k recurring annually'],
        ],
        decision: [
          'Protect the renewal.',
          'Sentiment is improving. Check whether the change holds up on the next roster.',
        ],
      },
      {
        label: 'BrightSmile',
        facts: [
          ['Feedback', '11 requests'],
          ['CRM', 'Expansion open · renewal 15 Nov 2026'],
          ['Revenue', '$60k recurring annually'],
        ],
        decision: [
          'Test the integration gap.',
          'Ask which leave or hours rule would change the buying decision.',
        ],
      },
      {
        label: 'CityCare',
        facts: [
          ['Feedback', '6 requests'],
          ['CRM', 'New business · no renewal'],
          ['Opportunity', '$35k in the pipeline'],
        ],
        decision: [
          'Check when the third site opens.',
          'Keep potential business separate from existing recurring revenue.',
        ],
      },
    ],
  },
  funding: {
    topic: 'Team capacity',
    question: 'Where did the extra time come from?',
    context:
      'A competitor now connects to BrightSmile’s payroll system. We want to show approved leave while a scheduler fills a shift.',
    conclusion: [
      'Do less calendar work.',
      'Move ten points to integrations. A third site has slipped, so move five points from site setup to fixing sync problems.',
    ],
  },
  booking: {
    topic: 'Independent review',
    question: 'Two schedulers book Jo at the same time.',
    choices: [
      {
        label: 'First build',
        facts: [
          ['Outcome', 'In scope. Fill shifts across sites.'],
          ['Job', 'Fail. The second site has nobody to cover the shift.'],
          ['Principles', 'Fail. We confirmed a booking we can’t honour.'],
          ['Invariants', 'Fail. A taken slot appeared free.'],
        ],
        decision: [
          'Send it back.',
          'Check availability again when they book. Repeat the race for the last slot.',
        ],
      },
      {
        label: 'After the fix',
        facts: [
          ['Outcome', 'In scope. Fill shifts across sites.'],
          ['Job', 'Pass. The scheduler books Sam instead without a call.'],
          ['Principles', 'Pass. The reviewer checked the alternative booking and recovery path.'],
          ['Invariants', 'Pass. Taken slots disappear. Other operators’ staff stay private.'],
        ],
        decision: [
          'Ready for release review.',
          'We’ve demonstrated the job. We still need to check production readiness and measure what happens in use.',
        ],
      },
    ],
  },
  scope: {
    topic: 'Size the work',
    question: 'How much evidence do we need?',
    context: 'All four checks still apply. Test every hard limit in full.',
    choices: [
      {
        label: 'Quick Win',
        observation: 'Clarify the label on the booking button.',
        facts: [['Before build', 'Align with the tech lead or PM. Record the change and notify Support.']],
        decision: [
          'One launch check.',
          'Get release approval, then go straight to general availability. Check back after two weeks.',
        ],
      },
      {
        label: 'Lightweight',
        observation: 'Add a location filter.',
        facts: [
          [
            'Before build',
            'One page covering the problem, scope, acceptance, measures and audience. PM and tech lead agree.',
          ],
        ],
        decision: [
          'Does the job change?',
          'If the steps change, run a private preview first. Check readiness before each phase and review after two weeks.',
        ],
      },
      {
        label: 'Full Spec',
        observation: 'Book across several locations.',
        facts: [
          ['Before build', 'Write the RFC, score the priority and agree the bet with the Head of Product.'],
        ],
        decision: [
          'Three phases.',
          'Private preview, public preview, general availability. Check readiness before each and review two weeks later. Revisit at 30 and 90 days after launch.',
        ],
      },
    ],
  },
  measure: {
    topic: 'Measurement',
    question: 'Does opening the calendar mean the calls stopped?',
    context:
      'Tempo’s fictional baselines and targets for 30 June 2026. Each bar shows a share of cross-site bookings.',
    steps: [
      ['Leading indicator · Job Spec', 'Schedulers start booking from the new view.'],
      ['Job metric · Product Spec', 'What share of cross-site bookings started there?'],
      ['Outcome Signal', 'For this job the same measure drives the outcome. Aim for 75%.'],
      ['North Star', 'Aim for 80% completed without an outside call or message.'],
    ],
    conclusion: [
      'Watch a shift being filled.',
      'Match observed bookings to the event log. If you can’t tell whether a call happened, record that as unknown.',
    ],
  },
  boundary: {
    topic: 'Release boundary',
    question: 'The build is in production. Have we released it?',
    choices: [
      {
        label: 'Flag off',
        observation: 'Engineering can test it. Customers still see the old calendar.',
        decision: [
          'No customer release yet.',
          'Test rollback, establish the baseline and get approval before turning it on.',
        ],
      },
      {
        label: 'One account',
        observation: 'A single pilot customer can now book across sites.',
        decision: [
          'That’s a release.',
          'The readiness check and written approval must come first. Record the audience and schedule the two-week review.',
        ],
      },
    ],
  },
  reach: {
    topic: 'Release phases',
    question: 'What can we promise?',
    context: 'Check readiness before every phase. The blocks illustrate who gets access.',
    choices: [
      {
        label: 'Private preview',
        facts: [
          ['Audience', 'Named accounts only'],
          ['Sales', 'Discuss the pilot. Keep the price hypothesis internal.'],
          ['Support', 'Best effort. No service commitment.'],
        ],
        decision: ['Can we pull it?', 'Yes, the same day.'],
      },
      {
        label: 'Public preview',
        facts: [
          ['Audience', 'Customers who opt in'],
          ['Sales', 'Demo it and test indicative pricing. No contracts.'],
          ['Support', 'Documented limits and escalation. No service commitment.'],
        ],
        decision: ['Can we pull it?', 'Give participating customers notice.'],
      },
      {
        label: 'General availability',
        facts: [
          ['Audience', 'Standard customer access'],
          ['Sales', 'Sell and contract at the agreed price.'],
          ['Support', 'Standard service commitments.'],
        ],
        decision: [
          'Can we pull it?',
          'Only as an incident. A working kill switch doesn’t change the promise we made.',
        ],
      },
    ],
  },
  review: {
    topic: 'Release review',
    question: 'What happens each time the audience changes?',
    steps: [
      ['Decide', 'Name the owner, audience, expected change and price hypothesis.'],
      ['Prove', 'Record the booking test, rollback, baseline and readiness evidence.'],
      ['Walk through', 'The approver watches someone fill a shift and signs off in writing.'],
      ['Switch on', 'Enable access for the approved group only.'],
      ['Learn after two weeks', 'Compare the prediction with real bookings and calls.'],
    ],
    conclusion: ['Widen, hold or pull.', 'Record why. A wider audience needs a fresh check.'],
  },
  loop: {
    topic: 'The Product Loop',
    question: 'The call we nearly designed away',
    steps: [
      ['Learn', 'Schedulers ring around to cover a shift.'],
      ['Decide', 'Invest in filling gaps across locations.'],
      ['Shape', 'We expect a shared calendar to remove the calls.'],
      ['Build', 'Test competing bookings and measure where each booking starts.'],
      ['Launch', 'In the pilot, schedulers still ring to agree swaps.'],
      ['Sell', 'Ask the buyer whether visibility alone is worth paying for.'],
    ],
    conclusion: [
      'Back to the customer.',
      'Listen to the next few calls. Find out where agreement happens before committing to more calendar work.',
    ],
  },
} satisfies Record<string, Figure>;

export type Diagram = keyof typeof figures;
export function figureFor(name: Diagram): Figure {
  return figures[name];
}
