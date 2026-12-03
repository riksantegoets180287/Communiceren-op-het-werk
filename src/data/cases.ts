export type AnswerPoints = -1 | 1 | 3;
export type CaseChannel = 'whatsapp' | 'email';

export interface StepOption {
  id: string;
  label: 'A' | 'B' | 'C';
  text: string;
  points: AnswerPoints;
  feedbackTitle: string;
  feedbackText: string;
}

export interface ConversationStep {
  stepNumber: number;
  incomingTime: string;
  replyTime: string;
  incomingText: string;
  emailSubject?: string;
  options: StepOption[];
}

export interface WorkplaceCase {
  id: number;
  channel: CaseChannel;
  title: string;
  shortTitle: string;
  setting: string;
  contactName: string;
  contactRole: string;
  contactInitials: string;
  contactEmail?: string;
  studentEmailPlaceholder?: string;
  emailDate?: string;
  emailSubject?: string;
  introNote: string;
  steps: ConversationStep[];
}

export interface StudentInfo {
  naam: string;
  klas: string;
}

export interface StepAnswerRecord {
  caseId: number;
  stepNumber: number;
  optionId: string;
  optionLabel: 'A' | 'B' | 'C';
  optionText: string;
  points: AnswerPoints;
  percentage: number;
  feedbackTitle: string;
  feedbackText: string;
  replyTime: string;
}

export interface CaseResultSummary {
  caseId: number;
  caseTitle: string;
  channel: CaseChannel;
  totalPoints: number;
  maxPoints: number;
  answerCount: number;
  rawPercentage: number;
  roundedPercentage: number;
  isPassed: boolean;
  positiveFeedback: string;
  answers: StepAnswerRecord[];
}

export interface ExerciseResultSummary {
  totalPoints: number;
  maxPoints: number;
  totalAnswers: number;
  rawPercentage: number;
  roundedPercentage: number;
  isPassed: boolean;
  verdictLabel: 'Voldoende' | 'Nog niet voldoende';
  friendlyExplanation: string;
  pdfFeedback: string;
  caseSummaries: CaseResultSummary[];
}

export const PASS_THRESHOLD_PERCENTAGE = 80;

export const YOUTUBE_VIDEO_ID = 'jaALVdKlMt4';
export const YOUTUBE_WATCH_URL = `https://www.youtube.com/watch?v=${YOUTUBE_VIDEO_ID}`;
export const YOUTUBE_EMBED_URL = `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}?rel=0&modestbranding=1`;

export function pointsToPercentage(points: AnswerPoints): number {
  switch (points) {
    case 3:
      return 100;
    case 1:
      return 79;
    case -1:
      return 0;
  }
}

export function formatPointsLabel(points: number): string {
  const prefix = points > 0 ? '+' : '';
  const unit = Math.abs(points) === 1 ? 'punt' : 'punten';
  return `${prefix}${points} ${unit}`;
}

export function formatTotalPointsLabel(points: number): string {
  const unit = Math.abs(points) === 1 ? 'punt' : 'punten';
  return `${points} ${unit}`;
}

