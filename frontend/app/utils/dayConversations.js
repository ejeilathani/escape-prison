/* ---------- conversations per day (day1 -> day4) ----------
   night     = الليل اللي قبل صباح هاد اليوم (اللعبة بتبدأ بليل، فـ night1 قبل day1)
   day_talks = حوارات مرحلة النهار
   القيم = مفاتيح من DIALOGUES (public/data/dialogues.json)
   الفاضي = لسا ما تأكدت منه
   ------------------------------------------------------------------ */
export const DAY_CONVERSATIONS = [
  { day: 1, night: ['intro', 'night1'], day_talks: ['morning1'] },
  { day: 2, night: ['night2'],          day_talks: [] },
  { day: 3, night: [],                  day_talks: [] },
  { day: 4, night: [],                  day_talks: [] },
];

/* ---------- غير مربوطة بيوم بعد (للتأكد منها) ----------
   mission A, morning2, mission B, mission C, night3, morning3,
   morning4, final mission, back_to_kid, finishDeal, escape,
   police, police_action, police_workshop, police_after_leave
   ------------------------------------------------------------------ */
