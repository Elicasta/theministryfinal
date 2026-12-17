// Separate afternoon and evening content. IDs are permanent storage keys.
const slide=(id,title,text,riff='',kind='teaching',extra={})=>({id,title,text,riff,kind,...extra});
const verse=(id,title,text)=>slide(id,title,text,'Read the passage; connect it to the previous thought.','scripture',{scene:'bible'});
const activity=(id,title,text,riff)=>slide(id,title,text,riff,'activity');
const discuss=(id,title,text,riff)=>slide(id,title,text,riff,'discussion');
const cards=(id,title,text,items,riff,kind='cards')=>slide(id,title,text,riff,kind,{items});
const poll=(id,title,options,riff)=>slide(id,title,'Choose one response on your phone.',riff,'poll',{options});
const block=(id,title,time,scene,slides)=>({id,title,time,scene,slides});
const prayer=(id,title,text,riff)=>slide(id,title,text,riff,'prayer',{scene:'prayer'});
export const afternoon=[
 block('s2-opening',"Who's leading you?",'2:30–2:40','trail',[
 slide('cover','Led by the Spirit','SESSION II · 2:30–4:30 PM','Welcome the room. Explain the new session and invite them to use the same QR.','cover'),
 activity('agree','Agree or disagree','Choose a side of the room. You may also vote by raising your hand or pass.','Start light, move into reflection. Invite volunteers, never force explanations.'),
 cards('choices','Choose your side','AGREE / DISAGREE',[
 ['Control','I would rather know my future than trust God with it.'],['Correction','I find giving advice easier than receiving it.'],['Direction','Sometimes I pray after already deciding what I want.'],['Obedience','I can obey even when it is uncomfortable.']],'Read each statement separately. Ask why, without asking for private details.'),
 verse('anchor','Romans 8:14','For as many as are led by the Spirit of God, they are the sons of God.')
 ]),
 block('s2-promise','The necessity of the Holy Ghost','2:40–2:50','bible',[
 slide('promise','God has not left us alone','The Holy Ghost is God dwelling within us, not merely an atmosphere.','John 14:16–18; Ezekiel 36:26–27. Explain the promise in an Apostolic context.'),
 verse('comfort','John 14:18','I will not leave you comfortless: I will come to you.'),
 verse('power','Acts 1:8','But ye shall receive power, after that the Holy Ghost is come upon you: and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.'),
 verse('pentecost','Acts 2:4','And they were all filled with the Holy Ghost, and began to speak with other tongues, as the Spirit gave them utterance.'),
 cards('having','Having is not the same as yielding','Receiving the Holy Ghost begins a Spirit-led life.',[['Having a compass','Follow its direction.'],['Having a Bible','Obey what it teaches.'],['Receiving instruction','Be willing to change.'],['Receiving the Holy Ghost','Yield to the Spirit.']],'Ask the room to explain each comparison. Acts 4:31; Ephesians 5:18.','comparison'),
 verse('walk','Galatians 5:25','If we live in the Spirit, let us also walk in the Spirit.'),
 poll('association','Where do you most desire the Spirit’s help?',['Power to overcome','Guidance and discernment','Transformation of character','Renewal and prayer'],'Discuss the results without treating any answer as spiritually superior.')
 ]),
 block('s2-voice','How the Holy Ghost guides us','2:50–3:05','compass',[
 cards('ways','How does God guide us?','The Spirit teaches, directs, corrects and strengthens.',[['Truth','John 14:26; John 16:13'],['Direction','Acts 8:29; Acts 13:2–4'],['Restraint','Acts 16:6–10'],['Conviction and help','John 16:8; Romans 8:26–27']],'Explain that direction can mean go, wait, stop, repent or change direction.'),
 verse('truth','John 16:13','Howbeit when he, the Spirit of truth, is come, he will guide you into all truth: for he shall not speak of himself; but whatsoever he shall hear, that shall he speak: and he will shew you things to come.'),
 verse('test','1 Thessalonians 5:19–21','Quench not the Spirit. Despise not prophesyings. Prove all things; hold fast that which is good.'),
 activity('game','God, me, or something else?','Evaluate each situation. Vote, then discuss the biblical principle.','This is a discernment exercise, not a claim that we can infallibly identify every impression. Reveal results before advancing to the response.'),
 ...[
 ['retaliate','I feel strongly that I should embarrass someone who offended me.','Reject retaliation. Seek a response consistent with Romans 12:17–21.'],
 ['habit','I feel convicted about a private habit that contradicts Scripture.','Respond to biblical conviction with repentance. John 16:8; James 4:17.'],
 ['opportunity','An exciting opportunity opens. Is that automatically God’s direction?','An open door still requires prayer, Scripture and wisdom. Proverbs 3:5–6.'],
 ['apology','I feel uncomfortable apologizing. Does this cancel my responsibility?','Discomfort does not cancel obedience. Matthew 5:23–24.'],
 ['prophecy','A prophetic word contradicts Scripture. Should I follow it?','Reject what contradicts Scripture. 1 John 4:1; Galatians 1:8.'],
 ['uncertain','I have prayed about a decision and still do not have a clear answer.','Remain faithful, seek wisdom and be willing to wait. James 1:5; Psalm 27:14.']
 ].flatMap(([id,q,a])=>[poll(id,q,['Act on what Scripture already teaches','Reject the contradiction','Seek further discernment'],'Ask why; close and reveal before moving to the biblical response.'),slide(id+'-answer','Biblical response',a,'Discuss the principle, not the person.')]),
 discuss('discussion','What if direction is uncomfortable?','Can God lead us through correction? What should we do when we are uncertain?','Invite two brief responses. Test impressions against Scripture and seek wise counsel.')
 ]),
 block('s2-blockers','The six blockers','3:05–3:30','crossroads',[
 activity('groups','The frontier obstacle course','Six groups. Identify your blocker, its symptoms, biblical response and one practical change.','Four minutes to prepare. Each group has one minute to share, then expand on the six cards.'),
 ...[
 ['flesh','The flesh','Our appetites compete with the Spirit.','What am I feeding that I ask God to deliver me from?','Galatians 5:16–17; Romans 13:14','Romans 8:13','For if ye live after the flesh, ye shall die: but if ye through the Spirit do mortify the deeds of the body, ye shall live.','Depend on the Spirit; set boundaries and seek accountability. Temptation is not the same as yielding.'],
 ['pride','Pride and self-will','We want approval more than direction.','Can God tell me no?','James 4:6–7; Proverbs 3:5–7','Luke 22:42','Saying, Father, if thou be willing, remove this cup from me: nevertheless not my will, but thine, be done.','Receive correction. Ask whether you are seeking direction or confirmation.'],
 ['distraction','Distraction and worldliness','Other things take the place God should have.','What receives the best of my attention?','Mark 4:18–19; Luke 10:38–42','Colossians 3:2','Set your affection on things above, not on things on the earth.','Good activities can become distractions. Make intentional space for prayer and the Word.'],
 ['fear','Unbelief and fear','Circumstances begin to outweigh God’s promises.','What would I do differently if I trusted God?','Numbers 13–14; Hebrews 3:12–19','Hebrews 3:19','So we see that they could not enter in because of unbelief.','Distinguish responsible caution from refusing what God has made clear.'],
 ['offense','Offense and bitterness','Unresolved wounds begin directing our decisions.','Am I letting what someone did determine who I become?','Hebrews 12:15; Colossians 3:13','Ephesians 4:32','And be ye kind one to another, tenderhearted, forgiving one another, even as God for Christ’s sake hath forgiven you.','Forgiveness does not mean tolerating harm or abandoning appropriate boundaries.'],
 ['insensitive','Spiritual insensitivity','We become accustomed to ignoring correction.','What have I been postponing?','Acts 7:51; Hebrews 3:15','1 Thessalonians 5:19','Quench not the Spirit.','Discuss resisting, grieving and quenching the Spirit. Respond with repentance and obedience.']
 ].flatMap(([id,title,text,q,refs,ref,v,riff])=>[slide(id,title,text+'\n'+q,riff+' '+refs,'teaching',{ref}),verse(id+'-verse',ref,v)]),
 poll('blockers-a','Which inward challenge needs the most attention?',['The flesh','Pride and self-will','Distraction','Not sure / prefer not to answer'],'Anonymous aggregate only.'),
 poll('blockers-b','Which other challenge needs the most attention?',['Unbelief and fear','Offense and bitterness','Spiritual insensitivity','Not sure / prefer not to answer'],'Use both rounds to discuss the six themes; the two polls are not directly comparable.')
 ]),
 block('s2-break','Break','3:30–3:35','horizon',[
 slide('timer','Five-minute break','Refreshments · fellowship · anonymous questions','Start the countdown. Return when it reaches zero.','statement',{minutes:5})
 ]),
 block('s2-wilderness','The wilderness generation','3:35–3:50','wilderness',[
 slide('story','Twelve spies. Two perspectives.','Israel experienced deliverance and supernatural provision, yet unbelief prevented a generation from entering.','Read Numbers 13:25–33 and 14:1–10; 1 Corinthians 10:1–13 from the Bible.'),
 cards('perspectives','The same territory','',[['The ten spies','They focused on fortified cities, giants and their own limitations.'],['Joshua and Caleb','They acknowledged the challenge but trusted God’s promise.']],'Split into two teams. Each argues from the passage.','comparison'),
 activity('debate','Defend your perspective','Team A: Why was Israel afraid?\nTeam B: Why could Israel trust God?','Give two minutes to prepare, two minutes for each team. Do not equate every natural fear with rebellion.'),
 verse('caleb','Numbers 14:24','But my servant Caleb, because he had another spirit with him, and hath followed me fully, him will I bring into the land whereinto he went; and his seed shall possess it.'),
 discuss('return','Familiar bondage or unfamiliar freedom?','What happens when God delivers us from something, but our hearts still desire to return to it?','Numbers 11:4–6; Luke 9:62. Emphasize the biblical story; Egypt is an illustration, not a label for people.')
 ]),
 block('s2-sensitivity','Developing spiritual sensitivity','3:50–4:00','bible',[
 cards('rhythm','Make room for God','A daily relationship develops sensitivity and discernment.',[['Prayer','Romans 8:26; Jude 20'],['The Word','Psalm 119:11; Colossians 3:16'],['Obedience','James 1:22–25; Hebrews 5:14'],['Godly counsel','Proverbs 12:15; Galatians 6:1–2']],'Mention fasting as spiritual discipline, Acts 13:2–3; no health or fasting instructions.'),
 cards('inventory','Private spiritual inventory','Use your notes. Reflect honestly, privately, without grading your spiritual worth.',[['Prayer and Scripture','Am I making regular time for God?'],['Conviction and correction','Do I respond when God deals with me?'],['Surrender','Can I accept direction different from my plans?'],['Renewal','Am I seeking a present relationship with God?']],'Allow two quiet minutes. No submission or public score.','reflection'),
 verse('word','Psalm 119:11','Thy word have I hid in mine heart, that I might not sin against thee.')
 ]),
 block('s2-questions','Anonymous hot mic','4:00–4:10','solitude',[
 activity('open','Ask anonymously','Submit your questions about the Holy Ghost, discernment, temptation and renewal.','Read moderated submissions only. No personal disclosures required. Offer private pastoral follow-up.'),
 cards('seeds','Questions to get us started','',[
 ['Receiving','Why have I not received the Holy Ghost? Acts 2:38–39'],['Discernment','How do I test what I believe God is saying? 1 Thessalonians 5:19–21'],['Struggle','Why do I keep falling? Romans 8:13'],['Renewal','What if I feel far from God? James 4:8']],'Use the Scripture bank or read from the Bible as needed.')
 ]),
 block('s2-renewal','Be filled again','4:10–4:30','prayer',[
 cards('examine','Personal examination','Use private notes. What needs to change?', [['Identify','What is my greatest spiritual blocker?'],['Listen','What has God been dealing with me about?'],['Surrender','What am I unwilling to yield?'],['Respond','What is the next obedient step?']],'4:10–4:15. Protect the final fifteen minutes for prayer.','reflection'),
 verse('heart','Psalm 51:10','Create in me a clean heart, O God; and renew a right spirit within me.'),
 verse('filled','Ephesians 5:18','And be not drunk with wine, wherein is excess; but be filled with the Spirit;'),
 verse('again','Acts 4:31','And when they had prayed, the place was shaken where they were assembled together; and they were all filled with the Holy Ghost, and they spake the word of God with boldness.'),
 prayer('pray','Be filled with the Holy Ghost','Repentance · surrender · renewal · direction','4:15–4:30. Invite prayer for first infilling and renewal. Do not pressure or rush anyone.'),
 slide('close','Walk in the Spirit','I will follow Him fully.','4:30 dismissal. Next session starts at 5:00 PM.','statement')
 ])
];
export const evening=[
 block('s3-gather','The gathering','5:00–5:15','trail',[
 slide('cover','Beyond the Frontier','SESSION III · 5:00–7:30 PM · From encounter to commitment','High-energy welcome. Divide into two teams. Keep games moving.','cover'),
 activity('speed','Frontier Showdown · Think fast','Five seconds to name three things. One point per successful response.','Alternate teams: people God called; late excuses; things to do when phone dies; people who ran in Scripture; wilderness supplies; young people God used.'),
 cards('likely','Who’s most likely?','Nominate a willing teammate.',[['Survival','Survive a week in the wilderness.'],['Navigation','Get lost while using GPS.'],['Friendship','Befriend a complete stranger.'],['Service','Volunteer before knowing the assignment.']],'Keep it light; nobody is required to participate.'),
 ...[
 ['moses','I was tending sheep when God called me.','Moses · Exodus 3:1–4'],
 ['jeremiah','I thought I was too young to speak.','Jeremiah · Jeremiah 1:4–8'],
 ['gideon','I was threshing wheat when the angel appeared.','Gideon · Judges 6:11–12'],
 ['peter','I was fishing when Jesus called me.','Peter · Matthew 4:18–20'],
 ['paul','I was persecuting the church before Jesus called me.','Paul · Acts 9:1–6'],
 ['samuel','I heard someone calling my name at night.','Samuel · 1 Samuel 3:1–10']
 ].flatMap(([id,q,a])=>[discuss(id,'The unexpected call',q,'First team to answer earns a point. Next reveals the character.'),slide(id+'-answer','Answer',a,'Award the point, then move on.')]),
 verse('weak','1 Corinthians 1:27','But God hath chosen the foolish things of the world to confound the wise; and God hath chosen the weak things of the world to confound the things which are mighty;')
 ]),
 block('s3-worship','Worship','5:15–5:35','prayer',[
 verse('psalm','Psalm 100:1–2','Make a joyful noise unto the LORD, all ye lands. Serve the LORD with gladness: come before his presence with singing.'),
 slide('praise','Corporate praise','Let everything that hath breath praise the LORD.','5 minutes. Youth-led familiar praise song. Song not yet assigned.','statement'),
 slide('worship','Worship','Let us draw near to God.','6 minutes. Worship leader selects a familiar song.','statement'),
 prayer('surrender','My life belongs to You','Surrender and availability','5 minutes. Song of consecration. Invite another young person to lead prayer for two minutes.')
 ]),
 block('s3-witness','The witnesses','5:35–5:45','horizon',[
 verse('testimony','Revelation 12:11','And they overcame him by the blood of the Lamb, and by the word of their testimony; and they loved not their lives unto the death.'),
 slide('changed','God changed me','A testimony of transformation','Invite the first prepared youth participant. Three minutes.'),
 slide('led','God led me','A testimony of direction','Invite the second prepared youth participant. Three minutes.'),
 slide('used','God used me','A testimony of serving in faith','Invite the third prepared youth participant. Three minutes.')
 ]),
 block('s3-call','The call','5:45–6:05','compass',[
 slide('identity','Called out of darkness','We are called unto God and His purpose, not merely away from the world.','1 Peter 2:9; Ephesians 2:10; Colossians 1:13.'),
 verse('chosen','1 Peter 2:9','But ye are a chosen generation, a royal priesthood, an holy nation, a peculiar people; that ye should shew forth the praises of him who hath called you out of darkness into his marvellous light:'),
 slide('youth','God uses young people','Your age does not prevent you from being an example of the believers.','Samuel, David, Jeremiah, Timothy and the servant girl in 2 Kings 5.'),
 verse('example','1 Timothy 4:12','Let no man despise thy youth; but be thou an example of the believers, in word, in conversation, in charity, in spirit, in faith, in purity.'),
 cards('body','Calling is bigger than a platform','Every member has a purpose.',[['Serve','Hospitality, practical help and generosity.'],['Encourage','Care for people and bear burdens.'],['Teach','Share truth and disciple others.'],['Witness','Represent Christ in everyday life.']],'Romans 12:4–8; 1 Peter 4:10–11. Ask for examples of unseen service.'),
 verse('member','1 Corinthians 12:18','But now hath God set the members every one of them in the body, as it hath pleased him.'),
 verse('strength','2 Corinthians 12:9','And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness. Most gladly therefore will I rather glory in my infirmities, that the power of Christ may rest upon me.'),
 poll('available','What most makes young people hesitate to serve?',['Feeling unqualified or too young','Fear of what people think','Uncertainty about calling','Past mistakes or personal plans'],'Discuss the top answers. Ask what would change if we focused on availability.')
 ]),
 block('s3-challenge','The frontier challenge','6:05–6:20','crossroads',[
 activity('rules','What would you do?','Two teams · thirty seconds per scenario. Earn one point each for practical action, biblical support and Christlike character.','Use the physical teams or Bible Battle as an optional extra. Keep a verbal score or use the host score pad.'),
 ...[
 ['pressure','The unpopular Christian','Coworkers mock Christianity. How do you respond respectfully?','Romans 1:16; 1 Peter 3:15–16'],
 ['servant','The unseen servant','Someone else receives recognition for the work you helped do. How do you respond?','Colossians 3:23–24; Matthew 6:1–4'],
 ['friend','The friend in need','A friend feels alone and believes God no longer cares. How can you help?','Galatians 6:2; Romans 12:15'],
 ['compromise','The compromise','A dream opportunity requires compromising your biblical convictions. What do you do?','Daniel 1:8; Matthew 6:33'],
 ['new','The new person','A visitor knows nobody at church and your friends are waiting for you. What do you do?','James 2:1–4; Romans 15:7'],
 ['witness','The unexpected opportunity','Someone asks why you believe. You do not feel prepared. How can you respond?','1 Peter 3:15; Acts 4:29–31']
 ].flatMap(([id,t,q,ref])=>[discuss(id,t,q,'Thirty seconds. Evaluate practical response, Scripture and Christlike character.'),slide(id+'-answer','Scripture for this challenge',ref,'Read the cited text from Scripture. Award up to three points.')]),
 activity('bonus','Every member matters','Name as many ways as possible to serve God without standing on a platform.','Sixty seconds. Count unique valid answers; announce the winning team.')
 ]),
 block('s3-reset','The reset','6:20–6:25','horizon',[
 slide('timer','Five-minute reset','If God could use you in any way He desired, would you make yourself available?','Play instrumental worship. End competition. Prepare the object lesson.','statement',{minutes:5})
 ]),
 block('s3-cost','The cost','6:25–6:45','crossroads',[
 cards('character','Giftedness and consecration','God is looking for surrendered vessels.',[['Ability','What I can do.'],['Character','Who I am when no one sees.'],['Consecration','What I have made available to God.']],'1 Corinthians 13:1–3; 2 Timothy 2:20–21.'),
 verse('vessel','2 Timothy 2:21','If a man therefore purge himself from these, he shall be a vessel unto honour, sanctified, and meet for the master’s use, and prepared unto every good work.'),
 verse('sacrifice','Romans 12:1','I beseech you therefore, brethren, by the mercies of God, that ye present your bodies a living sacrifice, holy, acceptable unto God, which is your reasonable service.'),
 slide('count','Count the cost','Following Christ can challenge our comfort, approval, preferences and ambitions.','Luke 14:25–33. Discuss what happens when discipleship becomes inconvenient.'),
 verse('seed','John 12:24','Verily, verily, I say unto you, Except a corn of wheat fall into the ground and die, it abideth alone: but if it die, it bringeth forth much fruit.'),
 activity('backpack','What’s in your backpack?','A volunteer carries a backpack while symbolic weights are added and removed.','Use lightweight, safe objects. Label six cards. No one should carry a painful or unsafe load.'),
 cards('weights','Lay aside the weights','What am I carrying that keeps me from following God?', [['Pride','James 4:6'],['Fear','2 Timothy 1:7'],['Comfort','Luke 9:23'],['Self-will','Luke 22:42'],['Approval','Galatians 1:10'],['Worldliness','1 John 2:15–17']],'Remove each symbolic weight as the room reads its reference.'),
 verse('race','Hebrews 12:1','Wherefore seeing we also are compassed about with so great a cloud of witnesses, let us lay aside every weight, and the sin which doth so easily beset us, and let us run with patience the race that is set before us,')
 ]),
 block('s3-mic','The open mic','6:45–6:55','solitude',[
 activity('open','Let the generation speak','Keep responses under sixty seconds. Listen with grace. Anonymous submissions are welcome.','Invite volunteers. No forced personal disclosures, criticism of individuals or identifying details.'),
 ...[
 ['challenge','What is the greatest spiritual challenge facing our generation?'],
 ['learn','What challenged you during today’s sessions?'],
 ['awakening','What would a spiritually awakened generation look like?'],
 ['home','What needs to change when we return home?']
 ].map(([id,q])=>discuss(id,'Let the generation speak',q,'Listen and acknowledge. Keep responses brief; do not turn every answer into a sermon.'))
 ]),
 block('s3-commission','The commission','6:55–7:10','horizon',[
 slide('call','Here am I; send me.','Isaiah 6:1–8 · From encounter to commitment','Final preaching. No games or polls after this point.'),
 slide('revelation','Revelation','Isaiah saw God high and lifted up.','Isaiah 6:1–4. Desire God before desiring to be used.'),
 verse('holy','Isaiah 6:3','And one cried unto another, and said, Holy, holy, holy, is the LORD of hosts: the whole earth is full of his glory.'),
 slide('conviction','Conviction','In the presence of God, Isaiah saw his own condition.','Isaiah 6:5. Invite humility and repentance.'),
 verse('undone','Isaiah 6:5','Then said I, Woe is me! for I am undone; because I am a man of unclean lips, and I dwell in the midst of a people of unclean lips: for mine eyes have seen the King, the LORD of hosts.'),
 slide('cleansing','Cleansing','God did not leave Isaiah in the condition in which He found him.','Isaiah 6:6–7; Acts 2:38; 1 John 1:9.'),
 verse('purged','Isaiah 6:7','And he laid it upon my mouth, and said, Lo, this hath touched thy lips; and thine iniquity is taken away, and thy sin purged.'),
 verse('send','Isaiah 6:8','Also I heard the voice of the Lord, saying, Whom shall I send, and who will go for us? Then said I, Here am I; send me.'),
 slide('available','Available before the assignment','We do not need the full map before we give God our lives.','Isaiah responded before receiving the details. Acts 1:8; Matthew 9:37–38.','statement')
 ]),
 block('s3-altar','The altar','7:10–7:30','prayer',[
 prayer('repent','Repentance','Create in me a clean heart, O God.','Psalm 51:10–12; 1 John 1:9. Allow quiet personal prayer.'),
 prayer('surrender','Surrender','My life belongs to God.','Romans 12:1; Luke 22:42. Invite willing participants to come forward.'),
 verse('promise','Acts 2:38–39','Then Peter said unto them, Repent, and be baptized every one of you in the name of Jesus Christ for the remission of sins, and ye shall receive the gift of the Holy Ghost. For the promise is unto you, and to your children, and to all that are afar off, even as many as the Lord our God shall call.'),
 prayer('renew','Be filled with the Holy Ghost','The promise is unto you.','Luke 11:13; Acts 4:31. Pray for receiving the Holy Ghost and renewal. Allow ministry team to support.'),
 prayer('together','Pray for one another','Bear one another’s burdens.','James 5:16; Galatians 6:2. Invite willing youth to pray together. Respect personal boundaries.'),
 prayer('commission','A generation available to God','Fill us. Lead us. Use us for Your glory.','Corporate commissioning prayer for truth, boldness, character, local churches and communities.'),
 slide('close','Here am I; send me.','MY LIFE BELONGS TO GOD.\nI WILL WALK IN THE SPIRIT.\nHERE AM I; SEND ME.','7:30 PM planned dismissal. Allow ministry team to continue appropriate individual support.','statement')
 ])
];
