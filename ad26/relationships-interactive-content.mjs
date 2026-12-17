// Adult seminar only, mapped to the 14 existing manuscript sections.
export const interactions=Object.freeze([
  {
    "id": "opening",
    "label": "Introduction",
    "poll": "A strong relationship depends more on finding the right person than becoming the right person.",
    "discussion": "What quality do you most need to develop in yourself before asking it of someone else?",
    "debrief": "Shift the conversation from what we demand to what we contribute."
  },
  {
    "id": "foundation",
    "label": "Biblical foundation",
    "poll": "My own spiritual growth can be complete without meaningful relationships with others.",
    "discussion": "Where does the body-of-Christ principle of supplying something to others show up in everyday life?",
    "debrief": "Connect the answers to Romans 12:4–5 and Ephesians 4:16."
  },
  {
    "id": "honesty",
    "label": "True honesty",
    "poll": "A statement can be factually accurate and still be deceptive.",
    "discussion": "What makes a difficult conversation truthful without becoming unnecessarily hurtful?",
    "debrief": "Distinguish facts, intentions, experience and conclusions."
  },
  {
    "id": "trust",
    "label": "True trust",
    "poll": "Forgiving someone means their previous level of trust should be restored immediately.",
    "discussion": "What is one observable action that helps rebuild trust after it is damaged?",
    "debrief": "Separate forgiveness from renewed access; emphasize repair over promises."
  },
  {
    "id": "love",
    "label": "True love",
    "poll": "Love means avoiding a difficult conversation so the other person does not feel uncomfortable.",
    "discussion": "Which description of love in Corinthians in Reverse is hardest to practice in ordinary life?",
    "debrief": "Invite self-examination rather than naming someone else's faults."
  },
  {
    "id": "influence",
    "label": "Right influence",
    "poll": "The people I spend time with can shape my choices even when I disagree with them.",
    "discussion": "What is a practical way to recognize whether an influence is moving us toward maturity?",
    "debrief": "Discuss the fruit of influence rather than labeling people."
  },
  {
    "id": "mindset",
    "label": "Right mindset",
    "poll": "A friendship can feel encouraging while still reinforcing an unhealthy way of thinking.",
    "discussion": "How can someone respond to a discouraging conversation without adopting its mindset?",
    "debrief": "Connect the discussion to Romans 12:2 and the mind of Christ."
  },
  {
    "id": "deficiencies",
    "label": "Revealing deficiencies",
    "poll": "A good relationship should be willing to challenge us when we need to grow.",
    "discussion": "What makes correction feel like restoration rather than humiliation?",
    "debrief": "Ask for constructive examples; connect to Galatians 6:1."
  },
  {
    "id": "wrong",
    "label": "Right relationships built wrong",
    "poll": "Having a relationship with someone who has good influence automatically makes my own motives healthy.",
    "discussion": "How can we tell the difference between valuing a person and valuing the benefits of knowing them?",
    "debrief": "Return to intention, accountability and dignity."
  },
  {
    "id": "communication",
    "label": "Communication",
    "poll": "Understanding the other person's perspective matters more than winning the argument.",
    "discussion": "When a conversation gets heated, what practical step helps you listen before answering?",
    "debrief": "Bring the group back to James 1:19–20."
  },
  {
    "id": "consistency",
    "label": "Consistency",
    "poll": "Being dependable means I must always be available to everyone.",
    "discussion": "What does a realistic, dependable commitment look like when life gets busy?",
    "debrief": "Distinguish consistent character from unlimited availability."
  },
  {
    "id": "clarity",
    "label": "Clarity",
    "poll": "People should know what I expect from them without me having to communicate it.",
    "discussion": "What expectation, responsibility or boundary would become healthier if it were stated clearly?",
    "debrief": "Encourage explicit expectations without demanding private examples."
  },
  {
    "id": "interaction",
    "label": "Interaction time",
    "poll": "Healthy relationships can include disagreement without treating each other as enemies.",
    "discussion": "Which one principle from today would change the way you handle a real-life disagreement?",
    "debrief": "Take a few voluntary reflections, then open the hot mic if useful."
  },
  {
    "id": "closing",
    "label": "Closing & prayer",
    "poll": "One intentional change in how I relate to others is worth more than merely agreeing with everything taught today.",
    "discussion": "What one practice will you commit to applying this week?",
    "debrief": "Allow a quiet moment of commitment before praying."
  }
]);
export const bySection=Object.freeze(Object.fromEntries(interactions.map(x=>[x.id,x])));
export const choices=Object.freeze(['agree','disagree']);
