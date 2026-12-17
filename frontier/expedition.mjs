// Additional audience-facing teaching slides. Host-only riff prompts stay out of slide text.
const card=(id,kind,title,text,items=[],riff='',scene)=>({id,kind,title,text,items,riff,scene});
const compare=(id,title,left,right,riff)=>card(id,'comparison',title,'', [left,right],riff);
const steps=(id,title,text,items,riff)=>card(id,'steps',title,text,items,riff);
const caseStudy=(id,title,text,items,riff)=>card(id,'scenario',title,text,items,riff);
const statement=(id,title,text,riff,scene)=>card(id,'statement',title,text,[],riff,scene);
export const openingSlides=[
 statement('opening-purpose','The frontier is not just out there.','It is the territory of your own heart.','Open with the tension between wanting a mapped-out future and learning to trust God.', 'trail'),
 card('opening-roadmap','roadmap','The expedition','Six questions. One direction: a life that pleases God.',[
 ['Departure','Who am I living for?'],['Compass','Who is leading me?'],['Wilderness','How do I return?'],['Crossroads','Whose will wins?'],['Unknown','What comes next?'],['Commission','How do I walk in the Spirit?']
 ],'Walk the room through the route. We may linger where God is dealing with us.'),
 compare('opening-two-paths','A life led by God',['My own direction','I need to know everything before I obey.'],['Spirit-led direction','I trust God enough to obey what He has shown me.'],'Ask what makes letting go of control difficult.')
];
export const expansion={
 departure:[
 statement('purpose-question','Who are you becoming?','Not just what are you building?','Invite them to name success, status, plans, and compare these to pleasing God.'),
 compare('motives-mirror','Same action. Different heart.',['To be seen','I serve when recognition, a title or a platform is available.'],['To please God','I serve with the same care when nobody applauds.'],'Riff on Galatians 1:10. Service is not a performance for people.'),
 card('service-practice','steps','Faithfulness in the unseen','Serving God begins before anyone hands you a microphone.',[['At home','Honor your commitments.'],['At church','See a need and meet it.'],['At work or school','Do what is right when nobody is watching.']],'Have participants name an unseen place where they can serve.'),
 statement('surrender-life','God wants more than your activity.','He wants your life.','Transition into Romans 12:1. Ask what a living sacrifice looks like on Monday.')
 ],
 compass:[
 statement('guide-not-map','God did not promise you the whole map.','He promised His Spirit.','Distinguish a Spirit-filled life from merely seeking predictions or a sign.','compass'),
 card('promise-experience','steps','Respond to the promise','The Holy Ghost is God’s gift, not a prize for perfect people.',[['Repent','Turn your heart toward Jesus.'],['Be baptized','In the name of Jesus Christ.'],['Receive','Seek the promised gift of the Holy Ghost.']],'Use Acts 2:38–39; invite questions and personal prayer rather than pressure.','bible'),
 steps('discern-direction','How do I test direction?','Do not confuse a strong feeling with the voice of God.',[['Scripture','Does this agree with the Word?'],['Prayer','Have I surrendered my own preference?'],['Counsel','Can mature believers speak honestly into it?'],['Fruit','Does this produce Christlike character?']],'A strong feeling is not proof. Encourage patience and counsel for weighty decisions.'),
 caseStudy('voices-case','All four voices sound convincing.','A friend urges you to make a decision tonight. You feel excited, afraid, pressured and unsure.',[['Desire','What do I want?'],['Pressure','What am I afraid of losing?'],['Truth','What does Scripture say?'],['Obedience','What can I faithfully do next?']],'Treat this as a fictional scenario. Ask groups to distinguish urgency from conviction.'),
 card('spirit-fruit','cards','The evidence of a Spirit-led life','Spiritual gifts are not a substitute for Christlike character.',[['Love','How do I treat difficult people?'],['Peace','What controls my reactions?'],['Meekness','Can I receive correction?'],['Temperance','Can I govern my desires?']],'Tie to the complete fruit passage on the Galatians 5:22–23 pad.')
 ],
 wilderness:[
 statement('dry-season','Feeling far does not mean God is far.','Do not mistake a difficult season for the end of your story.','Make room for people experiencing grief or spiritual dryness; avoid blaming every dry season on sin.','solitude'),
 card('distance-diagnosis','cards','What is creating distance?','Let the Holy Ghost help you examine your heart honestly.',[['Distraction','I have made no quiet space for prayer.'],['Unconfessed sin','I am hiding instead of turning back.'],['Disappointment','I am carrying hurt or unanswered questions.'],['Exhaustion','I need rest, support and renewed attention to God.']],'Do not require public disclosures. Encourage trusted pastoral support.'),
 steps('return-path','The way back','You do not have to wait until you feel worthy.',[['Be honest','Tell God where you actually are.'],['Repent','Turn from what is pulling you away.'],['Reconnect','Return to prayer, Scripture and fellowship.'],['Receive','Ask God for renewal and strength.']],'Connect steps to James 4:8, Luke 15:20 and Psalm 51.'),
 compare('conviction-shame','Conviction leads you home.',['Shame','I failed. I should hide from God.'],['Conviction','I have sinned. I need to turn to God and receive His mercy.'],'Read 1 John 1:9. Not every painful feeling is conviction.'),
 caseStudy('hot-mic-help','Questions you may have been afraid to ask','What if I prayed and felt nothing? What if I keep failing? What if I am not sure God hears me?',[['Write anonymously','Use your phone to submit a question.'],['Listen with grace','We will not put anyone on the spot.']],'Select appropriate questions; offer private support when necessary.')
 ],
 crossroads:[
 statement('will-cost','The hardest yes is the one you do not feel like saying.','Not my will, but thine, be done.','Read Luke 22:42. Explain surrender without equating difficulty with disobedience.'),
 compare('two-voices','Two desires. One decision.',['The flesh','What feels good now? What protects my pride?'],['The Spirit','What honors Jesus? What agrees with His Word?'],'Galatians 5:16–17. Temptation is not the same as yielding.'),
 steps('obedience-practice','How do I obey in the struggle?','Depend on the Spirit, and make a concrete choice.',[['Pause','Do not let the impulse decide.'],['Pray','Ask the Holy Ghost for strength.'],['Choose','Take the obedient action.'],['Repeat','Build boundaries and accountability.']],'Use Romans 8:13, not self-effort alone.'),
 caseStudy('relationship-case','The crossroads: a relationship','Someone you care about asks you to compromise your convictions to keep the relationship.',[['The pull','What am I afraid of losing?'],['The truth','What has God already made clear?'],['The step','What boundary or conversation is needed?']],'Let groups discuss a fictional person, not expose personal relationships.'),
 caseStudy('offense-case','The crossroads: an offense','A person wronged you. You want to retaliate, withdraw or publicly embarrass them.',[['The reaction','What does my flesh want to do?'],['The response','What would grace and truth look like?'],['The next step','What does responsible forgiveness require?']],'Forgiveness does not require tolerating unsafe behavior or abandoning boundaries.')
 ],
 unknown:[
 statement('next-step','You do not need the whole future to take the next faithful step.','Trust God with what you cannot see.','Introduce Abraham in Hebrews 11:8. Faith is not recklessness.'),
 compare('direction-priority','Calling before career.',['My first question','What path will give me the life I want?'],['A better first question','How can my life honor God on whichever path I take?'],'Use Matthew 6:33. Career planning matters, but seeking the kingdom takes priority.'),
 steps('decision-filter','The decision filter','Use these questions before you commit to a path.',[['Truth','Is it consistent with Scripture?'],['Motives','Why am I drawn to it?'],['Wisdom','What have prayer and godly counsel revealed?'],['Responsibility','Can I honor existing commitments?'],['Surrender','Am I willing to be redirected?']],'Have each person think privately about one real decision.'),
 caseStudy('career-case','The frontier: a new opportunity','A great opportunity opens, but taking it could erode your convictions or commitments.',[['Examine','Is the sacrifice necessary or imagined?'],['Seek counsel','What facts and trade-offs need attention?'],['Decide faithfully','What choice honors God, not just my ambition?']],'Do not imply that every career opportunity involving change is wrong.'),
 statement('uncertainty','A closed door is not the end of your calling.','Stay teachable. Keep obeying.','Proverbs 16:9; plans can change without spiritual failure.')
 ],
 commission:[
 statement('filled-daily','Do not leave with information alone.','Leave seeking to be filled with the Holy Ghost.','Invite those who have not received the Holy Ghost to seek the promise; invite renewal for those who have.','prayer'),
 card('life-rhythm','cards','A life that walks in the Spirit','Build a rhythm that makes room for God every day.',[['Prayer','Speak honestly and listen attentively.'],['The Word','Read it and practice what it teaches.'],['Obedience','Respond when God corrects or directs.'],['Community','Walk with faithful people.']],'Stress that disciplines make room for relationship; they do not earn the gift.'),
 card('own-next-step','reflection','Before you leave','Take two minutes privately. Write your next step in your notes.',[['Surrender','What am I holding onto?'],['Change','What habit needs to change?'],['Obey','What has God already shown me?'],['Trust','What future decision will I put in His hands?']],'Keep answers private; invite prayer rather than public sharing.'),
 card('altar-prayer','prayer','Lord, lead me.','Fill me with the Holy Ghost. Renew my heart. Teach me to hear Your voice, surrender my will, and walk in obedience. Let my life please You. In Jesus’ name. Amen.',[],'Make room for prayer, repentance, receiving the Holy Ghost, renewal and direction.','prayer'),
 statement('final-send','Uncharted territory. Unwavering faith.','Walk in the Spirit.','End by reminding the room that the same God is with them after Apostolic Day.','horizon')
 ]
};
