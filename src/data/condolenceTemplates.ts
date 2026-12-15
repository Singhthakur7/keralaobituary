import { FaithTradition, Language } from '../types/portal';

export type CondolenceRelationship =
  | 'close_friend'
  | 'extended_family'
  | 'colleague'
  | 'neighbour'
  | 'nri_relative'
  | 'community_member';

export type CondolenceTone = 'solemn_formal' | 'warm_personal' | 'faith_centered';

export const RELATIONSHIPS: { id: CondolenceRelationship; en: string; ml: string; hi: string }[] = [
  { id: 'close_friend', en: 'Close Friend', ml: 'അടുത്ത സുഹൃത്ത്', hi: 'घनिष्ठ मित्र' },
  { id: 'extended_family', en: 'Extended Family', ml: 'കുടുംബാംഗം', hi: 'परिवारजन' },
  { id: 'colleague', en: 'Colleague / Former Student', ml: 'സഹപ്രവർത്തകൻ / ശിഷ്യൻ', hi: 'सहकर्मी / शिष्य' },
  { id: 'neighbour', en: 'Neighbour / Native Place', ml: 'അയൽവാസി / നാട്ടുകാരൻ', hi: 'पड़ोसी / ग्रामवासी' },
  { id: 'nri_relative', en: 'NRI Family / Abroad', ml: 'വിദേശത്തുള്ള ബന്ധു', hi: 'प्रवासी परिजन' },
  { id: 'community_member', en: 'Parish / Temple / Mahallu Member', ml: 'ഇടവക / ക്ഷേത്ര / മഹല്ല് അംഗം', hi: 'समुदाय सदस्य' },
];

export const TONES: { id: CondolenceTone; en: string; ml: string; hi: string }[] = [
  { id: 'solemn_formal', en: 'Solemn & Formal', ml: 'ഗൗരവപൂർണ്ണവും മാന്യവും', hi: 'संयत एवं औपचारिक' },
  { id: 'warm_personal', en: 'Warm & Personal', ml: 'സ്നേഹനിർഭരവും വ്യക്തിപരവും', hi: 'आत्मीय एवं व्यक्तिगत' },
  { id: 'faith_centered', en: 'Prayer & Faith-Centered', ml: 'പ്രാർത്ഥനാപൂർവ്വം', hi: 'प्रार्थना एवं आस्था केंद्रित' },
];