export function formatDutchDate(date: Date): string {
  return new Intl.DateTimeFormat('nl-NL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function personalizeText(text: string, studentName: string): string {
  const trimmed = studentName.trim();
  const displayName = trimmed.length > 0 ? trimmed : 'jouw naam';
  return text.replace(/\[jouw naam\]/g, displayName);
}

export function buildStudentEmailAddress(studentName: string): string {
  const slug = studentName
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
  return `${slug || 'student'}@stagebedrijf.nl`;
}

export function calculateCaseSummary(
  workplaceCase: WorkplaceCase,
  answers: StepAnswerRecord[],
): CaseResultSummary {
  const count = answers.length || 1;
  const totalPoints = answers.reduce((sum, item) => sum + item.points, 0);
  const maxPoints = workplaceCase.steps.length * 3;
  const totalPercentage = answers.reduce((sum, item) => sum + item.percentage, 0);
  const rawPercentage = totalPercentage / count;
  const roundedPercentage = Math.round(rawPercentage);
  const isPassed = rawPercentage >= PASS_THRESHOLD_PERCENTAGE;

  let positiveFeedback: string;
  if (workplaceCase.id === 6) {
    if (rawPercentage >= 95) {
      positiveFeedback =
        'Goed gedaan! Je gaat zorgvuldig om met gegevens en foto’s van collega’s en je helpt vriendelijk mee om een veilige oplossing te vinden.';
    } else if (isPassed) {
      positiveFeedback =
        'Netjes gewerkt! Je deelt gegevens van een collega niet zomaar en je denkt mee over een veilige manier om contact op te nemen.';
    } else {
      positiveFeedback =
        'Goed dat je deze casus hebt geoefend. Onthoud: een telefoonnummer of herkenbare foto deel je niet zomaar. Controleer altijd eerst wat veilig en gepast is.';
    }
  } else if (rawPercentage >= 95) {
    positiveFeedback =
      'Uitstekend gedaan! Je hield het hele gesprek professioneel, duidelijk en respectvol vol.';
  } else if (isPassed) {
    positiveFeedback =
      'Goed gewerkt! Je kiest over het algemeen precies de juiste toon voor dit gesprek op het werk.';
  } else if (rawPercentage >= 65) {
    positiveFeedback =
      'Je bent op de goede weg. Je reageert vaak vriendelijk, maar let nog net iets beter op duidelijke, nette zinnen zonder te losse taal.';
  } else {
    positiveFeedback =
      'Goed dat je deze casus helemaal hebt afgerond. Je kunt deze casus meteen nog een keer oefenen om een hogere score te halen.';
  }

  return {
    caseId: workplaceCase.id,
    caseTitle: workplaceCase.title,
    channel: workplaceCase.channel,
    totalPoints,
    maxPoints,
    answerCount: answers.length,
    rawPercentage,
    roundedPercentage,
    isPassed,
    positiveFeedback,
    answers,
  };
}

export function calculateExerciseResult(
  answersByCase: Record<number, StepAnswerRecord[]>,
): ExerciseResultSummary {
  const caseSummaries = WORKPLACE_CASES.map((c) =>
    calculateCaseSummary(c, answersByCase[c.id] ?? []),
  );

  const allAnswers = caseSummaries.flatMap((summary) => summary.answers);
  const count = allAnswers.length || 1;
  const totalPoints = allAnswers.reduce((sum, item) => sum + item.points, 0);
  const maxPoints = WORKPLACE_CASES.reduce(
    (sum, c) => sum + c.steps.length * 3,
    0,
  );
  const totalPercentage = allAnswers.reduce(
    (sum, item) => sum + item.percentage,
    0,
  );
  const rawPercentage = totalPercentage / count;
  const roundedPercentage = Math.round(rawPercentage);
  // Voldoende of onvoldoende wordt strikt bepaald op het onafgeronde percentage.
  const isPassed = rawPercentage >= PASS_THRESHOLD_PERCENTAGE;

  const verdictLabel: 'Voldoende' | 'Nog niet voldoende' = isPassed
    ? 'Voldoende'
    : 'Nog niet voldoende';

  const friendlyExplanation = isPassed
    ? 'Goed gedaan! Je hebt de oefening met voldoende resultaat afgerond.'
    : 'Je bent klaar met de oefening. Je kunt de casussen opnieuw oefenen om je score te verbeteren.';

  let pdfFeedback: string;
  if (rawPercentage >= 95) {
    pdfFeedback =
      'Uitstekend resultaat! Je communiceert duidelijk en beleefd in chatberichten en e-mails, en je gaat veilig om met gegevens van collega’s.';
  } else if (isPassed) {
    pdfFeedback =
      'Mooi werk! Je laat in de chatgesprekken en e-mails zien dat je professioneel, duidelijk en zorgvuldig communiceert op het werk.';
  } else if (rawPercentage >= 65) {
    pdfFeedback =
      'Je bent al goed op weg! Je toon is vaak vriendelijk, maar let bij berichten aan je leidinggevende, e-mails en gegevens van collega’s nog iets scherper op een nette en veilige reactie.';
  } else {
    pdfFeedback =
      'Goed dat je alle zes de casussen hebt afgerond. Bekijk het uitlegfilmpje gerust nog eens en oefen de casussen opnieuw om je score boven de 80% te brengen.';
  }

  return {
    totalPoints,
    maxPoints,
    totalAnswers: allAnswers.length,
    rawPercentage,
    roundedPercentage,
    isPassed,
    verdictLabel,
    friendlyExplanation,
    pdfFeedback,
    caseSummaries,
  };
}

export const WORKPLACE_CASES: WorkplaceCase[] = [
  // =========================================================================
  // CASUS 1 — WHATSAPP (10 berichten / 10 antwoordmomenten)
  // =========================================================================
  {
    id: 1,
    channel: 'whatsapp',
    title: 'Ziekmelden bij je leidinggevende',
    shortTitle: 'Ziekmelden (chat)',
    setting: 'Berichtenapp · Contact met je leidinggevende',
    contactName: 'Meneer Bakker',
    contactRole: 'Leidinggevende',
    contactInitials: 'MB',
    introNote:
      'Je bent vanochtend ziek wakker geworden met koorts. Je hebt contact met je leidinggevende, meneer Bakker.',
    steps: [
      {
        stepNumber: 1,
        incomingTime: '07:45',
        replyTime: '07:46',
        incomingText:
          'Goedemorgen! Ik zag dat je belde. Lukt het vandaag niet om te komen?',
        options: [
          {
            id: 'c1-s1-a',
            label: 'A',
            text: 'Goedemorgen meneer Bakker, ik ben ziek met koorts en kan vandaag niet werken.',
            points: 3,
            feedbackTitle: 'Duidelijk en beleefd gemeld',
            feedbackText:
              'Kort, netjes en direct duidelijk: je begroet je leidinggevende en meldt je ziek.',
          },
          {
            id: 'c1-s1-b',
            label: 'B',
            text: 'Hoi, ik had vanochtend al een beetje hoofdpijn en voel me eigenlijk helemaal niet zo lekker, dus ik blijf vandaag maar even thuis in bed liggen.',
            points: 1,
            feedbackTitle: 'Begrijpelijk, maar wat te losjes',
            feedbackText:
              'Je legt het wel uit, maar tegen je leidinggevende past een nettere begroeting zonder onnodig verhaal.',
          },
          {
            id: 'c1-s1-c',
            label: 'C',
            text: 'Yo ik ben echt kapot ziek vandaag, ik ga het sowieso niet redden om naar werk te komen hoor 🤒',
            points: -1,
            feedbackTitle: 'Te informeel voor je leidinggevende',
            feedbackText:
              'Straattaal zoals “yo” en “kapot ziek” en een emoji passen niet bij een zakelijke ziekmelding.',
          },
        ],
      },
      {
        stepNumber: 2,
        incomingTime: '07:47',
        replyTime: '07:48',
        incomingText:
          'Wat vervelend, beterschap alvast. Heb je vandaag taken die iemand moet overnemen?',
        options: [
          {
            id: 'c1-s2-a',
            label: 'A',
            text: 'Weet ik veel, je kunt zelf toch wel even op de takenlijst op kantoor kijken wie wat moet doen vandaag.',
            points: -1,
            feedbackTitle: 'Te bot en niet meedenkend',
            feedbackText:
              'Met “weet ik veel” kom je ongeïnteresseerd over. Even kort doorgeven wat er staat helpt je team.',
          },
          {
            id: 'c1-s2-b',
            label: 'B',
            text: 'Dank u wel. Ik zou de voorraad bijvullen en de ochtendlevering doen.',
            points: 3,
            feedbackTitle: 'Kort en overzichtelijk',
            feedbackText:
              'Je bedankt beleefd en noemt meteen concreet welke taken overgenomen moeten worden.',
          },
          {
            id: 'c1-s2-c',
            label: 'C',
            text: 'Bedankt hoor! Volgens mij stond ik ergens voor iets in het magazijn of met een levering, maar ik weet het niet precies meer.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar een beetje vaag',
            feedbackText:
              'Je bent aardig, maar een kort en concreet overzicht helpt je leidinggevende beter.',
          },
        ],
      },
      {
        stepNumber: 3,
        incomingTime: '07:49',
        replyTime: '07:50',
        incomingText:
          'Fijn dat je dat zegt. Weet een collega waar de pakbonnen van gisteren liggen?',
        options: [
          {
            id: 'c1-s3-a',
            label: 'A',
            text: 'Ik heb ze gisteren ergens op de balie bij de rest van de papieren gelegd, dus ze zullen daar vast nog wel ergens tussen liggen.',
            points: 1,
            feedbackTitle: 'Redelijk, maar weinig precies',
            feedbackText:
              'Een korte, duidelijke plek voorkomt dat collega’s lang moeten zoeken.',
          },
          {
            id: 'c1-s3-b',
            label: 'B',
            text: 'Geen idee man, ik was gisteren best moe toen ik wegging dus ik heb alles gewoon neergelegd.',
            points: -1,
            feedbackTitle: 'Onprofessioneel taalgebruik',
            feedbackText:
              'Je leidinggevende “man” noemen en slordig antwoorden past niet op het werk.',
          },
          {
            id: 'c1-s3-c',
            label: 'C',
            text: 'Ja, in de blauwe map op de balie. Sam weet die te vinden.',
            points: 3,
            feedbackTitle: 'Helder en behulpzaam',
            feedbackText:
              'Kort en precies: zo kan het team direct verder.',
          },
        ],
      },
      {
        stepNumber: 4,
        incomingTime: '07:51',
        replyTime: '07:52',
        incomingText:
          'Top, dan vraag ik Sam. Had je vanmiddag nog een afspraak met een klant?',
        options: [
          {
            id: 'c1-s4-a',
            label: 'A',
            text: 'Nee, vandaag heb ik geen klantafspraken.',
            points: 3,
            feedbackTitle: 'Kort, duidelijk en netjes',
            feedbackText:
              'Een helder en beleefd antwoord zonder omwegen.',
          },
          {
            id: 'c1-s4-b',
            label: 'B',
            text: 'Nee volgens mij niet hoor, ik kan me in ieder geval niks herinneren over een klant vanmiddag.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar wat twijfelend',
            feedbackText:
              'Een duidelijk en kort antwoord geeft je leidinggevende meer zekerheid.',
          },
          {
            id: 'c1-s4-c',
            label: 'C',
            text: 'Nope helemaal niks gepland vandaag.',
            points: -1,
            feedbackTitle: 'Te informeel',
            feedbackText:
              '“Nope” is geschikt voor vrienden, niet voor je leidinggevende.',
          },
        ],
      },
      {
        stepNumber: 5,
        incomingTime: '07:53',
        replyTime: '07:54',
        incomingText:
          'Mooi. Bevestig je je ziekmelding ook even in het portaal als dat lukt?',
        options: [
          {
            id: 'c1-s5-a',
            label: 'A',
            text: 'Isg 👍 doe ik ooit wel als ik zin heb.',
            points: -1,
            feedbackTitle: 'Afkorting, emoji en ongepaste houding',
            feedbackText:
              '“Isg 👍” en “als ik zin heb” zijn niet professioneel bij werkafspraken.',
          },
          {
            id: 'c1-s5-b',
            label: 'B',
            text: 'Ja, dat regel ik meteen. Bedankt voor de herinnering.',
            points: 3,
            feedbackTitle: 'Netjes en betrouwbaar',
            feedbackText:
              'Je bevestigt de afspraak kort en vriendelijk.',
          },
          {
            id: 'c1-s5-c',
            label: 'C',
            text: 'Oh ja, dat was ik bijna vergeten, dat doe ik later vandaag wel een keertje als ik mijn laptop pak.',
            points: 1,
            feedbackTitle: 'Oké, maar wat vrijblijvend',
            feedbackText:
              'Het klinkt betrouwbaarder als je aangeeft het direct of snel te regelen.',
          },
        ],
      },
      {
        stepNumber: 6,
        incomingTime: '07:55',
        replyTime: '07:56',
        incomingText:
          'Ik heb je dienst voor vandaag vrijgemaakt. Denk je dat morgen alweer lukt?',
        options: [
          {
            id: 'c1-s6-a',
            label: 'A',
            text: 'Misschien wel en misschien ook niet, het hangt er gewoon een beetje vanaf hoe laat ik morgen wakker word en hoe het dan gaat.',
            points: 1,
            feedbackTitle: 'Eerlijk, maar erg losjes',
            feedbackText:
              'Dat je het nog niet zeker weet is logisch, maar houd je antwoord kort en verzorgd.',
          },
          {
            id: 'c1-s6-b',
            label: 'B',
            text: 'Idk bro, dat zie ik morgenochtend vanzelf wel weer.',
            points: -1,
            feedbackTitle: 'Straattaal en afkorting',
            feedbackText:
              'Woorden als “idk” en “bro” horen niet thuis in contact met je baas.',
          },
          {
            id: 'c1-s6-c',
            label: 'C',
            text: 'Dat weet ik nu nog niet door de koorts. Ik kijk hoe ik mij morgen voel.',
            points: 3,
            feedbackTitle: 'Eerlijk en professioneel',
            feedbackText:
              'Helder, rustig en realistisch geformuleerd.',
          },
        ],
      },
      {
        stepNumber: 7,
        incomingTime: '07:57',
        replyTime: '07:58',
        incomingText:
          'Begrijpelijk. Kun je morgen uiterlijk om 08:00 uur laten weten hoe het gaat?',
        options: [
          {
            id: 'c1-s7-a',
            label: 'A',
            text: 'Ja, afgesproken. Ik meld mij morgen vóór 08:00 uur.',
            points: 3,
            feedbackTitle: 'Heldere bevestiging',
            feedbackText:
              'Kort en precies: je bevestigt ook de afgesproken tijd.',
          },
          {
            id: 'c1-s7-b',
            label: 'B',
            text: 'Ja hoor, ik stuur morgenochtend wel even een berichtje zodra ik een beetje bijgekomen ben.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar noem de tijd',
            feedbackText:
              'Het is duidelijker als je de tijd van 08:00 uur kort bevestigt.',
          },
          {
            id: 'c1-s7-c',
            label: 'C',
            text: 'Als ik wakker ben app ik wel ff, ik zet geen wekker als ik ziek ben.',
            points: -1,
            feedbackTitle: 'Niet betrouwbaar voor de planning',
            feedbackText:
              'Je leidinggevende heeft een vaste tijd nodig om de planning te regelen.',
          },
        ],
      },
      {
        stepNumber: 8,
        incomingTime: '07:59',
        replyTime: '08:00',
        incomingText:
          'Fijn. Laat het ook weten als het langer duurt, dan passen we het rooster aan.',
        options: [
          {
            id: 'c1-s8-a',
            label: 'A',
            text: 'Is goed hoor, als ik langer ziek blijf dan laat ik vast nog wel iets van mij horen deze week.',
            points: 1,
            feedbackTitle: 'Redelijk, maar wat vrijblijvend',
            feedbackText:
              'Een korte, duidelijke toezegging komt professioneler over.',
          },
          {
            id: 'c1-s8-b',
            label: 'B',
            text: 'Ja, ik houd u op de hoogte.',
            points: 3,
            feedbackTitle: 'Kort en professioneel',
            feedbackText:
              'Duidelijk, beleefd en zonder overbodige woorden.',
          },
          {
            id: 'c1-s8-c',
            label: 'C',
            text: 'Ja joh komt helemaal goed, geen stress over dat rooster.',
            points: -1,
            feedbackTitle: 'Te nonchalant',
            feedbackText:
              '“Ja joh” en “geen stress” zijn te losjes tegen je leidinggevende.',
          },
        ],
      },
      {
        stepNumber: 9,
        incomingTime: '08:01',
        replyTime: '08:02',
        incomingText:
          'Ik heb verder geen vragen meer. Is er nog iets dat ik vandaag moet weten?',
        options: [
          {
            id: 'c1-s9-a',
            label: 'A',
            text: 'Nee hoor, volgens mij hebben we alles nu wel een beetje besproken voor vandaag.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar kan iets netter',
            feedbackText:
              'Prima inhoudelijk, al klinkt een kortere zakelijke zin nog sterker.',
          },
          {
            id: 'c1-s9-b',
            label: 'B',
            text: 'Nee niks meer, ik leg mijn telefoon nu weg want ik ga weer verder slapen.',
            points: -1,
            feedbackTitle: 'Te abrupt en weinig beleefd',
            feedbackText:
              'Ook als je ziek bent rond je een werkgesprek netjes af.',
          },
          {
            id: 'c1-s9-c',
            label: 'C',
            text: 'Nee, alles is besproken. Bedankt voor het meedenken.',
            points: 3,
            feedbackTitle: 'Professioneel en waarderend',
            feedbackText:
              'Kort, netjes en vriendelijk afgerond.',
          },
        ],
      },
      {
        stepNumber: 10,
        incomingTime: '08:03',
        replyTime: '08:04',
        incomingText:
          'Helemaal goed. Rust vandaag goed uit en beterschap!',
        options: [
          {
            id: 'c1-s10-a',
            label: 'A',
            text: 'Thx man, ik zie je vanzelf wel weer een keer verschijnen later!',
            points: -1,
            feedbackTitle: 'Afkorting en te informeel afscheid',
            feedbackText:
              '“Thx” en “man” passen niet als afsluiting tegen je leidinggevende.',
          },
          {
            id: 'c1-s10-b',
            label: 'B',
            text: 'Dank je wel. Ik laat morgen weten hoe het gaat.',
            points: 3,
            feedbackTitle: 'Uitstekende afsluiting',
            feedbackText:
              'Beleefd, duidelijk en precies de juiste afsluiting met vervolgafspraak.',
          },
          {
            id: 'c1-s10-c',
            label: 'C',
            text: 'Bedankt hoor, jij ook nog een hele fijne werkdag vandaag verder.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar mist de vervolgafspraak',
            feedbackText:
              'Netjes en aardig, al rond je het nog sterker af door kort te noemen dat je morgen iets laat weten.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CASUS 2 — WHATSAPP (10 berichten / 10 antwoordmomenten)
  // =========================================================================
  {
    id: 2,
    channel: 'whatsapp',
    title: 'Roosterwijziging afstemmen met je teamleider',
    shortTitle: 'Roosterwijziging (chat)',
    setting: 'Berichtenapp · Planning en rooster',
    contactName: 'Mevrouw Koster',
    contactRole: 'Teamleider',
    contactInitials: 'MK',
    introNote:
      'Je teamleider, mevrouw Koster, stuurt je een bericht over een wijziging in het werkrooster voor deze week.',
    steps: [
      {
        stepNumber: 1,
        incomingTime: '14:10',
        replyTime: '14:12',
        incomingText:
          'Goedemiddag! Een collega is uitgevallen. Kun jij donderdag van 13:00 tot 17:30 uur werken?',
        options: [
          {
            id: 'c2-s1-a',
            label: 'A',
            text: 'Hoi, ik denk dat ik donderdagmiddag op zich wel zou kunnen werken als het echt nodig is voor het rooster.',
            points: 1,
            feedbackTitle: 'Behulpzaam, maar wat twijfelend',
            feedbackText:
              'Een nette begroeting en een kort, duidelijk antwoord werken beter.',
          },
          {
            id: 'c2-s1-b',
            label: 'B',
            text: 'Goedemiddag mevrouw Koster, ja dat lukt voor mij.',
            points: 3,
            feedbackTitle: 'Vriendelijk en direct duidelijk',
            feedbackText:
              'Kort, beleefd en meteen een helder antwoord voor je teamleider.',
          },
          {
            id: 'c2-s1-c',
            label: 'C',
            text: 'Yo ja isg, zet mij er maar gewoon op voor die middagdienst dan 👍',
            points: -1,
            feedbackTitle: 'Straattaal, afkorting en emoji',
            feedbackText:
              'Vermijd “yo”, “isg” en emoji’s in werkberichten; schrijf gewone, nette zinnen.',
          },
        ],
      },
      {
        stepNumber: 2,
        incomingTime: '14:13',
        replyTime: '14:14',
        incomingText:
          'Fijn! Dan vervalt je dienst op vrijdagochtend. Vind je dat goed?',
        options: [
          {
            id: 'c2-s2-a',
            label: 'A',
            text: 'Ja, dat is goed. Dan werk ik donderdag in plaats van vrijdag.',
            points: 3,
            feedbackTitle: 'Helder en beleefd',
            feedbackText:
              'Je vat de ruil kort samen zodat er geen misverstand ontstaat.',
          },
          {
            id: 'c2-s2-b',
            label: 'B',
            text: 'Mij maakt het niet zoveel uit hoor, vrijdag vrij is op zich ook wel prima voor mij.',
            points: 1,
            feedbackTitle: 'Niet onbeleefd, maar wat losjes',
            feedbackText:
              'Een kort, duidelijk akkoord klinkt professioneler.',
          },
          {
            id: 'c2-s2-c',
            label: 'C',
            text: 'Lekker man, dan kan ik vrijdag tenminste een keer goed uitslapen haha.',
            points: -1,
            feedbackTitle: 'Ongepaste toon tegen je teamleider',
            feedbackText:
              'Dit past bij vrienden, niet in een zakelijk bericht aan je teamleider.',
          },
        ],
      },
      {
        stepNumber: 3,
        incomingTime: '14:15',
        replyTime: '14:16',
        incomingText:
          'Mooi. Kun je donderdag om 12:50 uur aanwezig zijn voor de overdracht?',
        options: [
          {
            id: 'c2-s3-a',
            label: 'A',
            text: 'Pff moet ik daar echt weer tien minuten eerder voor komen? Nou vooruit dan maar.',
            points: -1,
            feedbackTitle: 'Klagend en onprofessioneel',
            feedbackText:
              'Mopperen in een bericht geeft een negatieve indruk op het werk.',
          },
          {
            id: 'c2-s3-b',
            label: 'B',
            text: 'Ja hoor, ik probeer wel om iets eerder op mijn werk te zijn donderdag.',
            points: 1,
            feedbackTitle: 'Positief, maar wat vrijblijvend',
            feedbackText:
              '“Ik probeer” geeft minder zekerheid dan het noemen van de precieze tijd.',
          },
          {
            id: 'c2-s3-c',
            label: 'C',
            text: 'Ja, ik ben er donderdag om 12:50 uur.',
            points: 3,
            feedbackTitle: 'Stipt en duidelijk bevestigd',
            feedbackText:
              'Kort, betrouwbaar en met het juiste tijdstip.',
          },
        ],
      },
      {
        stepNumber: 4,
        incomingTime: '14:17',
        replyTime: '14:18',
        incomingText:
          'Je staat dan samen met Lotte bij de balie. Heb je al eerder met haar afgesloten?',
        options: [
          {
            id: 'c2-s4-a',
            label: 'A',
            text: 'Ja, vorige maand. Ik ken de werkwijze.',
            points: 3,
            feedbackTitle: 'Kort en informatief',
            feedbackText:
              'Je beantwoordt de vraag precies en in een nette toon.',
          },
          {
            id: 'c2-s4-b',
            label: 'B',
            text: 'Ja ik heb wel eens vaker met Lotte samengewerkt op de afdeling, dus dat komt allemaal vast wel weer goed.',
            points: 1,
            feedbackTitle: 'Redelijk, maar wat vaag',
            feedbackText:
              'Geef kort en precies aan dat je het afsluiten al kent.',
          },
          {
            id: 'c2-s4-c',
            label: 'C',
            text: 'Jep super chill met Lotte, we kunnen altijd goed lachen samen.',
            points: -1,
            feedbackTitle: 'Te informeel taalgebruik',
            feedbackText:
              'Woorden als “jep” en “chill” passen niet tegen je teamleider.',
          },
        ],
      },
      {
        stepNumber: 5,
        incomingTime: '14:19',
        replyTime: '14:20',
        incomingText:
          'Goed om te weten. Neem je donderdag je bedrijfskleding en pasje mee?',
        options: [
          {
            id: 'c2-s5-a',
            label: 'A',
            text: 'Ja tuurlijk, ik vergeet mijn kleding en mijn pasje eigenlijk bijna nooit als ik moet werken.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar een beetje losjes',
            feedbackText:
              '“Bijna nooit” wekt minder vertrouwen dan een korte, duidelijke bevestiging.',
          },
          {
            id: 'c2-s5-b',
            label: 'B',
            text: 'Ja, die neem ik mee.',
            points: 3,
            feedbackTitle: 'Duidelijk en verzorgd',
            feedbackText:
              'Een korte, beleefde bevestiging is hier precies genoeg.',
          },
          {
            id: 'c2-s5-c',
            label: 'C',
            text: 'Duh dat weet ik zelf ook wel, je hoeft me daar niet elke keer aan te herinneren.',
            points: -1,
            feedbackTitle: 'Brutaal en respectloos',
            feedbackText:
              'Een herinnering is bedoeld om te helpen; reageer altijd respectvol.',
          },
        ],
      },
      {
        stepNumber: 6,
        incomingTime: '14:21',
        replyTime: '14:22',
        incomingText:
          'Blijft jouw beschikbaarheid volgende week dinsdag hetzelfde?',
        options: [
          {
            id: 'c2-s6-a',
            label: 'A',
            text: 'Ik denk het wel hoor, al moet ik thuis nog even goed op mijn kalender kijken of er niets anders is.',
            points: 1,
            feedbackTitle: 'Onzeker zonder duidelijke afspraak',
            feedbackText:
              'Geef direct duidelijkheid of spreek af wanneer je het laat weten.',
          },
          {
            id: 'c2-s6-b',
            label: 'B',
            text: 'Geen flauw idee joh, dat is pas volgende week en zo ver kijk ik nooit vooruit.',
            points: -1,
            feedbackTitle: 'Afhoudend en informeel',
            feedbackText:
              'Voor het rooster moet je teamleider vooruit kunnen plannen.',
          },
          {
            id: 'c2-s6-c',
            label: 'C',
            text: 'Ja, dinsdag ben ik gewoon beschikbaar.',
            points: 3,
            feedbackTitle: 'Helder en direct antwoord',
            feedbackText:
              'Kort en duidelijk zonder twijfel.',
          },
        ],
      },
      {
        stepNumber: 7,
        incomingTime: '14:23',
        replyTime: '14:24',
        incomingText:
          'Fijn. Ik pas het rooster nu aan in de roosterapp. Wil je straks even kijken of het klopt?',
        options: [
          {
            id: 'c2-s7-a',
            label: 'A',
            text: 'Ja, ik controleer het straks en laat het weten als er iets niet klopt.',
            points: 3,
            feedbackTitle: 'Betrouwbaar en netjes',
            feedbackText:
              'Je bevestigt dat je kijkt en zegt wat je doet bij een fout.',
          },
          {
            id: 'c2-s7-b',
            label: 'B',
            text: 'Oké, ik zal vanavond of morgen wel een keertje kijken in die app.',
            points: 1,
            feedbackTitle: 'Wat vrijblijvend',
            feedbackText:
              '“Wel een keertje” klinkt weinig betrokken. Beter is een duidelijke toezegging.',
          },
          {
            id: 'c2-s7-c',
            label: 'C',
            text: 'Die roosterapp werkt bij mij toch nooit goed, dus ik kijk er liever helemaal niet op.',
            points: -1,
            feedbackTitle: 'Negatief en niet meewerkend',
            feedbackText:
              'Als een app niet werkt, meld je dat rustig en zakelijk in plaats van te weigeren.',
          },
        ],
      },
      {
        stepNumber: 8,
        incomingTime: '14:25',
        replyTime: '14:26',
        incomingText:
          'Het staat erin: donderdag 13:00 tot 17:30 uur, vrijdag vrij. Nog vragen over de pauze?',
        options: [
          {
            id: 'c2-s8-a',
            label: 'A',
            text: 'Nee hoor, ik heb nu even geen verdere vragen meer over het rooster.',
            points: 1,
            feedbackTitle: 'Beleefd, maar vrij algemeen',
            feedbackText:
              'Prima reactie, al laat een korte opmerking over de pauze zien dat je meedenkt.',
          },
          {
            id: 'c2-s8-b',
            label: 'B',
            text: 'Nee, die stem ik donderdag af met Lotte.',
            points: 3,
            feedbackTitle: 'Zelfstandig en duidelijk',
            feedbackText:
              'Kort en professioneel: je laat zien dat je goed samenwerkt.',
          },
          {
            id: 'c2-s8-c',
            label: 'C',
            text: 'Nee hoor, ik loop gewoon naar de kantine zodra ik zelf honger heb.',
            points: -1,
            feedbackTitle: 'Niet collegiaal',
            feedbackText:
              'Op het werk stem je pauzes altijd af met je collega’s.',
          },
        ],
      },
      {
        stepNumber: 9,
        incomingTime: '14:27',
        replyTime: '14:28',
        incomingText:
          'Bedankt dat je zo snel kon bijspringen, dat helpt het team enorm.',
        options: [
          {
            id: 'c2-s9-a',
            label: 'A',
            text: 'Yw geen stress, als ik een keertje kan helpen dan doe ik dat gewoon joh.',
            points: -1,
            feedbackTitle: 'Afkorting en straattaal',
            feedbackText:
              '“Yw”, “geen stress” en “joh” zijn te informeel tegen je teamleider.',
          },
          {
            id: 'c2-s9-b',
            label: 'B',
            text: 'Graag gedaan, fijn dat ik kon helpen.',
            points: 3,
            feedbackTitle: 'Warm en professioneel',
            feedbackText:
              'Een korte, beleefde en collegiale reactie.',
          },
          {
            id: 'c2-s9-c',
            label: 'C',
            text: 'Geen probleem hoor, dat is allemaal helemaal prima zo.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar wat losjes',
            feedbackText:
              'Niet fout, maar “Graag gedaan, fijn dat ik kon helpen” klinkt verzorgder.',
          },
        ],
      },
      {
        stepNumber: 10,
        incomingTime: '14:29',
        replyTime: '14:30',
        incomingText:
          'Tot donderdagmiddag dan! Fijne dag verder.',
        options: [
          {
            id: 'c2-s10-a',
            label: 'A',
            text: 'Dank je voor de bevestiging. Ik controleer de roosterapp.',
            points: 3,
            feedbackTitle: 'Nette en complete afsluiting',
            feedbackText:
              'Je bedankt beleefd en bevestigt de afspraak.',
          },
          {
            id: 'c2-s10-b',
            label: 'B',
            text: 'Oké, jij ook nog een hele fijne dag en tot donderdagmiddag dan maar!',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar kan netter',
            feedbackText:
              'Aardig bedoeld, maar “dan maar” klinkt iets minder enthousiast en zakelijk.',
          },
          {
            id: 'c2-s10-c',
            label: 'C',
            text: 'Thx doei, ik zie je donderdag wel weer verschijnen!',
            points: -1,
            feedbackTitle: 'Afkorting in de afsluiting',
            feedbackText:
              'Gebruik geen “thx” in werkberichten; sluit netjes en volledig af.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CASUS 3 — WHATSAPP (10 berichten / 10 antwoordmomenten)
  // =========================================================================
  {
    id: 3,
    channel: 'whatsapp',
    title: 'Vertraging onderweg naar je werk melden',
    shortTitle: 'Vertraging melden (chat)',
    setting: 'Berichtenapp · Onverwachte vertraging',
    contactName: 'Meneer Vermeer',
    contactRole: 'Praktijkbegeleider',
    contactInitials: 'MV',
    introNote:
      'Je trein heeft vertraging waardoor je later op je werk bent. Je hebt contact met je praktijkbegeleider, meneer Vermeer.',
    steps: [
      {
        stepNumber: 1,
        incomingTime: '08:12',
        replyTime: '08:13',
        incomingText:
          'Goedemorgen! Ik zag je nog niet bij de ingang. Ben je al onderweg?',
        options: [
          {
            id: 'c3-s1-a',
            label: 'A',
            text: 'Sorry hoor, de trein staat alweer stil op het spoor dus ik ga het niet op tijd redden vanochtend.',
            points: 1,
            feedbackTitle: 'Duidelijk, maar kan netter en concreter',
            feedbackText:
              'Begroet je begeleider netjes en geef kort aan hoeveel vertraging je hebt.',
          },
          {
            id: 'c3-s1-b',
            label: 'B',
            text: 'Goedemorgen meneer Vermeer, mijn trein heeft 20 minuten vertraging. Sorry daarvoor.',
            points: 3,
            feedbackTitle: 'Kort, netjes en concreet',
            feedbackText:
              'Je begroet netjes, noemt direct de vertraging en biedt excuses aan.',
          },
          {
            id: 'c3-s1-c',
            label: 'C',
            text: 'Yo die rot trein rijdt weer niet, het is echt elke week hetzelfde gedoe met het ov 😤',
            points: -1,
            feedbackTitle: 'Te grof en informeel',
            feedbackText:
              '“Yo”, scheldwoorden en een emoji passen niet in contact met je begeleider.',
          },
        ],
      },
      {
        stepNumber: 2,
        incomingTime: '08:14',
        replyTime: '08:15',
        incomingText:
          'Vervelend dat het tegenzit. Hoe laat verwacht je op locatie te zijn?',
        options: [
          {
            id: 'c3-s2-a',
            label: 'A',
            text: 'Rond 08:50 uur volgens de reisplanner.',
            points: 3,
            feedbackTitle: 'Duidelijke en korte aankomsttijd',
            feedbackText:
              'Precies de informatie die je begeleider nodig heeft.',
          },
          {
            id: 'c3-s2-b',
            label: 'B',
            text: 'Geen idee echt, ze zeggen helemaal niks in de trein dus ik zie vanzelf wel wanneer ik er ben.',
            points: -1,
            feedbackTitle: 'Te vaag en afhoudend',
            feedbackText:
              'Ook bij vertraging kun je een richttijd noemen vanuit de reisplanner.',
          },
          {
            id: 'c3-s2-c',
            label: 'C',
            text: 'Ik denk dat ik ergens tussen kwart voor negen en tien over negen wel binnen loop.',
            points: 1,
            feedbackTitle: 'Redelijk, maar erg ruim geschat',
            feedbackText:
              'Een wat preciezere tijd helpt je begeleider beter.',
          },
        ],
      },
      {
        stepNumber: 3,
        incomingTime: '08:16',
        replyTime: '08:17',
        incomingText:
          'Duidelijk. Om 08:30 uur begint het weekoverleg. Zal ik doorgeven dat je later aansluit?',
        options: [
          {
            id: 'c3-s3-a',
            label: 'A',
            text: 'Ja, zeg maar gewoon tegen de rest dat ik nog in de trein zit en straks wel kom.',
            points: 1,
            feedbackTitle: 'Begrijpelijk, maar wat losjes',
            feedbackText:
              'Een kort, vriendelijk bedankje maakt een veel betere indruk.',
          },
          {
            id: 'c3-s3-b',
            label: 'B',
            text: 'Isg, dat overleg boeit toch meestal niet zo veel voor mij.',
            points: -1,
            feedbackTitle: 'Ongeïnteresseerd en informeel',
            feedbackText:
              'Een afkorting zoals “isg” en een negatieve opmerking passen niet op het werk.',
          },
          {
            id: 'c3-s3-c',
            label: 'C',
            text: 'Ja graag, dank u wel.',
            points: 3,
            feedbackTitle: 'Kort en beleefd',
            feedbackText:
              'Duidelijk, respectvol en prettig in de omgang.',
          },
        ],
      },
      {
        stepNumber: 4,
        incomingTime: '08:18',
        replyTime: '08:19',
        incomingText:
          'Geef ik door. Had jij nog een punt voor het weekoverleg?',
        options: [
          {
            id: 'c3-s4-a',
            label: 'A',
            text: 'Ja, de planning van de magazijntelling. Dat kan ook na het overleg.',
            points: 3,
            feedbackTitle: 'Concreet en meedenkend',
            feedbackText:
              'Kort, duidelijk en meteen een praktisch voorstel.',
          },
          {
            id: 'c3-s4-b',
            label: 'B',
            text: 'Ja ik wilde misschien nog iets vragen over het magazijn, maar dat zien we straks allemaal wel als ik er ben.',
            points: 1,
            feedbackTitle: 'Wat vaag geformuleerd',
            feedbackText:
              'Noem kort het exacte onderwerp, dan kan je begeleider het meenemen.',
          },
          {
            id: 'c3-s4-c',
            label: 'C',
            text: 'Nah ik heb vandaag niks boeiends te melden eigenlijk.',
            points: -1,
            feedbackTitle: 'Straattaal en slordig',
            feedbackText:
              'Gebruik nette, gewone woorden in plaats van “nah” en “boeiends”.',
          },
        ],
      },
      {
        stepNumber: 5,
        incomingTime: '08:20',
        replyTime: '08:21',
        incomingText:
          'Slim, ik zet het op de agenda. Kun je onderweg veilig berichten lezen?',
        options: [
          {
            id: 'c3-s5-a',
            label: 'A',
            text: 'Ja hoor, ik zit toch maar een beetje uit het raam te staren in de trein.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar wat losjes',
            feedbackText:
              'Een korte, nette bevestiging klinkt zakelijker.',
          },
          {
            id: 'c3-s5-b',
            label: 'B',
            text: 'Ja, ik heb een zitplaats in de trein.',
            points: 3,
            feedbackTitle: 'Helder en verzorgd',
            feedbackText:
              'Kort en duidelijk beantwoord.',
          },
          {
            id: 'c3-s5-c',
            label: 'C',
            text: 'Ja joh ik verveel me toch kapot hier in die coupe.',
            points: -1,
            feedbackTitle: 'Te losse spreektaal',
            feedbackText:
              '“Ja joh” en “kapot” horen niet thuis tegen je praktijkbegeleider.',
          },
        ],
      },
      {
        stepNumber: 6,
        incomingTime: '08:22',
        replyTime: '08:23',
        incomingText:
          'Goed. Wil je de twintig minuten aan het einde van de dag inhalen?',
        options: [
          {
            id: 'c3-s6-a',
            label: 'A',
            text: 'Moet dat echt voor twintig minuutjes? Ik kon er toch zelf helemaal niks aan doen dat de trein vaststond.',
            points: -1,
            feedbackTitle: 'Defensief en weinig flexibel',
            feedbackText:
              'Ook bij vertraging denk je op het werk constructief mee over je uren.',
          },
          {
            id: 'c3-s6-b',
            label: 'B',
            text: 'Oké hoor, dan blijf ik vanmiddag wel gewoon wat langer hangen als dat moet.',
            points: 1,
            feedbackTitle: 'Akkoord, maar klinkt wat onwillig',
            feedbackText:
              'Met een korte, positieve bevestiging laat je meer inzet zien.',
          },
          {
            id: 'c3-s6-c',
            label: 'C',
            text: 'Ja, is goed. Ik blijf twintig minuten langer.',
            points: 3,
            feedbackTitle: 'Verantwoordelijk en collegiaal',
            feedbackText:
              'Kort, duidelijk en zonder gemopper.',
          },
        ],
      },
      {
        stepNumber: 7,
        incomingTime: '08:24',
        replyTime: '08:25',
        incomingText:
          'Fijn. Loop je bij aankomst eerst langs mijn kantoor voor de sleutel?',
        options: [
          {
            id: 'c3-s7-a',
            label: 'A',
            text: 'Ja, ik loop meteen langs zodra ik binnen ben.',
            points: 3,
            feedbackTitle: 'Duidelijk en betrouwbaar',
            feedbackText:
              'Je bevestigt de afspraak kort en precies.',
          },
          {
            id: 'c3-s7-b',
            label: 'B',
            text: 'Is goed hoor, ik kom vanochtend wel even langs uw kantoor gelopen.',
            points: 1,
            feedbackTitle: 'Begrijpelijk, maar iets te vaag',
            feedbackText:
              '“Meteen bij aankomst” is duidelijker dan “vanochtend wel even”.',
          },
          {
            id: 'c3-s7-c',
            label: 'C',
            text: 'Kan je die sleutel niet gewoon even bij de receptie achterlaten, dat scheelt mij weer lopen?',
            points: -1,
            feedbackTitle: 'Te direct en weinig respectvol',
            feedbackText:
              'Je begeleider vraagt iets kleins; deze reactie klinkt te eisend.',
          },
        ],
      },
      {
        stepNumber: 8,
        incomingTime: '08:26',
        replyTime: '08:27',
        incomingText:
          'Stuur je nog een bericht als de trein extra vertraging krijgt?',
        options: [
          {
            id: 'c3-s8-a',
            label: 'A',
            text: 'Ja hoor, als het nog veel langer gaat duren dan stuur ik vast nog wel even een appje.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar wat vrijblijvend',
            feedbackText:
              'Een korte, directe belofte geeft meer vertrouwen.',
          },
          {
            id: 'c3-s8-b',
            label: 'B',
            text: 'Ja, ik laat het meteen weten.',
            points: 3,
            feedbackTitle: 'Kort en betrouwbaar',
            feedbackText:
              'Helder, netjes en precies wat nodig is.',
          },
          {
            id: 'c3-s8-c',
            label: 'C',
            text: 'Komt goed joh, maak je nou maar niet zo druk om een paar minuten.',
            points: -1,
            feedbackTitle: 'Te populair en ongepast',
            feedbackText:
              '“Maak je niet zo druk” en “joh” passen niet tegen je begeleider.',
          },
        ],
      },
      {
        stepNumber: 9,
        incomingTime: '08:28',
        replyTime: '08:29',
        incomingText:
          'Ik stap het overleg in. Bedankt dat je op tijd iets liet horen!',
        options: [
          {
            id: 'c3-s9-a',
            label: 'A',
            text: 'Graag gedaan, succes met het overleg.',
            points: 3,
            feedbackTitle: 'Hoffelijk en professioneel',
            feedbackText:
              'Kort, vriendelijk en respectvol.',
          },
          {
            id: 'c3-s9-b',
            label: 'B',
            text: 'Geen probleem hoor, ik zie u zo wel als jullie klaar zijn met praten.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar wat te losjes',
            feedbackText:
              '“Succes met het overleg” klinkt professioneler dan “klaar zijn met praten”.',
          },
          {
            id: 'c3-s9-c',
            label: 'C',
            text: 'Yw spreek je zo wel weer.',
            points: -1,
            feedbackTitle: 'Afkorting niet geschikt voor werk',
            feedbackText:
              'Gebruik geen “yw”; schrijf gewone Nederlandse woorden.',
          },
        ],
      },
      {
        stepNumber: 10,
        incomingTime: '08:30',
        replyTime: '08:31',
        incomingText:
          'Goede reis het laatste stuk en tot zo!',
        options: [
          {
            id: 'c3-s10-a',
            label: 'A',
            text: 'Thx, ik ben er bijna dus tot over een paar minuutjes!',
            points: -1,
            feedbackTitle: 'Afkorting in de afsluiting',
            feedbackText:
              'Gebruik geen “thx” tegen je begeleider; kies een nette afsluiting.',
          },
          {
            id: 'c3-s10-b',
            label: 'B',
            text: 'Bedankt hoor, tot straks op kantoor!',
            points: 1,
            feedbackTitle: 'Beleefd, maar iets minder concreet',
            feedbackText:
              'Netjes, maar aangeven dat je je direct meldt maakt het nog duidelijker.',
          },
          {
            id: 'c3-s10-c',
            label: 'C',
            text: 'Dank je. Ik meld me zodra ik er ben.',
            points: 3,
            feedbackTitle: 'Uitstekende afsluiting',
            feedbackText:
              'Kort, beleefd en helemaal duidelijk.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CASUS 4 — E-MAIL (MBO 1/2 niveau · 3 e-mails / 3 antwoordmomenten)
  // =========================================================================
  {
    id: 4,
    channel: 'email',
    title: 'E-mail aan een klant over een rekening',
    shortTitle: 'Klantmail rekening (e-mail)',
    setting: 'E-mailprogramma · Klantcontact',
    contactName: 'Mevrouw De Vries',
    contactRole: 'Klant · De Vries Advies',
    contactInitials: 'DV',
    contactEmail: 'm.devries@devriesadvies.nl',
    emailDate: 'Dinsdag 25 november',
    emailSubject: 'Vraag over rekening bestelling #4821',
    introNote:
      'Je werkt op de administratie. Klant mevrouw De Vries mailt over haar rekening. Beantwoord haar drie e-mails duidelijk en beleefd.',
    steps: [
      {
        stepNumber: 1,
        incomingTime: '09:18',
        replyTime: '09:32',
        incomingText:
          'Beste medewerker,\n\nVorige week deden wij bestelling #4821 bij u. Wanneer krijgen wij de rekening? En binnen hoeveel dagen moeten wij betalen?\n\nMet vriendelijke groet,\nM. de Vries',
        options: [
          {
            id: 'c4-s1-a',
            label: 'A',
            text: 'Hoi mevrouw De Vries,\n\nBedankt voor uw mailtje! Ik denk dat ik de rekening ergens deze week nog wel even naar u doorstuur, en normaal gesproken heeft u ongeveer twee weken de tijd om te betalen.\n\nGroetjes,\n[jouw naam]',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar te losjes voor een klant',
            feedbackText:
              'Je geeft wel antwoord, maar “Hoi”, “mailtje” en “Groetjes” zijn te informeel voor een klant.',
          },
          {
            id: 'c4-s1-b',
            label: 'B',
            text: 'Beste mevrouw De Vries,\n\nBedankt voor uw mail. U krijgt de rekening uiterlijk donderdag. U betaalt binnen 14 dagen.\n\nMet vriendelijke groet,\n[jouw naam]',
            points: 3,
            feedbackTitle: 'Kort, duidelijk en beleefd',
            feedbackText:
              'Je beantwoordt beide vragen in eenvoudige, nette zinnen en sluit goed af.',
          },
          {
            id: 'c4-s1-c',
            label: 'C',
            text: 'Hey,\n\nJa die rekening komt er binnenkort wel aan hoor, nog ff geduld hebben. Betalen moet meestal gewoon binnen twee weekjes ofzo.\n\nGr.',
            points: -1,
            feedbackTitle: 'Te informeel en te vaag',
            feedbackText:
              'Zonder nette aanhef, duidelijke dag en volledige afsluiting kom je onprofessioneel over.',
          },
        ],
      },
      {
        stepNumber: 2,
        incomingTime: '10:04',
        replyTime: '10:19',
        emailSubject: 'Re: Vraag over rekening bestelling #4821',
        incomingText:
          'Beste [jouw naam],\n\nBedankt voor uw snelle antwoord. Ons bedrijf is verhuisd. Wilt u ons nieuwe adres op de rekening zetten? Het is Kerkstraat 18, 3511 AB Utrecht.\n\nMet vriendelijke groet,\nM. de Vries',
        options: [
          {
            id: 'c4-s2-a',
            label: 'A',
            text: 'Komt goed hoor, ik zet dat nieuwe adres er later vandaag wel even tussen als ik wat meer tijd heb op kantoor.\n\nGroet,\n[jouw naam]',
            points: -1,
            feedbackTitle: 'Geen aanhef en te slordig',
            feedbackText:
              'Begin een zakelijke mail altijd met een nette aanhef en schrijf niet “als ik tijd heb”.',
          },
          {
            id: 'c4-s2-b',
            label: 'B',
            text: 'Beste mevrouw De Vries,\n\nBedankt voor het doorgeven. Ik heb Kerkstraat 18, 3511 AB Utrecht nu opgeslagen. Dit adres komt op de rekening.\n\nMet vriendelijke groet,\n[jouw naam]',
            points: 3,
            feedbackTitle: 'Duidelijk en zorgvuldig',
            feedbackText:
              'Kort, netjes en je herhaalt het nieuwe adres zodat de klant zeker weet dat het klopt.',
          },
          {
            id: 'c4-s2-c',
            label: 'C',
            text: 'Hoi mevrouw De Vries,\n\nIk heb gezien dat u bent verhuisd naar Utrecht en ik heb het adres alvast even voor u veranderd voor de rekening.\n\nGroeten,\n[jouw naam]',
            points: 1,
            feedbackTitle: 'Aardig, maar net iets te informeel',
            feedbackText:
              'De inhoud is goed, maar “Beste mevrouw De Vries” en “Met vriendelijke groet” zijn netter.',
          },
        ],
      },
      {
        stepNumber: 3,
        incomingTime: '11:45',
        replyTime: '11:58',
        emailSubject: 'Re: Vraag over rekening bestelling #4821',
        incomingText:
          'Beste [jouw naam],\n\nIk heb de rekening net ontvangen en het adres klopt. Moet ik u nog mailen als ik heb betaald?\n\nMet vriendelijke groet,\nM. de Vries',
        options: [
          {
            id: 'c4-s3-a',
            label: 'A',
            text: 'Beste mevrouw De Vries,\n\nFijn dat alles klopt. U hoeft niet te mailen als u betaalt, wij zien dat vanzelf.\n\nMet vriendelijke groet,\n[jouw naam]',
            points: 3,
            feedbackTitle: 'Nette en heldere afsluiting',
            feedbackText:
              'Kort, vriendelijk en helemaal duidelijk in gewoon Nederlands.',
          },
          {
            id: 'c4-s3-b',
            label: 'B',
            text: 'Hoi,\n\nNee dat hoeft niet hoor, wij zien het geld vanzelf wel op de rekening binnenkomen. Alvast een hele fijne dag verder!\n\nGroetjes,\n[jouw naam]',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar te informeel afgesloten',
            feedbackText:
              'Blijf ook in de laatste e-mail aan een klant bij “Beste” en “Met vriendelijke groet”.',
          },
          {
            id: 'c4-s3-c',
            label: 'C',
            text: 'Nee hoor niet nodig, we zien het wel. Thx en tot ziens!',
            points: -1,
            feedbackTitle: 'Afkorting en geen e-mailopbouw',
            feedbackText:
              'Gebruik geen “thx” en sluit altijd af met een nette groet en je naam.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CASUS 5 — E-MAIL (MBO 1/2 niveau · 3 e-mails / 3 antwoordmomenten)
  // =========================================================================
  {
    id: 5,
    channel: 'email',
    title: 'E-mail aan een leverancier over werkkleding',
    shortTitle: 'Leverancier kleding (e-mail)',
    setting: 'E-mailprogramma · Contact met leverancier',
    contactName: 'De heer Van Dijk',
    contactRole: 'Verkoop · Werkkleding Noord',
    contactInitials: 'VD',
    contactEmail: 'verkoop@werkkledingnoord.nl',
    emailDate: 'Woensdag 26 november',
    emailSubject: 'Prijsvraag 15 sets werkkleding',
    introNote:
      'Je bestelt 15 sets werkkleding voor jouw afdeling. Beantwoord de drie e-mails van meneer Van Dijk beleefd en duidelijk.',
    steps: [
      {
        stepNumber: 1,
        incomingTime: '09:05',
        replyTime: '09:24',
        incomingText:
          'Beste klant,\n\nBedankt voor uw vraag over 15 sets werkkleding. Welke maten heeft u nodig? En moet uw logo op de borst staan?\n\nMet vriendelijke groet,\nP. van Dijk\nWerkkleding Noord',
        options: [
          {
            id: 'c5-s1-a',
            label: 'A',
            text: 'Hallo,\n\nStuur maar gewoon wat gewone maten op en druk ons logo er ff op, dan zien we wel wat het kost. Alvast bedankt!\n\nGr.',
            points: -1,
            feedbackTitle: 'Slordig en niet compleet',
            feedbackText:
              'Zonder echte maten, met “ff” en zonder naam kan de leverancier geen goede prijs maken.',
          },
          {
            id: 'c5-s1-b',
            label: 'B',
            text: 'Beste meneer Van Dijk,\n\nWij willen 5 keer maat S, 6 keer M en 4 keer L, met ons logo op de linkerborst. Hoe lang is de levertijd?\n\nMet vriendelijke groet,\n[jouw naam]',
            points: 3,
            feedbackTitle: 'Kort, compleet en netjes',
            feedbackText:
              'Je geeft precies de maten en het logo door, stelt een slimme vraag en sluit netjes af.',
          },
          {
            id: 'c5-s1-c',
            label: 'C',
            text: 'Hoi verkoopafdeling,\n\nWe hebben 5 keer S, 6 keer M en 4 keer L nodig en het logo moet er ook bij. Kunnen jullie even laten weten wat de prijs is?\n\nGroet,\n[jouw naam]',
            points: 1,
            feedbackTitle: 'Duidelijk, maar wat te informeel',
            feedbackText:
              'De maten kloppen, maar “Beste meneer Van Dijk”, “u” en “Met vriendelijke groet” zijn netter.',
          },
        ],
      },
      {
        stepNumber: 2,
        incomingTime: '11:12',
        replyTime: '11:30',
        emailSubject: 'Re: Prijsvraag 15 sets werkkleding',
        incomingText:
          'Beste [jouw naam],\n\nBedankt voor uw bericht. De prijs voor 15 sets met logo is 1.275 euro. De levertijd is 10 werkdagen. Gaat u akkoord met deze prijs en levertijd?\n\nMet vriendelijke groet,\nP. van Dijk',
        options: [
          {
            id: 'c5-s2-a',
            label: 'A',
            text: 'Beste meneer Van Dijk,\n\nWij gaan akkoord met 1.275 euro en 10 werkdagen levertijd. Kunt u een bevestiging sturen?\n\nMet vriendelijke groet,\n[jouw naam]',
            points: 3,
            feedbackTitle: 'Helder en netjes bevestigd',
            feedbackText:
              'Kort, duidelijk en je herhaalt de prijs en levertijd zodat alles klopt.',
          },
          {
            id: 'c5-s2-b',
            label: 'B',
            text: 'Hoi meneer Van Dijk,\n\nDat klinkt op zich wel goed, dus u mag de bestelling wel vast in orde gaan maken voor onze afdeling.\n\nGroeten,\n[jouw naam]',
            points: 1,
            feedbackTitle: 'Aardig, maar niet duidelijk genoeg',
            feedbackText:
              'Zeg bij een bestelling duidelijk “wij gaan akkoord” en gebruik een nette aanhef en groet.',
          },
          {
            id: 'c5-s2-c',
            label: 'C',
            text: 'Prima prijs, doe maar. Laat maar ff weten wanneer de doos komt.',
            points: -1,
            feedbackTitle: 'Geen nette e-mailvorm',
            feedbackText:
              'Een aanhef, nette taal en je naam onderaan horen altijd bij een zakelijke e-mail.',
          },
        ],
      },
      {
        stepNumber: 3,
        incomingTime: '14:05',
        replyTime: '14:18',
        emailSubject: 'Re: Prijsvraag 15 sets werkkleding',
        incomingText:
          'Beste [jouw naam],\n\nBedankt voor uw bestelling. Wij bezorgen de kleding op donderdag 11 december tussen 09:00 en 12:00 uur. Wie is bij u de contactpersoon bij de receptie?\n\nMet vriendelijke groet,\nP. van Dijk',
        options: [
          {
            id: 'c5-s3-a',
            label: 'A',
            text: 'Hoi meneer Van Dijk,\n\nU kunt mijn naam wel opschrijven voor bij de receptie, dan komt het helemaal goed. Bedankt en tot dan!\n\nGroet,\n[jouw naam]',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar kan netter',
            feedbackText:
              '“Beste meneer Van Dijk” en “Met vriendelijke groet” passen beter bij een leverancier.',
          },
          {
            id: 'c5-s3-b',
            label: 'B',
            text: 'Zet mijn naam er maar op, de receptie pakt de doos wel aan. Thx!',
            points: -1,
            feedbackTitle: 'Te kortaf en afkorting',
            feedbackText:
              'Vermijd “thx” en sluit een zakelijke e-mail beleefd af met je naam.',
          },
          {
            id: 'c5-s3-c',
            label: 'C',
            text: 'Beste meneer Van Dijk,\n\nBedankt voor de bevestiging. U kunt mij als contactpersoon noteren. Wij zijn er op 11 december.\n\nMet vriendelijke groet,\n[jouw naam]',
            points: 3,
            feedbackTitle: 'Duidelijke en nette afronding',
            feedbackText:
              'Kort, beleefd en de leverancier weet precies wie het pakket aanneemt.',
          },
        ],
      },
    ],
  },

  // =========================================================================
  // CASUS 6 — WHATSAPP (10 berichten / 10 antwoordmomenten)
  // Gegevens van een collega delen
  // =========================================================================
  {
    id: 6,
    channel: 'whatsapp',
    title: 'Gegevens van een collega delen',
    shortTitle: 'Gegevens delen (chat)',
    setting: 'Berichtenapp · Privacy op het werk',
    contactName: 'Collega Robin',
    contactRole: 'Collega',
    contactInitials: 'CR',
    introNote:
      'Een collega vraagt om het privénummer van Sam en later om een foto van Sam in een groepsapp te zetten. Je deelt gegevens niet zomaar, maar zoekt een passende oplossing.',
    steps: [
      {
        stepNumber: 1,
        incomingTime: '13:02',
        replyTime: '13:03',
        incomingText:
          'Hoi, heb jij het 06-nummer van Sam? Stuur maar even door.',
        options: [
          {
            id: 'c6-s1-a',
            label: 'A',
            text: 'Ja, hier is het: [nummer].',
            points: -1,
            feedbackTitle: 'Privénummer niet zomaar doorsturen',
            feedbackText:
              'Een 06-nummer is informatie over iemand persoonlijk. Dat stuur je niet zomaar door zonder eerst te checken of dat mag en veilig is.',
          },
          {
            id: 'c6-s1-b',
            label: 'B',
            text: 'Waarvoor heb je het nodig?',
            points: 1,
            feedbackTitle: 'Goed dat je nog niets stuurt',
            feedbackText:
              'Je stuurt het nummer niet meteen door, dat is slim. Zeg ook duidelijk dat je eerst met Sam overlegt of kijkt naar een veilige manier.',
          },
          {
            id: 'c6-s1-c',
            label: 'C',
            text: 'Ik vraag Sam eerst of ik het mag delen.',
            points: 3,
            feedbackTitle: 'Zorgvuldig en duidelijk',
            feedbackText:
              'Goed gedaan! Een privénummer is persoonlijke informatie. Je checkt eerst wat in deze situatie de juiste en veilige manier is.',
          },
        ],
      },
      {
        stepNumber: 2,
        incomingTime: '13:04',
        replyTime: '13:05',
        incomingText: 'Ik moet hem iets over morgen vragen.',
        options: [
          {
            id: 'c6-s2-a',
            label: 'A',
            text: 'Dan stuur ik het nummer wel.',
            points: -1,
            feedbackTitle: 'Ook voor werk deel je een privénummer niet zomaar',
            feedbackText:
              'Ook als het over werk gaat, geef je een privénummer niet zomaar door. Help je collega liever op een veilige manier.',
          },
          {
            id: 'c6-s2-b',
            label: 'B',
            text: 'Stuur Sam een bericht via de werkapp.',
            points: 3,
            feedbackTitle: 'Vriendelijke en veilige oplossing',
            feedbackText:
              'Heel goed! Zo help je je collega verder zonder het privénummer van Sam zomaar te delen.',
          },
          {
            id: 'c6-s2-c',
            label: 'C',
            text: 'Misschien kun je hem zelf bereiken.',
            points: 1,
            feedbackTitle: 'Veilig, maar je kunt beter meedenken',
            feedbackText:
              'Goed dat je het nummer niet geeft. Je helpt je collega nog beter door de werkapp voor te stellen.',
          },
        ],
      },
      {
        stepNumber: 3,
        incomingTime: '13:06',
        replyTime: '13:07',
        incomingText: 'Hij reageert niet. Stuur zijn nummer nou maar.',
        options: [
          {
            id: 'c6-s3-a',
            label: 'A',
            text: 'Oké, vooruit.',
            points: -1,
            feedbackTitle: 'Geef niet toe aan druk',
            feedbackText:
              'Ook als iemand aandringt, deel je persoonlijke gegevens van een collega niet zomaar.',
          },
          {
            id: 'c6-s3-b',
            label: 'B',
            text: 'Ik deel zijn privénummer niet zonder overleg met Sam.',
            points: 3,
            feedbackTitle: 'Duidelijke en nette grens',
            feedbackText:
              'Sterk! Je blijft rustig, beleefd en duidelijk over waarom je het nummer niet doorstuurt.',
          },
          {
            id: 'c6-s3-c',
            label: 'C',
            text: 'Ik twijfel of ik dat zomaar mag doen.',
            points: 1,
            feedbackTitle: 'Goed gevoel, maar wees duidelijker',
            feedbackText:
              'Je merkt terecht dat dit niet zomaar kan. Zeg rustig en duidelijk dat je het nummer niet doorstuurt.',
          },
        ],
      },
      {
        stepNumber: 4,
        incomingTime: '13:08',
        replyTime: '13:09',
        incomingText:
          'We zitten allebei in de groepsapp. Dan kan het toch gewoon?',
        options: [
          {
            id: 'c6-s4-a',
            label: 'A',
            text: 'Ja, maakt niet uit.',
            points: -1,
            feedbackTitle: 'Ook met collega’s ga je veilig om met gegevens',
            feedbackText:
              'In dezelfde groepsapp zitten betekent niet dat je iemands privénummer zomaar mag doorsturen.',
          },
          {
            id: 'c6-s4-b',
            label: 'B',
            text: 'Dat weet ik niet zeker.',
            points: 1,
            feedbackTitle: 'Goed dat je voorzichtig bent',
            feedbackText:
              'Twijfelen is beter dan direct delen, maar leg kort uit dat je gegevens eerst controleert en niet zomaar doorstuurt.',
          },
          {
            id: 'c6-s4-c',
            label: 'C',
            text: 'In de groepsapp zitten betekent niet dat ik zijn nummer zomaar mag doorsturen.',
            points: 3,
            feedbackTitle: 'Helder uitgelegd',
            feedbackText:
              'Precies! Je legt rustig uit waarom je ook binnen een team zorgvuldig omgaat met persoonlijke gegevens.',
          },
        ],
      },
      {
        stepNumber: 5,
        incomingTime: '13:10',
        replyTime: '13:11',
        incomingText: 'Ik stuur het echt niet verder door.',
        options: [
          {
            id: 'c6-s5-a',
            label: 'A',
            text: 'Isg 👍',
            points: -1,
            feedbackTitle: 'Niet professioneel en niet veilig',
            feedbackText:
              'Met “Isg 👍” geef je toch toe én gebruik je te informele taal met een emoji. Controleer altijd eerst wat veilig en gepast is.',
          },
          {
            id: 'c6-s5-b',
            label: 'B',
            text: 'Ik vraag het eerst aan Sam.',
            points: 3,
            feedbackTitle: 'Kort, duidelijk en veilig',
            feedbackText:
              'Goed! Ook als iemand belooft het niet verder te sturen, blijf je bij een veilige werkwijze en check je dit eerst met Sam.',
          },
          {
            id: 'c6-s5-c',
            label: 'C',
            text: 'Ik weet het niet. Ik vraag het liever eerst.',
            points: 1,
            feedbackTitle: 'Goede keuze, mag iets zekerder',
            feedbackText:
              'Je kiest veilig, maar je mag kort en zonder twijfel zeggen dat je het eerst aan Sam vraagt.',
          },
        ],
      },
      {
        stepNumber: 6,
        incomingTime: '13:12',
        replyTime: '13:13',
        incomingText:
          'Heb jij die foto van Sam bij de lunch? Stuur maar, dan zet ik hem in de groepsapp.',
        options: [
          {
            id: 'c6-s6-a',
            label: 'A',
            text: 'Ja, komt eraan.',
            points: -1,
            feedbackTitle: 'Een herkenbare foto deel je niet zomaar',
            feedbackText:
              'Op een foto is iemand herkenbaar. Dat is ook informatie over een persoon en deel je niet zomaar in een groepsapp.',
          },
          {
            id: 'c6-s6-b',
            label: 'B',
            text: 'Ik weet niet of Sam dat goed vindt.',
            points: 1,
            feedbackTitle: 'Goed nagedacht, wees nog duidelijker',
            feedbackText:
              'Fijn dat je even stilstaat bij Sam. Zeg er direct bij dat je het eerst aan Sam vraagt voordat de foto gedeeld wordt.',
          },
          {
            id: 'c6-s6-c',
            label: 'C',
            text: 'Ik vraag Sam eerst of de foto gedeeld mag worden.',
            points: 3,
            feedbackTitle: 'Zorgvuldig omgegaan met een foto',
            feedbackText:
              'Heel goed! Een herkenbare foto deel je niet zomaar. Je checkt eerst wat in deze situatie passend en veilig is.',
          },
        ],
      },
      {
        stepNumber: 7,
        incomingTime: '13:14',
        replyTime: '13:15',
        incomingText: 'Het is gewoon een leuke foto. Sam vindt dat vast prima.',
        options: [
          {
            id: 'c6-s7-a',
            label: 'A',
            text: 'Dat weet ik niet. Ik vraag het eerst aan Sam.',
            points: 3,
            feedbackTitle: 'Niet invullen voor een ander',
            feedbackText:
              'Goed! Ook een leuke foto kan iemand liever niet in een groepsapp willen. Je vult het niet in voor Sam, maar controleert het eerst.',
          },
          {
            id: 'c6-s7-b',
            label: 'B',
            text: 'Misschien, maar dat weet ik niet.',
            points: 1,
            feedbackTitle: 'Voorzichtig, maar mist een vervolgstap',
            feedbackText:
              'Goed dat je niet meteen ja zegt. Zeg erbij dat je het eerst aan Sam vraagt.',
          },
          {
            id: 'c6-s7-c',
            label: 'C',
            text: 'Ik stuur hem maar.',
            points: -1,
            feedbackTitle: 'Niet zomaar doorsturen',
            feedbackText:
              'Ook een gewone lunchfoto stuur je niet zomaar door zonder eerst te checken of dat veilig en gewenst is.',
          },
        ],
      },
      {
        stepNumber: 8,
        incomingTime: '13:16',
        replyTime: '13:17',
        incomingText:
          'Er staan ook twee andere collega’s op de foto. Dat maakt toch niet uit?',
        options: [
          {
            id: 'c6-s8-a',
            label: 'A',
            text: 'Nee hoor, ik stuur hem.',
            points: -1,
            feedbackTitle: 'Denk aan iedereen op de foto',
            feedbackText:
              'Als andere collega’s herkenbaar op de foto staan, gaat de foto ook over hen. Stuur die dus niet zomaar door.',
          },
          {
            id: 'c6-s8-b',
            label: 'B',
            text: 'Zij zijn ook herkenbaar. Ik vraag het eerst aan hen.',
            points: 3,
            feedbackTitle: 'Goed opgelet op alle collega’s',
            feedbackText:
              'Sterk! Iedereen die herkenbaar op een foto staat telt mee. Je controleert eerst wat een nette en veilige werkwijze is.',
          },
          {
            id: 'c6-s8-c',
            label: 'C',
            text: 'Misschien moet ik dat even controleren.',
            points: 1,
            feedbackTitle: 'Goede richting, mag duidelijker',
            feedbackText:
              'Goed dat je even wilt checken. Leg kort uit dat de andere collega’s ook herkenbaar zijn en dat je het eerst aan hen vraagt.',
          },
        ],
      },
      {
        stepNumber: 9,
        incomingTime: '13:18',
        replyTime: '13:19',
        incomingText: 'Wat kan ik dan doen als ik Sam wil bereiken?',
        options: [
          {
            id: 'c6-s9-a',
            label: 'A',
            text: 'Zoek het zelf maar uit.',
            points: -1,
            feedbackTitle: 'Niet collegiaal',
            feedbackText:
              'Ook als je geen gegevens deelt, blijf je vriendelijk en help je je collega aan een goede oplossing.',
          },
          {
            id: 'c6-s9-b',
            label: 'B',
            text: 'Probeer hem later nog eens.',
            points: 1,
            feedbackTitle: 'Vriendelijk, maar kan behulpzamer',
            feedbackText:
              'Je blijft beleefd, maar door concreet de werkapp te noemen help je je collega beter op weg.',
          },
          {
            id: 'c6-s9-c',
            label: 'C',
            text: 'Stuur Sam zelf een bericht via de werkapp.',
            points: 3,
            feedbackTitle: 'Vriendelijke en praktische oplossing',
            feedbackText:
              'Heel goed! Zo los je het veilig op én help je je collega op een prettige manier verder.',
          },
        ],
      },
      {
        stepNumber: 10,
        incomingTime: '13:20',
        replyTime: '13:21',
        incomingText: 'Duidelijk. Ik stuur Sam zelf een bericht. Dank je.',
        options: [
          {
            id: 'c6-s10-a',
            label: 'A',
            text: 'Yo.',
            points: -1,
            feedbackTitle: 'Te informeel en kortaf',
            feedbackText:
              '“Yo” past niet als nette afsluiting van een werkgesprek.',
          },
          {
            id: 'c6-s10-b',
            label: 'B',
            text: 'Graag gedaan. Fijn dat we het zo oplossen.',
            points: 3,
            feedbackTitle: 'Positieve en professionele afsluiting',
            feedbackText:
              'Heel netjes! Je sluit vriendelijk en collegiaal af nadat jullie samen een veilige oplossing vonden.',
          },
          {
            id: 'c6-s10-c',
            label: 'C',
            text: 'Oké, graag gedaan.',
            points: 1,
            feedbackTitle: 'Netjes, maar vrij kort',
            feedbackText:
              'Beleefd genoeg, al sluit een korte positieve zin het gesprek nog prettiger af.',
          },
        ],
      },
    ],
  },
];
