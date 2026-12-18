/* ---------- conversations per day (day1 -> day5) ----------
   night     = الليل اللي قبل صباح هاد اليوم (اللعبة بتبدأ بليل، فـ night1 قبل day1)
   day_talks = حوارات مرحلة النهار
   القيم = مفاتيح من DIALOGUES (public/data/dialogues.json)

   هاد الترتيب هو اللي بيشغّل اللعبة:
   - الليل: لما يبدأ ليل رقم N بتشتغل حوارات DAY_CONVERSATIONS[N].night (من night2 وطالع).
   - النهار: كل NPC بيفتح حواره من اليوم المكتوب فيه day_talks (شوف TALK_KEY تحت).
     مثلاً لو نقلت 'mission C' ليوم 3 بيصير الـ NPC تبعه ما بيحكي إلا من اليوم 3.
   ------------------------------------------------------------------ */
export const DAY_CONVERSATIONS = [
  { day: 1, night: ['intro', 'night1'], day_talks: ['morning1' , 'mission A'] },
  { day: 2, night: ['night2'],          day_talks: ['morning2' , 'talk_to_kid', 'mission C'] },
  { day: 3, night: ['night3'],                  day_talks: ['morning3' , 'mission B' , 'back_to_kid'] },
  { day: 4, night: ['night4'],                  day_talks: ['morning4' , "final mission"] },
  { day : 5 , night : ['escape']}
];

/* ---------- غير مربوطة بيوم (بتنفتح بحدث مش بيوم) ---------- */
export const RANDOM_COVERSATIONS = [
   "finishDeal" ,
   "escape",
   "leavewithoutcheckfriend",
   "unknown C answers",
   "police",
    "police_action" ,
    "police_workshop",
    "police_after_leave"
]

/* ---------- اسم الـ NPC في الكود -> مفتاح الحوار في day_talks ----------
   (الأسماء الشمال هي اللي بتنقال لـ talk(...) في Play/page.jsx و useVRGameLoop) */
export const TALK_KEY = {
  morning:      'morning1',      // الـ cellmate + الـ dealer أول صباح
  missionA:     'mission A',     // unknown A
  kid:          'morning2',      // الولد بيطلب مساعدة (بيقبل mission B)
  missionC:     'mission C',     // unknown C (smooth wood)
  cellmateDay3: 'morning3',      // الـ cellmate قبل مشكلة الـ corner gang
  gang:         'mission B',     // corner gang
  kidThanks:    'back_to_kid',   // الولد بعد ما تفوز
  morning4:     'morning4',      // الـ dealer بيحكي عن الـ cook
  missionFinal: 'final mission', // الـ cook
};

/* أول يوم بيفتح فيه هاد الحوار (null = مش مربوط بيوم) */
export const dayOfTalk = (talkId) => {
  const key = TALK_KEY[talkId];
  const row = DAY_CONVERSATIONS.find((d) => (d.day_talks ?? []).includes(key));
  return row ? row.day : null;
};

/* هل هاد الـ NPC بيحكي في اليوم الحالي؟ (من يوم الحوار وطالع، عشان ما يضيع على اللاعب لو فاته) */
export const talkOpen = (talkId, day) => {
  const d = dayOfTalk(talkId);
  return d === null || day >= d;
};

/* مفاتيح حوارات الليل لليل رقم n */
export const nightKeys = (n) => DAY_CONVERSATIONS.find((d) => d.day === n)?.night ?? [];

/* ---------------------------------------------------------------------------
   MISSION_CONFIG - مكان واحد لكل mission (وكل خطوة بتظهر بالـ HUD)

   label  : الاسم اللي بيظهر بالـ HUD
   text   : شو لازم يعمل اللاعب (فاضي = بيظهر الاسم بس)
   cost   : شو بيدفع اللاعب (يتشال من الـ inventory) -- id من ITEMS في utils/dealer/page.js
   give   : شو بياخد اللاعب لما يخلص الـ mission
              { id: 'tobacco', qty: 1 }                      -> غرض ثابت
              { oneOf: ['razor','wood','tobacco'], qty: 1 }   -> واحد عشوائي من القائمة
   next   : شو يظهر بالـ HUD بعد ما يخلص (لو الـ mission اللي بعده خلصان أصلاً بيتخطاه للي بعده)

   اليوم اللي بتنفتح فيه الـ mission مش هون، هو من DAY_CONVERSATIONS فوق.
   --------------------------------------------------------------------------- */
export const MISSION_CONFIG = {
  night1:   { label: 'Night 1',   text: '' },
  
  missionA: {
    label: 'Mission A',
    text: '',
    give: [{ id: 'tobacco', qty: 2 }],
    next: 'talk_to_kid',
  },

  night2: { label: 'Night 2', text: '' },

  talk_to_kid: { label: 'Talk to Kid', text: '', next: 'missionC' }, 

  missionC: {
    label: 'Mission C',
    text: '',
    cost: [{ id: 'wood', qty: 3 }],
    give: [{ id: 'razor', qty: 3 }],
    next: 'missionB',
  },

night3: { label: 'Night 3', text: '' },

    missionB: {
    label: 'Mission B',
    text: '',
    give: [{ oneOf: ['razor', 'wood', 'tobacco'], qty: 1 }],
    next: 'back_to_kid',
  },

   back_to_kid: { label: 'Back to Kid', text: '', next: 'missionFinal' },

  night4: { label: 'Night 4', text: '' },

morning4: { label: 'Talk to Dealer', text: '' },

  missionFinal: {
    label: 'Final Mission',
    text: '',
    cost: [{ id: 'wood', qty: 3 }, { id: 'toothpaste', qty: 3 }, { id: 'tobacco', qty: 2 }],
    give: [{ id: 'map', qty: 1 }],
    next: 'breakBars',
  },

  breakBars: { label: 'Window Bars',      text: '' },
  breakRock: { label: 'Spotlight & Rock', text: '' },
  escape:    { label: 'Escape',           text: '' },
};
