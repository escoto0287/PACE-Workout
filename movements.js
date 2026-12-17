// PACE movement atlas. All geometry and copy are local, including for offline sessions.
const PaceMoves = (() => {
  'use strict';
  const db = 'Dumbbells', mat = 'Mat', body = 'Bodyweight', band = 'Resistance band';
  // Match complete names, with specific variants ahead of base exercises.
  const entries = [
    [/pull ups? or pulldowns?/, 'pull', 'Pull-up bar or cable', 'Hang|Pull', 'Bar option shown. Draw your elbows down, then lower slowly.'],
    [/(?:pull|chin) ups?/, 'pull', 'Pull-up bar', 'Hang|Pull', 'Draw your elbows down. Bring your chin above the bar, then lower slowly.'],
    [/dead hangs?/, 'hang', 'Pull-up bar', 'Hold', 'Hang with straight arms and keep your feet clear of the floor.'],
    [/inverted rows?/, 'inverted', 'Low bar', 'Extend|Pull', 'Keep a straight line from heels to shoulders. Pull your chest to the bar.'],
    [/(?:lat |cable lat )?pull ?downs?/, 'lat', 'High pulley', 'Reach|Pull', 'Draw the bar toward your upper chest, then reach up slowly.'],
    [/(?:resistance )?band rows?/, 'bandRow', band, 'Reach|Row', 'Pull the handles toward your ribs. Keep your shoulders down.'],
    [/(?:resistance )?band face pulls?/, 'face', band, 'Reach|Pull', 'Pull the band toward your face with your elbows high and hands apart.'],
    [/(?:resistance )?band pull aparts?/, 'apart', band, 'Reach|Open', 'Stretch the band across your chest with soft elbows. Return slowly.'],
    [/(?:single|one) arm (?:db )?rows?(?: alternating)?/, 'oneRow', 'Dumbbell + bench', 'Extend|Row', 'Brace your free hand on the bench. Pull toward your hip, then switch sides.'],
    [/barbell (?:bent over )?rows?/, 'barRow', 'Barbell', 'Extend|Row', 'Hold your hip hinge and draw the bar toward your lower ribs.'],
    [/(?:db )?(?:bent over )?rows?/, 'row', db, 'Extend|Row', 'Hinge at the hips. Keep your torso steady as you pull toward your ribs.'],
    [/(?:db )?reverse fl(?:y|ies|yes)/, 'reverse', db, 'Hang|Open', 'Hold your hip hinge. Open both arms out to the sides with soft elbows.'],
    [/(?:db )?(?:chest|bench) press(?:es)?/, 'bench', 'Dumbbells + bench', 'Lower|Press', 'Keep your feet planted. Press the weights up over your chest.'],
    [/barbell floor press(?:es)?/, 'barFloor', 'Barbell + floor', 'Lower|Press', 'Let your upper arms touch down gently. Press the bar over your chest.'],
    [/(?:db )?floor press(?:es)?/, 'floor', 'Dumbbells + floor', 'Lower|Press', 'Lower until your upper arms meet the floor. Press straight up.'],
    [/(?:db )?(?:chest )?fl(?:y|ies|yes)/, 'fly', 'Dumbbells + bench', 'Open|Close', 'Keep a slight bend in your elbows. Sweep the weights together over your chest.'],
    [/incline push ups?/, 'incline', 'Stable bench', 'Brace|Lower', 'Place your hands on the bench. Lower your chest and press away.'],
    [/wall push ups?/, 'wall', 'Wall', 'Brace|Lower', 'Lean in as one unit, then press the wall away.'],
    [/(?:narrow|diamond|close grip) push ups?/, 'narrow', body, 'Brace|Lower', 'Bring your hands close together under your chest. Keep your elbows tucked.'],
    [/push ups?/, 'push', body, 'Brace|Lower', 'Lower your chest and hips together. Push the floor away.'],
    [/(?:ez bar|barbell) (?:biceps? )?curls?/, 'barCurl', 'Curl bar', 'Extend|Curl', 'Keep your elbows close to your ribs as you curl the bar.'],
    [/(?:db )?hammer curls?/, 'hammer', db, 'Extend|Curl', 'Keep your palms facing each other and your upper arms still.'],
    [/(?:db )?concentration curls?/, 'concentration', 'Dumbbell + bench', 'Extend|Curl', 'Rest your upper arm against your inner thigh. Curl, then switch arms.'],
    [/(?:db )?(?:biceps? )?curls?/, 'curl', db, 'Extend|Curl', 'Turn your palms forward. Curl without swinging your torso.'],
    [/(?:ez bar )?lying triceps? extensions?/, 'lying', 'Curl bar + bench', 'Bend|Extend', 'Keep your upper arms steady. Straighten your elbows to raise the bar.'],
    [/(?:(?:cable|pulley|rope) )?(?:triceps? )?(?:rope |cable |pulley )?(?:push ?downs?|press ?downs?)/, 'cable', 'High pulley', 'Bend|Press', 'Pin your elbows to your sides. Press the handle toward your thighs.'],
    [/(?:db )?(?:overhead )?triceps? (?:overhead )?extensions?/, 'tri', 'Dumbbell', 'Bend|Extend', 'Point your elbows up. Extend the weight overhead without flaring your ribs.'],
    [/(?:db )?squat to press/, 'thruster', db, 'Squat|Press', 'Hold the weights at your shoulders. Stand tall and press overhead.'],
    [/squats? to reach/, 'reach', body, 'Squat|Reach', 'Sit back, then stand and reach both arms overhead.'],
    [/(?:db )?goblet squats?/, 'goblet', 'Dumbbell', 'Stand|Squat', 'Hold the weight close to your chest. Sit between your hips, then stand.'],
    [/(?:air |bodyweight )?squats?/, 'squat', body, 'Stand|Squat', 'Keep your heels down. Bend your knees and hips together, then stand.'],
    [/(?:db )?split squats?/, 'split', db, 'Stagger|Lower', 'Keep both feet in place. Lower your back knee, then drive up through the front foot.'],
    [/walking lunges?/, 'walking', body, 'Stand|Step forward', 'Step forward and bend both knees. Bring the back foot through to alternate.'],
    [/(?:alternating )?(?:(?:reverse |step back )?lunges?|step backs?)/, 'lunge', body, 'Stand|Step back', 'Step back and lower your rear knee. Push through the front foot to return.'],
    [/(?:db )?(?:romanian deadlifts?|rdls?)/, 'hinge', db, 'Stand|Hinge', 'Soften your knees. Send your hips back with the weights close to your legs.'],
    [/(?:weighted |db )?calf raises?/, 'calf', 'Optional dumbbells', 'Stand|Rise', 'Rise onto the balls of your feet. Lower your heels slowly.'],
    [/glute bridges?/, 'bridge', mat, 'Set|Lift', 'Press through your feet. Raise your hips until shoulders, hips and knees line up.'],
    [/(?:standing )?(?:db )?(?:shoulder|military|overhead) press(?:es)?/, 'overhead', db, 'Rack|Press', 'Keep your ribs down. Press the weights from shoulder height to overhead.'],
    [/(?:db )?lateral raises?/, 'lateral', db, 'Lower|Lift', 'Lead with your elbows. Raise the weights out to shoulder height.'],
    [/(?:db )?front raises?/, 'front', db, 'Lower|Lift', 'Raise the weights in front of you to shoulder height. Lower slowly.'],
    [/side planks?/, 'side', mat, 'Hold', 'Stack your feet and place your elbow under your shoulder. Lift your hips.'],
    [/(?:forearm )?planks?/, 'plank', mat, 'Hold', 'Place your elbows under your shoulders. Keep your hips level and breathe.'],
    [/dead bugs?/, 'bug', mat, 'Set|Extend', 'Lower the opposite arm and leg together. Return and switch sides.'],
    [/bird dogs?/, 'bird', mat, 'Set|Reach', 'Reach the opposite arm and leg away from each other. Keep your hips level.'],
    [/hollow (?:body )?holds?/, 'hollow', mat, 'Hold', 'Lift your shoulders and legs. Keep your lower back against the floor.'],
    [/russian twists?/, 'twist', mat, 'Left|Right', 'Lean back slightly. Turn your chest and hands together from side to side.'],
    [/mountain climbers?/, 'climb', mat, 'Brace|Drive', 'Stack shoulders over wrists. Alternate driving one knee toward your chest.'],
    [/jumping jacks?/, 'jack', body, 'Stand|Jump out', 'Jump your feet apart as you raise both arms. Land softly and repeat.'],
    [/step jacks?/, 'stepJack', body, 'Stand|Step out', 'Step one foot out as you lift your arms. Return and alternate sides.'],
    [/burpees?/, 'burpee', body, 'Crouch|Plank|Rise', 'Plant your hands, step or jump back to plank, bring your feet in and stand.'],
    [/step ups?/, 'step', 'Stable step', 'Plant|Step up', 'Plant your whole foot on the step. Stand up on that leg, then lower gently.'],
    [/shadow boxing/, 'box', body, 'Guard|Punch', 'Keep one hand up as you punch with the other. Return to guard and alternate.'],
    [/fast feet/, 'feet', body, 'Left|Right', 'Bend your knees slightly and alternate short, quick steps under your hips.'],
    [/(?:standing |low impact |marching )?(?:high knees|knee raises?)/, 'knees', body, 'Left|Right', 'Lift one knee toward hip height as the opposite arm comes forward. Alternate.'],
    [/(?:fast |easy )?march(?:ing)?(?: in place)?/, 'march', body, 'Left|Right', 'Alternate knee lifts and opposite arm swings. Keep one foot planted.']
  ].map(([pattern,key,gear,steps,cue]) => ({
    pattern:new RegExp('^(?:'+pattern.source+')$'), key, gear, steps:steps.split('|'), cue
  }));

  function lookup(name, block='') {
    const text = String(name || '').toLowerCase().replace(/[-–—_]/g,' ')
      .replace(/\bdumbbells?\b/g,'db').replace(/\b(push|pull|chin)ups?\b/g,'$1 up')
      .replace(/\s*\((?:alternating|each side|per side|each arm)\)$/,'')
      .replace(/\s+/g,' ').trim();
    const base = text.replace(/\s*\(\d+(?:\s+\d+)? reps?\)$/, '')
      .replace(/\s*·\s*set \d+\/\d+$/, '');
    const resolved = base==='db press' && /\bchest\b/i.test(block) ? 'db chest press' : base;
    return entries.find(entry => entry.pattern.test(resolved));
  }

  // Articulated vector figure. Joint coordinates stay in one plane per view.
  const ink='#162335', skin='#ec9a69', shade='#be6145', light='#ffbd88';
  const lime='#c4f744', green='#85ba22', cloth='#304663', white='#f8fbff';
  const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
  const line=(d,c=ink,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const group=(transform,art)=>`<g transform="${transform}">${art}</g>`;
  const at=([x,y],art,angle=0)=>group(`translate(${x} ${y}) rotate(${angle})`,art);
  const add=([x,y],a,b)=>[x+a,y+b];
  const angle=([x,y],[u,v])=>Math.atan2(x-u,v-y)*180/Math.PI;
  const length=([x,y],[u,v])=>Math.hypot(x-u,y-v);
  const limb=(a,b,size,art)=>at(a,group(`scale(1 ${length(a,b)/size})`,art),angle(a,b));
  const mirror=(dir,art)=>group(`scale(${dir} 1)`,art);
  const shadow=art=>`<g style="filter:brightness(.79)">${art}</g>`;

  function head(front) {
    const neck=path('M-6 -18L6 -18L8 0Q1 7 -8 0Z',shade);
    if(front) return neck+
      path('M-10 -23Q-10 -35 0 -35Q11 -35 10 -22L12 -23L10 -16L8 -16Q6 -9 0 -8Q-6 -9 -8 -16L-10 -16L-12 -23Z',skin)+
      path('M-7 -21L-4 -14L2 -11L7 -16Q6 -8 0 -8Q-6 -9 -7 -14Z',shade)+
      path('M-10 -21L-12 -30L-9 -36L-5 -36Q4 -41 11 -35L10 -32L12 -31L10 -22L8 -20L7 -28Q0 -25 -7 -28L-8 -21Z',ink)+
      path('M-9 -31Q-4 -38 7 -35L0 -34Z',cloth)+line('M-6 -22l3 1M3 -21l3 -1',ink,1.4);
    return neck+
      path('M-7 -14L-9 -27L-3 -34L10 -32L13 -25L12 -22L15 -18L12 -17L11 -11Q10 -8 4 -10L-2 -12L-3 -7Z',skin)+
      path('M1 -18Q4 -14 12 -15L11 -10Q5 -8 -1 -13Z',shade)+
      path('M-7 -11L-11 -23Q-14 -35 -4 -36Q4 -41 15 -35L12 -33L15 -32Q12 -27 4 -28L3 -21L0 -22L-3 -14Z',ink)+
      path('M-9 -26Q-10 -35 8 -36L-2 -33Z',cloth)+
      path('M1 -17Q-5 -18 -3 -23Q1 -25 1 -21Z',light)+line('M8 -22l3 -1',ink,1.4);
  }

  function torso(hip,shoulder,front) {
    const jersey=front?
      path('M-8 -5L-20 0Q-21 14 -16 22L-13 40L-15 53Q-1 58 15 53L13 40L17 22Q22 9 20 0L8 -5Q0 6 -8 -5Z',lime)+
      path('M-19 2L-12 16L-1 19L-11 19L-6 36L5 41L-10 39L12 52L-15 53L-13 40Z',green)+
      path('M7 6h8l-3 3H5Z',ink):
      path('M-5 -6Q-19 6 -14 27L-13 39L-16 52Q1 56 12 52L11 38L15 16Q19 4 8 -3L6 2Z',lime)+
      path('M-6 -5Q-17 11 -5 25L6 28L-7 28L3 41L-8 39L11 51L-16 52L-13 39L-15 26Q-18 5 -6 -5Z',green)+
      path('M10 5h5l-1 3H8Z',ink);
    return at(shoulder,head(front),angle(shoulder,hip))+
      limb(shoulder,hip,55,jersey+path('M-14 49L13 50L14 61L-14 61Z',ink));
  }

  function foot(p,turn,dir) {
    return at(p,mirror(dir,
      path('M-5 -9H4L5 2H-5Z',white)+
      path('M-6 -1L-2 0L4 -3L11 2L17 4Q20 5 19 9L-7 9Z',ink)+
      path('M-6 1L3 5L10 3L6 7H-6Z',cloth)+
      line('M-6 8H13L18 7',lime,2.7)+line('M4 2l3 -1M7 4l3 -1',white,1.2)
    ),turn);
  }
  function leg(h,[knee,ankle,turn=0],dir=1) {
    return limb(knee,ankle,42,
      path('M-7 -3Q-12 11 -6 23L-4 42H4L5 22L7 2Z',skin)+
      path('M-7 0Q-11 8 -6 23L-4 38H0L-1 20L-5 16L1 7Z',shade)+
      path('M-5 29L5 30L5 41L-5 41Z',white)+line('M-4 32l8 1',cloth,1.5))+
      limb(h,knee,43,
        path('M-12 4L-7 45Q-3 51 6 47L10 33Q15 15 9 0Z',skin)+
        path('M-11 9L-7 45L1 46L-3 38L7 30Z',shade)+
        path('M-12 -6Q-18 1 -13 17L-12 32L12 29Q15 12 10 -6Z',ink)+
        path('M-10 -5L9 -4L12 25L2 28L6 19L-4 15L6 14Z',cloth)+
        path('M-10 6L-6 27L-9 28Z',lime)) + foot(ankle,turn,dir);
  }
  function weight(p,turn=0,big=false) {
    const r=big?15:10;
    return at(p,group(`scale(${r/10})`,
      path('M-9 -5L-4 -10H5L10 -4V5L4 10H-5L-10 4Z',ink)+
      path('M-7 -4L-4 -8H4L8 -3V4L4 8H-4L-8 3Z',cloth)+
      path('M-6 -4L-3 -7H4L7 -3L-2 -5Z','#6c8297')+line('M-1 0h2',lime,3)
    ),turn);
  }
  function dumbbell(p,turn) {
    return at(p,line('M-11 0H11',ink,4)+[-1,1].map(d=>mirror(d,
      path('M7 -8H13L16 -5V6L13 8H7Z',ink)+path('M9 -6H12V6H9Z',cloth)+line('M14 -4V4',lime,1)
    )).join(''),turn);
  }
  function arm(s,[elbow,hand,object]) {
    const equipment=object==='db'?dumbbell(hand,0):object==='vertical'?dumbbell(hand,90):
      object==='plate'?weight(hand,0,true):object==='end'?weight(hand):'';
    return limb(s,elbow,31,
      path('M-8 -1Q-5 -11 4 -7Q10 -5 8 8Q10 17 6 24L5 33L-5 33L-7 21Q-11 11 -8 -1Z',skin)+
      path('M-8 0Q-7 12 2 10L-4 14L-1 25L5 30L-5 32L-8 19Z',shade)+
      path('M0 -6Q9 -6 6 8L4 1Z',light))+
      limb(elbow,hand,30,
        path('M-6 -1Q-2 -7 5 -2Q9 5 6 13L4 30L-3 30L-6 16Z',skin)+
        path('M-6 -1L-6 16L-3 30H0L-1 15L3 9Z',shade)+
        path('M-5 21L5 22L4 26L-4 25Z',ink))+
      (object==='palm'?at(hand,path('M-5 -3L3 -3L6 0L15 2L16 5H-5Z',skin)):
        at(hand,path('M-5 -4L3 -6L6 -1L4 5L-5 5Z',skin),angle(elbow,hand)))+equipment;
  }
  const bench=(x,y,w,h)=>at([x,y],line(`M7 3V${h}M${w-7} 3V${h}`,cloth,5)+line(`M0 0h${w}`,ink,10)+line(`M0 -3h${w}`,'#53687d',2));
  const both=([x,y],[u,v],object)=>[ [[-x,y],[-u,v],object], [[x,y],[u,v],object] ];

  function diagram(info,index) {
    const key=info.key, end=index>0;
    // Side profile faces right. Each limb has a middle joint and an endpoint.
    let hip=[0,118], shoulder=[0,63], front=false, floor=214;
    let legs=[[[-5,160],[-10,202]],[[5,161],[9,205]]];
    let arms=[[[-5,94],[1,123]],[[4,94],[10,123]]];
    let back='',top='',view=[-104,20,208,203];
    const faceForward=()=>{
      front=true;
      legs=both([14,161],[18,205]);
      arms=both([25,94],[28,123]);
    };
    const reach=()=>{arms=both([33,35],[39,6]);view=[-112,-12,224,235];};
    const rack=()=>both([44,77],[44,46],'db');
    switch(key) {
      case 'pull': case 'hang': {
        faceForward();
        view=[-123,-30,246,260]; floor=224;
        const up=end?54:0;
        shoulder=[0,65-up]; hip=[0,120-up];
        arms=both([end?39:32,end?38:36],[43,7]);
        legs=both([11,163-up],[9,205-up]);
        back=line('M-76 6H76',ink,6)+line('M-75 4H75','#526478',2);
        if(end) top=line('M-27 6H27',ink,6)+line('M-27 4H27','#526478',2);
        break;
      }
      case 'lat':
        faceForward(); hip=[0,117]; shoulder=[0,62];
        view=[-110,-18,220,205];floor=174;
        legs=both([23,123],[25,165]);
        back=bench(-28,130,56,42);
        arms=end?both([44,90],[48,60]):both([34,35],[48,9]);
        back+=at(arms[1][1],line('M-48 -4V-90',cloth,2));
        top=at(arms[1][1],line('M-105 4L-85 -4H-11L9 4',ink,5));
        break;
      case 'inverted':
        view=[-111,74,222,150];
        shoulder=end?[-54,118]:[-60,166]; hip=end?[-10,150]:[-8,181];
        legs=[[[25,175],[60,202],-76],[[28,177],[65,205],-76]];
        arms=end?[[[-80,114],[-62,93]],[[-78,112],[-58,93]]]:[[[-63,131],[-62,93]],[[-59,131],[-58,93]]];
        back=line('M-75 211V93H-60',cloth,5);
        top=weight([-60,93]);break;
      case 'oneRow': case 'row': case 'barRow':
        hip=[-24,127]; shoulder=[23,98];
        legs=[[[0,162],[-14,202]],[[9,164],[-7,205]]];
        arms=[[[20,129],[18,160],'end'],end?[[-4,114],[10,141],'end']:[[23,129],[23,160],'end']];
        if(key==='oneRow'){
          back=bench(33,166,48,45);arms[0]=[[37,126],[44,157]];
        } else {
          arms[0]=[add(arms[1][0],-9,-3),add(arms[1][1],-9,-3),'end'];
          if(key==='barRow')arms[1][2]='plate';
        }
        view=[-85,52,177,172];break;
      case 'bandRow': case 'face':
        hip=[-32,118];shoulder=[-34,63];
        legs=[[[-44,161],[-50,202]],[[-20,161],[-15,205]]];
        arms=end?(key==='face'?[[[-63,56],[-35,43]],[[-59,60],[-29,45]]]:[[[-59,87],[-30,88]],[[-52,89],[-22,91]]]):
          [[[-6,65],[24,64]],[[-3,68],[27,66]]];
        back=line('M81 28V211',cloth,6)+arms.map(a=>line(`M81 ${key==='face'?43:70}L${a[1]}`,'#3677bc',2.5)).join('');break;
      case 'apart': case 'reverse': case 'lateral': case 'jack': case 'stepJack':
        faceForward();
        if(key==='apart'){
          arms=end?both([50,64],[80,63]):both([18,75],[19,61]);
          top=line(`M${arms[0][1]}L${arms[1][1]}`,'#3267ad',4);
        } else if(key==='reverse'){
          hip=[0,129]; shoulder=[0,105];legs=both([21,164],[24,205]);
          top=at(shoulder,path('M-11 -17 Q-17 -40 0 -38 Q17 -39 11 -18 L1 -11Z',ink)+path('M-10 -26Q-8 -39 7 -34L-3 -31Z',cloth));
          arms=end?both([50,104],[79,110],'end'):both([21,135],[17,165],'end');
          view=[-100,53,200,170];
        } else if(key==='lateral'){
          arms=end?both([50,63],[80,66],'end'):both([26,93],[32,123],'end');
        } else if(end) {
          view=[-111,-1,222,224];arms=both([35,35],[14,11]);
          legs=both([33,161],[55,205]); if(key==='stepJack')legs[0]=[[-11,161],[-11,205]];
        }
        break;
      case 'overhead': case 'thruster':
        faceForward();view=[-113,-12,226,235];
        if(end){reach();arms.forEach(a=>a[2]='db');}
        else if(key==='thruster'){
          hip=[0,162];shoulder=[0,107];legs=both([36,164],[34,205]);arms=both([33,130],[35,99],'db');
        }else arms=rack();
        break;
      case 'front': case 'curl': case 'hammer': case 'barCurl': case 'concentration':
      case 'cable': case 'tri': {
        if(key==='tri'){
          view=[-114,-14,228,237];
          arms=[[[-12,34],end?[-8,4]:[-33,56]],[[-8,33],end?[-5,3]:[-29,54],'vertical']];
          break;
        }
        let elbow=[3,94],hand=end?[22,70]:[10,124],object=key==='hammer'?'vertical':'end';
        if(key==='front'&&end){elbow=[31,66];hand=[61,63];}
        if(key==='barCurl'){object='plate';hand=add(hand,7,0);}
        if(key==='concentration'){
          back=bench(-70,171,56,40);
          hip=[-30,158];shoulder=[-10,107];
          legs=[[[6,160],[9,202]],[[11,163],[25,205]]];
          elbow=[-2,138];hand=end?[22,120]:[3,169];view=[-87,51,174,172];
        }
        if(key==='cable'){
          view=[-110,4,220,219];hand=end?[19,120]:[32,83];object=null;
          back=line('M73 211V21H56',cloth,6)+line(`M56 21L${hand}`,ink,2.5);
          top=weight([56,21])+at(hand,line('M-6 -2L6 2',ink,5));
        }
        arms=[[add(elbow,-7,-3),add(hand,-8,-3),object],[elbow,hand,object]];
        if(key==='concentration') arms[0]=[[-30,134],[-10,154]];
        break;
      }
      case 'squat': case 'goblet': case 'reach': case 'hinge':
        if((key==='reach')!==end){
          hip=[-26,156];shoulder=[-2,107];legs=[[[11,161],[-5,202]],[[18,164],[3,205]]];
          if(key==='hinge'){
            hip=[-24,124];shoulder=[21,93]; legs=[[[-6,161],[-12,202]],[[2,162],[-4,205]]];
          }
        }
        arms=[[add(shoulder,27,3),add(shoulder,56,0)],[add(shoulder,31,7),add(shoulder,60,4)]];
        if(key==='reach'){
          view=[-110,-11,220,234];if(end)arms=[[[-10,33],[-12,3]],[[13,34],[15,4]]];
        }
        if(key==='goblet')arms=[[add(shoulder,8,28),add(shoulder,22,6)],[add(shoulder,12,29),add(shoulder,25,3),'vertical']];
        if(key==='hinge')arms=[[add(shoulder,-6,31),add(shoulder,-8,61),'end'],[add(shoulder,1,31),add(shoulder,1,61),'end']];
        break;
      case 'lunge': case 'walking': case 'split':
        if(end){
          hip=[0,158]; shoulder=[7,104];legs=[[[-14,198],[-52,188],62],[[43,163],[43,205]]];
        }else if(key==='split'){
          hip=[0,129];shoulder=[0,74];legs=[[[-17,168],[-52,188],62],[[27,165],[43,205]]];
        }else if(key==='walking'){
          hip=[-42,118];shoulder=[-42,63];legs=[[[-47,161],[-52,202]],[[-37,161],[-34,205]]];
        }else{
          hip=[34,118];shoulder=[34,63];legs=[[[30,161],[27,202]],[[39,161],[43,205]]];
        }
        arms=key==='split'?[[add(shoulder,-3,30),add(shoulder,-4,60),'end'],[add(shoulder,5,31),add(shoulder,7,61),'end']]:
          [[add(shoulder,4,31),add(shoulder,23,9)],[add(shoulder,11,30),add(shoulder,26,6)]];
        break;
      case 'calf':
        if(end){
          hip=[7,109];shoulder=[7,54];legs=[[[1,151],[-4,193],45],[[12,152],[15,196],45]];
        }
        arms=[[add(shoulder,-4,31),add(shoulder,-6,61),'end'],[add(shoulder,4,31),add(shoulder,6,61),'end']];
        break;
      case 'step':
        back=bench(8,176,62,35);
        hip=end?[15,75]:[-20,118];shoulder=add(hip,0,-55);
        view=[-119,-26,238,249];
        legs=end?[[[-2,115],[-21,152],15],[[18,118],[19,162]]]:[[[-25,161],[-30,205]],[[23,121],[17,162]]];
        arms=[[add(shoulder,-16,26),add(shoulder,8,44)],[add(shoulder,19,24),add(shoulder,37,2)]];
        break;
      case 'plank': case 'push': case 'narrow': case 'climb': case 'incline': case 'wall': case 'bird': case 'burpee':
        view=[-115,72,230,151];
        shoulder=[47,148];hip=[-5,165];
        legs=[[[-46,174],[-86,185],67],[[-44,178],[-84,190],67]];
        arms=[[[41,178],[42,205]],[[49,179],[50,209]]];
        if(key==='plank'){
          shoulder=[42,175];hip=[-12,181];
          legs=[[[-52,184],[-93,188],62],[[-54,186],[-95,193],62]];
          arms=[[[39,204],[69,204]],[[43,208],[73,208]]];
        }else if(key==='bird'){
          hip=[-19,148];shoulder=[36,148];
          legs=[[[-22,196],[-63,198],44],end?[[-62,148],[-104,149],15]:[[-17,201],[-60,202],32]];
          if(end)arms[0]=[[67,148],[97,148]];
          view=[-115,98,230,126];
        }else if(key==='wall'){
          shoulder=end?[30,94]:[-1,73];hip=end?[0,139]:[-22,124];
          legs=[[[-30,170],[-56,203]],[[-25,172],[-51,205]]];
          arms=end?[[[24,121],[58,92]],[[27,124],[58,96]]]:[[[28,80],[58,92]],[[29,84],[58,96]]];
          view=[-96,25,192,198];back=line('M66 210V36',cloth,5);
        }else if(key==='incline'){
          back=bench(17,162,71,49);shoulder=end?[28,128]:[17,100];hip=end?[-17,153]:[-21,136];
          legs=[[[-53,171],[-87,188],67],[[-50,171],[-84,192],67]];
          arms=end?[[[8,149],[36,152]],[[12,152],[42,153]]]:[[[26,126],[36,151]],[[30,127],[42,153]]];
          view=[-110,52,220,171];
        }else if(key==='burpee'){
          view=[-119,-10,238,233];
          if(!index){
            hip=[-31,165];shoulder=[14,140];legs=[[[5,149],[-21,202]],[[8,156],[-16,205]]];
            arms=[[[21,172],[21,205]],[[29,173],[30,209]]];
          }else if(index===2){
            hip=[0,118];shoulder=[0,63];legs=both([6,161],[9,205]);arms=both([14,35],[20,6]);
          }
        }else if(key==='climb'){
          if(end)legs[1]=[[31,190],[-11,200],28];
        }else{
          if(end){
            shoulder=[49,184];hip=[-5,187];legs=[[[-45,187],[-86,189],67],[[-47,189],[-88,192],67]];
            arms=[[[20,192],[44,205]],[[22,196],[51,209]]];
          }
          if(key==='narrow'){
            arms[0]=[add(arms[1][0],-3,-4),add(arms[1][1],-2,-2)];
            top=at([0,103],[-1,1].map(d=>mirror(d,path('M4 10L5 5L0 3L0 1L5 2L1 -7L3 -8L8 -2L7 -10L9 -10L12 -2L12 -8L14 -8L16 1L15 10Z',shade))).join(''));
          }
        }
        if(key!=='wall' && key!=='plank' && !(key==='burpee'&&index===2)){
          for(const a of arms)if(a[1][1]>150)a[2]='palm';
        }
        break;
      case 'side':
        front=true;view=[-116,65,232,158];
        shoulder=[44,157];hip=[-9,170]; legs=[[[-52,174],[-94,181],90],[[-48,188],[-89,196],90]];
        arms=[[[40,108],[40,79]],[[49,209],[80,209],'palm']];break;
      case 'bridge': case 'bug': case 'hollow': case 'bench': case 'floor': case 'barFloor': case 'lying': case 'fly': {
        const raised=['bench','lying','fly'].includes(key), y=raised?157:200;
        view=[-115,raised?71:106,230,raised?152:117];
        if(raised)back=bench(-94,176,115,35);
        shoulder=[-60,y];hip=[-5,y];
        legs=raised?[[[34,162],[40,202]],[[38,165],[45,205]]]:[[[19,163],[48,202]],[[24,167],[54,205]]];
        if(key==='bridge'){
          if(end){hip=[-13,175];legs=[[[24,156],[48,202]],[[28,158],[54,205]]];}
          arms=[[[-30,201],[0,203]],[[-29,207],[1,208]]];
        }else if(key==='bug'||key==='hollow'){
          view=[-133,97,248,126];
          legs=[[[0,157],[42,157],-90],[[4,159],[46,159],-90]];
          arms=[[[-62,169],[-62,139]],[[-55,169],[-55,139]]];
          if(end||key==='hollow'){
            legs[1]=[[37,187],[78,174],-26];arms[0]=[[-90,190],[-119,181]];
          }
          if(key==='hollow'){
            shoulder=[-54,180];arms=[[[-81,165],[-107,151]],[[-78,160],[-103,144]]];
            legs[0]=[[33,184],[74,170],-26];
          }
        }else if(key==='lying'){
          arms=[[[-70,128],end?[-70,98]:[-98,135],'end'],[[-64,126],end?[-64,96]:[-93,136],'plate']];
        }else{
          const obj=key==='barFloor'?'plate':'end';
          arms=end?[[[-65,y-30],[-64,y-61],'end'],[[-55,y-31],[-54,y-62],obj]]:
            [[[-65,y+3],[-65,y-27],'end'],[[-49,y+7],[-49,y-23],obj]];
          if(key==='fly'){
            // View from the head of the bench to make the arm arc visible.
            view=[-103,56,206,142];floor=187;
            back=bench(-18,153,36,30)+line('M-40 178L-28 116H28L40 178',skin,13)+line('M-31 124L-26 112H26L31 124',ink,18)+foot([-40,178],0,-1)+foot([40,178],0,1);
            hip=[0,102]; shoulder=[0,133];front=true;legs=[];
            arms=end?both([14,102],[9,72],'end'):both([50,133],[79,127],'end');
          }
        }
        break;
      }
      case 'twist':
        view=[-87,83,174,140];front=true;hip=[0,195];shoulder=[end?10:-10,145];
        legs=both([20,162],[30,205]);
        arms=end?[[[0,169],[29,181]],[[52,165],[34,181]]]:[[[-52,165],[-34,181]],[[0,169],[-29,181]]];break;
      case 'knees': case 'march': case 'feet': case 'box': {
        if(key==='box'){
          legs=[[[-17,160],[-41,202]],[[26,158],[39,205]]];
          arms=[[[-12,90],[11,68]],end?[[31,60],[61,56]]:[[21,81],[24,52]]];
        }else if(key==='feet'){
          faceForward();hip=[0,127];shoulder=[0,72];
          legs=both([19,164],[24,205]);legs[index][1][1]-=13;
          arms=both([34,98],[23,76]);
        }else{
          const high=key==='knees';
          legs=[[[1,161],[-3,205]],[high?[41,124]:[32,147],high?[36,166]:[17,186],12]];
          arms=[[[20,86],[38,62]],[[-22,85],[4,104]]];
          if(end){legs.reverse();arms.reverse();}
        }
        break;
      }
    }
    const hips=key==='side'?[add(hip,-2,-8),add(hip,2,8)]:front?[add(hip,-9,0),add(hip,9,0)]:[hip,hip];
    const sockets=key==='side'?[add(shoulder,-4,-18),add(shoulder,4,18)]:front?[add(shoulder,-19,0),add(shoulder,19,0)]:[add(shoulder,-3,-2),shoulder];
    const farLeg=legs.length?leg(hips[0],legs[0],front&&key!=='side'?-1:1):'';
    const nearLeg=legs.length?leg(hips[1],legs[1]):'';
    const farArm=arm(sockets[0],arms[0]);
    const chest=key==='fly'?at(shoulder,
      path('M-18 -21H18L24 5L-24 5Z',lime)+path('M-15 -4Q0 -13 15 -4L13 7H-13Z',green)+
      group('translate(0 20) scale(.9 .65)',head(true))):torso(hip,shoulder,front);
    const person=(front?farLeg:shadow(farLeg+farArm))+chest+nearLeg+
      (front?farArm:'')+arm(sockets[1],arms[1]);
    return `<svg aria-hidden="true" viewBox="${view.join(' ')}" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="0" cy="${floor}" rx="${view[2]*.4}" ry="4" fill="#233946" opacity=".14"/>
      ${back}${person}${top}</svg>`;
  }
  return {lookup, diagram};
})();