export function getCuratedCondolence(params: {
  deceasedName: string;
  houseName: string;
  faith: FaithTradition;
  language: Language;
  relationship: CondolenceRelationship;
  tone: CondolenceTone;
}): string {
  const { deceasedName, houseName, faith, language, relationship, tone } = params;

  if (language === 'ml') {
    const faithBlessing =
      faith === 'christian'
        ? 'പരേതന്റെ/പരേതയുടെ ആത്മാവിന് നിത്യശാന്തി നേരുന്നു; പ്രാർത്ഥനയോടെ.'
        : faith === 'hindu'
          ? 'പരേതാത്മാവിന് നിത്യശാന്തിയും മോക്ഷവും ലഭിക്കട്ടെ എന്ന് പ്രാർത്ഥിക്കുന്നു.'
          : faith === 'muslim'
            ? 'ഇന്നാ ലില്ലാഹി വ ഇന്നാ ഇലൈഹി റാജിഊൻ. അല്ലാഹു പരേതന് മഗ്ഫിറത്തും സ്വർഗ്ഗവും നൽകട്ടെ.'
            : 'ആദരാഞ്ജലികൾ. മധുരസ്മരണകൾ എന്നും ഹൃദയത്തിൽ നിലനിൽക്കട്ടെ.';

    if (tone === 'warm_personal' || relationship === 'close_friend') {
      return `${houseName} കുടുംബത്തിലെ പ്രിയപ്പെട്ട ${deceasedName} നമ്മെ വിട്ടുപിരിഞ്ഞ വാർത്ത അത്യന്തം വേദനയോടെയാണ് അറിഞ്ഞത്. അദ്ദേഹത്തിന്റെ/അവരുടെ സ്നേഹവും കരുതലും എന്നും ഓർമ്മിക്കപ്പെടും. കുടുംബാംഗങ്ങളുടെ ദുഃഖത്തിൽ പങ്കുചേരുന്നു. ${faithBlessing}`;
    }
    if (relationship === 'nri_relative') {
      return `ദൂരെയാണെങ്കിലും ${houseName} കുടുംബത്തിന്റെ ഈ ദുഃഖവേളയിൽ ഞങ്ങളുടെ ഹൃദയവും പ്രാർത്ഥനയും നിങ്ങളോടൊപ്പമുണ്ട്. പ്രിയപ്പെട്ട ${deceasedName}-ന് ഹൃദയം നിറഞ്ഞ ആദരാഞ്ജലികൾ. ${faithBlessing}`;
    }
    return `${houseName} കുടുംബാംഗമായ ${deceasedName}-ന്റെ വിയോഗത്തിൽ അഗാധമായ ദുഃഖവും അനുശോചനവും രേഖപ്പെടുത്തുന്നു. ഈ വേർപാട് താങ്ങാനുള്ള ശക്തി കുടുംബാംഗങ്ങൾക്ക് ലഭിക്കട്ടെ. ${faithBlessing}`;
  }

  if (language === 'hi') {
    const faithBlessing =
      faith === 'christian'
        ? 'ईश्वर दिवंगत आत्मा को चिरशांति और परिवार को संबल प्रदान करें।'
        : faith === 'hindu'
          ? 'ईश्वर दिवंगत पुण्यात्मा को अपने श्रीचरणों में स्थान एवं शांति प्रदान करें। ॐ शांति।'
          : faith === 'muslim'
            ? 'इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन। अल्लाह उन्हें जन्नतुल फिरदौस में आला मुकाम अता फरमाए।'
            : 'दिवंगत आत्मा को सादर श्रद्धांजलि एवं भावपूर्ण नमन।';

    if (tone === 'warm_personal' || relationship === 'close_friend') {
      return `${houseName} परिवार के आदरणीय ${deceasedName} के निधन का समाचार अत्यंत पीड़ादायक है। उनका स्नेह और सादगी भरा जीवन सदैव स्मरणीय रहेगा। ${faithBlessing}`;
    }
    if (relationship === 'nri_relative') {
      return `भले ही हम दूर हैं, परंतु इस कठिन घड़ी में हमारी संवेदनाएं और प्रार्थनाएं ${houseName} परिवार के साथ हैं। आदरणीय ${deceasedName} को विनम्र श्रद्धांजलि। ${faithBlessing}`;
    }
    return `${houseName} परिवार के ${deceasedName} के देहावसान पर गहरी संवेदना व्यक्त करते हैं। ईश्वर शोकाकुल परिवार को यह अपूरणीय क्षति सहने की शक्ति दे। ${faithBlessing}`;
  }

  // English
  const faithBlessing =
    faith === 'christian'
      ? 'May eternal rest be granted unto them, and may God’s comforting grace sustain the family.'
      : faith === 'hindu'
        ? 'May the departed soul attain eternal peace and moksha. Om Shanti.'
        : faith === 'muslim'
          ? 'Inna Lillahi wa Inna Ilayhi Raji’un. May Almighty Allah grant them Jannatul Firdaus and give sabr to the family.'
          : 'May their cherished memory remain a quiet source of comfort and strength to all who loved them.';

  if (tone === 'faith_centered') {
    return `Holding the ${houseName} family closely in our prayers upon the passing of ${deceasedName}. ${faithBlessing}`;
  }
  if (relationship === 'nri_relative') {
    return `Though miles separate us today, our thoughts and deepest sympathies are with the ${houseName} family as you bid farewell to ${deceasedName}. ${faithBlessing}`;
  }
  if (tone === 'warm_personal' || relationship === 'close_friend') {
    return `Deeply saddened to hear of the passing of ${deceasedName} (${houseName}). Their quiet warmth, kindness, and wisdom touched everyone fortunate enough to know them. ${faithBlessing}`;
  }
  return `Please accept our heartfelt condolences on the passing of ${deceasedName} of ${houseName}. Wishing the entire family peace, courage, and solace during this difficult time. ${faithBlessing}`;
}
