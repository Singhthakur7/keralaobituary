import { Language, ServiceCategory } from '../types/portal';

export interface TranslationBundle {
  brandName: string;
  nav: {
    home: string;
    directory: string;
    services: string;
    nriCare: string;
    submitNotice: string;
    login: string;
    admin: string;
    agency: string;
    account: string;
  };
  helpline: {
    label: string;
    nriDesk: string;
    availability: string;
    callNow: string;
  };
  home: {
    pilotIndicator: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    allDistricts: string;
    allTaluks: string;
    searchButton: string;
    districtSectionTitle: string;
    districtSectionSubtitle: string;
    pilotActiveTag: string;
    readyTag: string;
    noticesCount: string;
    latestTitle: string;
    latestSubtitle: string;
    viewAllObituaries: string;
    servicesBannerTitle: string;
    servicesBannerBody: string;
    exploreServices: string;
    nriBannerCta: string;
  };
  directory: {
    title: string;
    subtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    districtLabel: string;
    talukLabel: string;
    localBodyLabel: string;
    institutionLabel: string;
    dateFilterLabel: string;
    dateAll: string;
    date7Days: string;
    date30Days: string;
    resetFilters: string;
    showingResults: string;
    noResultsTitle: string;
    noResultsBody: string;
    viewMemorial: string;
    watchLive: string;
  };
  profile: {
    verifiedSeal: string;
    verifiedBy: string;
    houseName: string;
    age: string;
    years: string;
    organDonorHonor: string;
    eyeDonorHonor: string;
    publicViewing: string;
    finalRites: string;
    openGoogleMaps: string;
    familyTreeTitle: string;
    biographyTitle: string;
    tabOverview: string;
    tabTributes: string;
    tabPosterStudio: string;
    tabLiveStream: string;
    tabQrAndCare: string;
    qrTitle: string;
    qrSubtitle: string;
    downloadQrPlaque: string;
    copyMemorialLink: string;
    linkCopied: string;
    condolenceTitle: string;
    aiAssistantTitle: string;
    aiAssistantNote: string;
    relationshipLabel: string;
    toneLabel: string;
    messageLangLabel: string;
    generateWithAi: string;
    generatingAi: string;
    useCuratedTemplate: string;
    useInTribute: string;
    writeTributeTitle: string;
    yourName: string;
    yourLocation: string;
    yourMessage: string;
    postTribute: string;
    voiceTributeTitle: string;
    startRecording: string;
    stopRecording: string;
    recordingInProgress: string;
    saveVoiceTribute: string;
    discardRecording: string;
    tributeWallTitle: string;
    posterStudioTitle: string;
    posterStudioSubtitle: string;
    templateFaith: string;
    formatPoster: string;
    formatStatus: string;
    senderAttributionLabel: string;
    senderPlaceholder: string;
    customLineLabel: string;
    downloadPoster: string;
    liveTitle: string;
    privateStreamGate: string;
    enterPasscode: string;
    unlockStream: string;
    wrongPasscode: string;
    cameraAngle: string;
    virtualAttendanceTitle: string;
    markAttendance: string;
    attendanceRecorded: string;
    remembranceTitle: string;
    remembranceSubtitle: string;
    subscribeReminder: string;
    reminderSaved: string;
    greenMemorialTitle: string;
    greenMemorialSubtitle: string;
    plantTree: string;
    sponsorAnnadanam: string;
    issueCertificate: string;
    downloadCertificate: string;
    reportFake: string;
    familyTakedown: string;
    moderationLogged: string;
  };
  services: {
    title: string;
    subtitle: string;
    filterDistrict: string;
    filterCategory: string;
    allCategories: string;
    verifiedAgency: string;
    available: string;
    busy: string;
    updatedLabel: string;
    responseLabel: string;
    callAgency: string;
    whatsappAgency: string;
    bookService: string;
    bookingModalTitle: string;
    confirmBooking: string;
    bookingConfirmed: string;
    categories: Record<ServiceCategory, string>;
  };
  nri: {
    title: string;
    subtitle: string;
    disclaimerBanner: string;
    helplineCardTitle: string;
    helplineFormTitle: string;
    submitNriRequest: string;
    nriRequestLogged: string;
    newspaperTitle: string;
    newspaperSubtitle: string;
    selectNewspaper: string;
    selectEdition: string;
    selectSize: string;
    estimatedTariff: string;
    forwardToDesk: string;
    newspaperForwarded: string;
    ksmartTitle: string;
    ksmartSubtitle: string;
    griefTitle: string;
    griefSubtitle: string;
  };
  common: {
    close: string;
    submit: string;
    cancel: string;
    all: string;
    backToDirectory: string;
    faithLabels: {
      christian: string;
      hindu: string;
      muslim: string;
      secular: string;
    };
  };
  footer: {
    tagline: string;
    portalsTitle: string;
    quickLinksTitle: string;
    disclaimer: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationBundle> = {
  en: {
    brandName: 'Kerala Memorial',
    nav: {
      home: 'Home',
      directory: 'Obituaries',
      services: 'Funeral Services',
      nriCare: 'NRI Care',
      submitNotice: 'Submit Notice',
      login: 'Sign In',
      admin: 'Admin',
      agency: 'Agency Portal',
      account: 'My Account',
    },
    helpline: {
      label: '24x7 Kerala Emergency & NRI Desk',
      nriDesk: 'International WhatsApp & Repatriation Desk',
      availability: 'Open 24 Hours · Kottayam Pilot Hub',
      callNow: '+91 481 256 0108',
    },
    home: {
      pilotIndicator: 'Kottayam Pilot Active · All 14 Districts Ready',
      heroTitle: 'Honouring Every Life Across Kerala With Dignity & Grace',
      heroSubtitle:
        'A verified public obituary archive, digital memorial sanctuary, and 24x7 funeral coordination portal serving families in Kottayam, across all 14 districts, and Malayali communities worldwide.',
      searchPlaceholder: 'Search by Full Name or House Name (Veettu Peru)...',
      allDistricts: 'All 14 Districts',
      allTaluks: 'All Taluks',
      searchButton: 'Search Archive',
      districtSectionTitle: '14-District Obituary Directory',
      districtSectionSubtitle:
        'Browse verified notices structured by District, Taluk, Panchayat or Municipality, and Parish, Temple, or Mahallu.',
      pilotActiveTag: 'Pilot Active',
      readyTag: 'Ready',
      noticesCount: 'notices',
      latestTitle: 'Latest Verified Obituaries',
      latestSubtitle: 'Each notice is verified through local parish, temple, mahallu, or family confirmation.',
      viewAllObituaries: 'View Complete Directory',
      servicesBannerTitle: 'Coordinated Funeral & NRI Care Services',
      servicesBannerBody:
        'Connect directly with verified 24x7 AC ambulance providers, freezer units, florists, live-stream crews, and single-desk NRI emergency coordinators.',
      exploreServices: 'Browse Funeral Services',
      nriBannerCta: 'NRI Emergency & Newspaper Desk',
    },
    directory: {
      title: 'Kerala Obituary Directory',
      subtitle: 'Filter verified notices across all 14 districts down to Taluk, local body, and community institution.',
      searchLabel: 'Name or House Name (Veettu Peru)',
      searchPlaceholder: 'e.g., Thomas Kurian or Kallupurackal',
      districtLabel: 'District (14)',
      talukLabel: 'Taluk',
      localBodyLabel: 'Panchayat / Municipality',
      institutionLabel: 'Parish / Temple / Mahallu',
      dateFilterLabel: 'Date Range',
      dateAll: 'All Dates',
      date7Days: 'Last 7 Days',
      date30Days: 'Last 30 Days',
      resetFilters: 'Reset Filters',
      showingResults: 'verified notices found',
      noResultsTitle: 'No matching obituary notices found',
      noResultsBody: 'Try widening your Taluk or Panchayat selection, or clear search keywords.',
      viewMemorial: 'Open Memorial',
      watchLive: 'Live Rites',
    },
    profile: {
      verifiedSeal: 'Verified ✓',
      verifiedBy: 'Confirmed by',
      houseName: 'House Name (Veettu Peru)',
      age: 'Age',
      years: 'Years',
      organDonorHonor: 'Organ Donation Honour',
      eyeDonorHonor: 'Eye Donation Honour',
      publicViewing: 'Public Viewing (Pothudarshanam)',
      finalRites: 'Final Rites & Service Schedule',
      openGoogleMaps: 'Directions on Google Maps',
      familyTreeTitle: 'Bereaved Family',
      biographyTitle: 'Life & Remembrance',
      tabOverview: 'Memorial Overview',
      tabTributes: 'Condolences & Voice Tributes',
      tabPosterStudio: 'Poster & Status Studio',
      tabLiveStream: 'Live Rites & Attendance',
      tabQrAndCare: 'QR Plaque & Green Memorial',
      qrTitle: 'QR Code Memorial Plaque',
      qrSubtitle: 'Scannable permanent memorial link suitable for headstones, framed portraits, and prayer cards.',
      downloadQrPlaque: 'Download QR Plaque (PNG)',
      copyMemorialLink: 'Copy Memorial URL',
      linkCopied: 'Memorial link copied',
      condolenceTitle: 'Offer a Tribute',
      aiAssistantTitle: 'Condolence Writing Assistant',
      aiAssistantNote: 'Draft a respectful message in English, Malayalam, or Hindi using AI or curated Kerala templates.',
      relationshipLabel: 'Relationship',
      toneLabel: 'Tone',
      messageLangLabel: 'Language',
      generateWithAi: 'Draft with Gemini AI',
      generatingAi: 'Drafting respectfully...',
      useCuratedTemplate: 'Use Curated Offline Template',
      useInTribute: 'Insert Into Tribute Form',
      writeTributeTitle: 'Written Tribute',
      yourName: 'Your Full Name',
      yourLocation: 'City / Country (e.g. Dubai, Kottayam)',
      yourMessage: 'Condolence Message',
      postTribute: 'Publish Tribute',
      voiceTributeTitle: 'Record a Voice-Note Tribute',
      startRecording: 'Start Voice Recording',
      stopRecording: 'Stop Recording',
      recordingInProgress: 'Recording audio tribute...',
      saveVoiceTribute: 'Publish Voice Tribute',
      discardRecording: 'Discard & Re-record',
      tributeWallTitle: 'Memorial Tribute Wall',
      posterStudioTitle: 'Auto Condolence Poster & WhatsApp Status Studio',
      posterStudioSubtitle: 'Generate dignified, culturally aligned tribute cards with your family attribution.',
      templateFaith: 'Cultural Template',
      formatPoster: 'Memorial Poster (4:5)',
      formatStatus: 'WhatsApp Status (9:16)',
      senderAttributionLabel: 'Sender Attribution',
      senderPlaceholder: 'e.g., With heartfelt prayers — Mathew & Family, London',
      customLineLabel: 'Optional Tribute Line',
      downloadPoster: 'Download Poster (PNG)',
      liveTitle: '360° & Multi-Camera Live Rites',
      privateStreamGate: 'Password-Protected Family Stream (RTMP)',
      enterPasscode: 'Enter Family Access Code',
      unlockStream: 'Unlock Stream',
      wrongPasscode: 'Incorrect access code. Please confirm with the family coordinator.',
      cameraAngle: 'Camera View',
      virtualAttendanceTitle: 'Virtual Attendance Register',
      markAttendance: 'Sign Attendance Register',
      attendanceRecorded: 'Your virtual presence has been recorded for the family.',
      remembranceTitle: 'Annual Remembrance (Sradham / Chatham) Reminders',
      remembranceSubtitle: 'Receive a quiet WhatsApp or SMS reminder prior to annual remembrance rites.',
      subscribeReminder: 'Set Remembrance Reminder',
      reminderSaved: 'Remembrance reminder scheduled.',
      greenMemorialTitle: 'Green Memorials & Charitable Tributes',
      greenMemorialSubtitle: 'Honour a cherished life by planting a native sapling in Kerala or sponsoring an Annadanam meal.',
      plantTree: 'Plant a Memorial Tree',
      sponsorAnnadanam: 'Sponsor Annadanam',
      issueCertificate: 'Create Tribute & Certificate',
      downloadCertificate: 'Download Certificate (PNG)',
      reportFake: 'Report Unverified / Fake Notice',
      familyTakedown: 'Family Takedown Request',
      moderationLogged: 'Your request has been logged with our verification desk.',
    },
    services: {
      title: 'Verified Funeral Services Directory',
      subtitle: 'Transparent rates, live availability status, and direct contact with vetted providers across Kerala.',
      filterDistrict: 'District',
      filterCategory: 'Service Category',
      allCategories: 'All Service Categories',
      verifiedAgency: 'Verified Agency ✓',
      available: 'Available Now',
      busy: 'Currently Busy',
      updatedLabel: 'Updated',
      responseLabel: 'Avg. Response',
      callAgency: 'Call Direct',
      whatsappAgency: 'WhatsApp',
      bookService: 'Book Service',
      bookingModalTitle: 'Request Service Booking',
      confirmBooking: 'Submit Booking Request',
      bookingConfirmed: 'Booking request recorded. The agency coordinator will contact you shortly.',
      categories: {
        ambulance_hearse: '24x7 AC Ambulance & Hearse',
        freezer_box: 'Mobile Freezer Box',
        pandal_seating: 'Pandal, Seating, Coffins & Sound',
        florists: 'Florists & Wreaths',
        event_companies: 'Funeral Event Coordination',
        catering: 'Post-Funeral Catering',
        livestream_crews: 'Live-Stream Crews',
        cemetery_coordination: 'Cemetery / Crematorium Coordination',
      },
    },
    nri: {
      title: '24x7 NRI Emergency Care & Newspaper Desk',
      subtitle: 'Single-window coordination for Malayali families abroad, newspaper obituary forwarding, and civil documentation guidance.',
      disclaimerBanner:
        'Partner Guidance Notice: This portal is an independent community service and is not an official Government of Kerala website. K-SMART and repatriation guides are provided for family assistance.',
      helplineCardTitle: 'Immediate NRI Family Coordination Desk',
      helplineFormTitle: 'Log an NRI Assistance Request',
      submitNriRequest: 'Request Immediate Callback',
      nriRequestLogged: 'NRI care ticket logged. Our Kottayam coordination desk will reach out on WhatsApp/phone.',
      newspaperTitle: 'One-Click Newspaper Obituary Ad Forwarder',
      newspaperSubtitle: 'Prepare and forward verified obituary details to leading Kerala dailies with edition tariff estimates.',
      selectNewspaper: 'Select Newspaper',
      selectEdition: 'Edition',
      selectSize: 'Column Format',
      estimatedTariff: 'Estimated Tariff',
      forwardToDesk: 'Forward Notice to Ad Desk',
      newspaperForwarded: 'Newspaper notice request prepared and queued for confirmation.',
      ksmartTitle: 'K-SMART Death Registration & Repatriation Guidance',
      ksmartSubtitle: 'Essential documentation checklist for families coordinating locally or from overseas.',
      griefTitle: 'Free Grief Counseling & Bereavement Helplines',
      griefSubtitle: 'Confidential emotional support available through verified Kerala community counselors.',
    },
    common: {
      close: 'Close',
      submit: 'Submit',
      cancel: 'Cancel',
      all: 'All',
      backToDirectory: 'Back to Directory',
      faithLabels: {
        christian: 'Christian',
        hindu: 'Hindu',
        muslim: 'Muslim',
        secular: 'Secular',
      },
    },
    footer: {
      tagline: 'Dignified digital memorials and verified funeral coordination for Kerala and the global Malayali community.',
      portalsTitle: 'Family & Partner Portals',
      quickLinksTitle: 'Public Directory',
      disclaimer:
        'Independent civic memorial platform launching with the Kottayam District Pilot across all 14 districts of Kerala. Not affiliated with any government department.',
      copyright: '© 2026 Kerala Obituary & Funeral Services Portal. All rights reserved.',
    },
  },
  ml: {
    brandName: 'കേരള മെമ്മോറിയൽ',
    nav: {
      home: 'ഹോം',
      directory: 'ചരമവാർത്തകൾ',
      services: 'സേവനങ്ങൾ',
      nriCare: 'പ്രവാസി സഹായം',
      submitNotice: 'വാർത്ത നൽകുക',
      login: 'ലോഗിൻ',
      admin: 'അഡ്മിൻ',
      agency: 'ഏജൻസി',
      account: 'അക്കൗണ്ട്',
    },
    helpline: {
      label: '24x7 കേരള എമർജൻസി & പ്രവാസി ഹെൽപ്പ്‌ലൈൻ',
      nriDesk: 'അന്താരാഷ്ട്ര വാട്സ്ആപ്പ് & യാത്രാ സഹായ ഡെസ്ക്',
      availability: '24 മണിക്കൂറും സജീവം · കോട്ടയം പൈലറ്റ് കേന്ദ്രം',
      callNow: '+91 481 256 0108',
    },
    home: {
      pilotIndicator: 'കോട്ടയം പൈലറ്റ് സജീവം · 14 ജില്ലകളും സജ്ജം',
      heroTitle: 'ആദരവോടും അന്തസ്സോടും കൂടി ഓരോ ജീവിതത്തെയും ഓർമ്മിക്കാം',
      heroSubtitle:
        'കോട്ടയം ജില്ലയിലെയും കേരളത്തിലെ 14 ജില്ലകളിലെയും സ്ഥിരീകരിച്ച ചരമവാർത്തകൾ, ഡിജിറ്റൽ സ്മാരകങ്ങൾ, 24x7 സംസ്കാര സേവനങ്ങൾ എന്നിവയ്ക്കായുള്ള വിശ്വസ്ത പോർട്ടൽ.',
      searchPlaceholder: 'പേര് അല്ലെങ്കിൽ വീട്ടുപേര് തിരയുക...',
      allDistricts: 'എല്ലാ 14 ജില്ലകളും',
      allTaluks: 'എല്ലാ താലൂക്കുകളും',
      searchButton: 'തിരയുക',
      districtSectionTitle: '14 ജില്ലാ ചരമവാർത്താ ഡയറക്ടറി',
      districtSectionSubtitle:
        'ജില്ല, താലൂക്ക്, പഞ്ചായത്ത്/മുനിസിപ്പാലിറ്റി, ഇടവക/ക്ഷേത്രം/മഹല്ല് എന്നിവ അനുസരിച്ച് സ്ഥിരീകരിച്ച വാർത്തകൾ കണ്ടെത്തുക.',
      pilotActiveTag: 'പൈലറ്റ് സജീവം',
      readyTag: 'സജ്ജം',
      noticesCount: 'വാർത്തകൾ',
      latestTitle: 'ഏറ്റവും പുതിയ സ്ഥിരീകരിച്ച ചരമവാർത്തകൾ',
      latestSubtitle: 'ഇടവക, ക്ഷേത്രം, മഹല്ല് അല്ലെങ്കിൽ കുടുംബ സ്ഥിരീകരണത്തിന് ശേഷമാണ് ഓരോ വാർത്തയും പ്രസിദ്ധീകരിക്കുന്നത്.',
      viewAllObituaries: 'എല്ലാ വാർത്തകളും കാണുക',
      servicesBannerTitle: 'സംസ്കാര ശുശ്രൂഷാ സേവനങ്ങളും പ്രവാസി സഹായവും',
      servicesBannerBody:
        'സ്ഥിരീകരിച്ച 24x7 എസി ആംബുലൻസ്, മൊബൈൽ ഫ്രീസർ, ഫ്ലോറിസ്റ്റുകൾ, ലൈവ്-സ്ട്രീം ടീമുകൾ, പ്രവാസി എമർജൻസി കോർഡിനേറ്റർമാർ എന്നിവരുമായി നേരിട്ട് ബന്ധപ്പെടുക.',
      exploreServices: 'സേവനങ്ങൾ കാണുക',
      nriBannerCta: 'പ്രവാസി സഹായവും പത്രപ്പരസ്യവും',
    },
    directory: {
      title: 'കേരള ചരമവാർത്താ ഡയറക്ടറി',
      subtitle: '14 ജില്ലകളിലെയും സ്ഥിരീകരിച്ച ചരമവാർത്തകൾ താലൂക്ക്, തദ്ദേശ സ്ഥാപനം, ഇടവക/ക്ഷേത്രം/മഹല്ല് പ്രകാരം തിരയുക.',
      searchLabel: 'പേര് / വീട്ടുപേര്',
      searchPlaceholder: 'ഉദാ: തോമസ് കുര്യൻ അല്ലെങ്കിൽ കല്ലുപുരയ്ക്കൽ',
      districtLabel: 'ജില്ല (14)',
      talukLabel: 'താലൂക്ക്',
      localBodyLabel: 'പഞ്ചായത്ത് / മുനിസിപ്പാലിറ്റി',
      institutionLabel: 'ഇടവക / ക്ഷേത്രം / മഹല്ല്',
      dateFilterLabel: 'തീയതി',
      dateAll: 'എല്ലാ തീയതികളും',
      date7Days: 'കഴിഞ്ഞ 7 ദിവസം',
      date30Days: 'കഴിഞ്ഞ 30 ദിവസം',
      resetFilters: 'ഫിൽട്ടറുകൾ മാറ്റുക',
      showingResults: 'സ്ഥിരീകരിച്ച വാർത്തകൾ ലഭ്യമാണ്',
      noResultsTitle: 'അനുയോജ്യമായ വാർത്തകൾ കണ്ടെത്തിയില്ല',
      noResultsBody: 'താലൂക്ക് അല്ലെങ്കിൽ പഞ്ചായത്ത് തിരഞ്ഞെടുപ്പ് മാറ്റി വീണ്ടും ശ്രമിക്കുക.',
      viewMemorial: 'സ്മാരകം കാണുക',
      watchLive: 'തത്സമയ സംപ്രേഷണം',
    },
    profile: {
      verifiedSeal: 'സ്ഥിരീകരിച്ചത് ✓',
      verifiedBy: 'സ്ഥിരീകരണം:',
      houseName: 'വീട്ടുപേര്',
      age: 'വയസ്സ്',
      years: 'വയസ്സ്',
      organDonorHonor: 'അവയവദാന ബഹുമതി',
      eyeDonorHonor: 'നേത്രദാന ബഹുമതി',
      publicViewing: 'പൊതുദർശനം',
      finalRites: 'സംസ്കാര ശുശ്രൂഷാ വിവരങ്ങൾ',
      openGoogleMaps: 'ഗൂഗിൾ മാപ്പിൽ വഴി കാണുക',
      familyTreeTitle: 'കുടുംബാംഗങ്ങൾ',
      biographyTitle: 'ജീവിതരേഖയും ഓർമ്മകളും',
      tabOverview: 'വിവരങ്ങൾ',
      tabTributes: 'അനുശോചനവും ശബ്ദസന്ദേശവും',
      tabPosterStudio: 'പോസ്റ്റർ & സ്റ്റാറ്റസ്',
      tabLiveStream: 'തത്സമയ സംപ്രേഷണം',
      tabQrAndCare: 'QR ഫലകവും സ്മരണയും',
      qrTitle: 'QR കോഡ് സ്മാരക ഫലകം',
      qrSubtitle: 'കല്ലറകളിലും ഫോട്ടോ ഫ്രെയിമുകളിലും പ്രിന്റ് ചെയ്യാവുന്ന സ്ഥിരമായ ഡിജിറ്റൽ സ്മാരക QR കോഡ്.',
      downloadQrPlaque: 'QR ഫലകം ഡൗൺലോഡ് (PNG)',
      copyMemorialLink: 'ലിങ്ക് പകർത്തുക',
      linkCopied: 'സ്മാരക ലിങ്ക് പകർത്തി',
      condolenceTitle: 'അനുശോചനം രേഖപ്പെടുത്തുക',
      aiAssistantTitle: 'അനുശോചന സന്ദേശ സഹായി',
      aiAssistantNote: 'മലയാളം, ഇംഗ്ലീഷ്, ഹിന്ദി ഭാഷകളിൽ അനുയോജ്യമായ അനുശോചന സന്ദേശങ്ങൾ തയ്യാറാക്കാം.',
      relationshipLabel: 'ബന്ധം',
      toneLabel: 'ശൈലി',
      messageLangLabel: 'ഭാഷ',
      generateWithAi: 'AI സഹായത്തോടെ തയ്യാറാക്കുക',
      generatingAi: 'സന്ദേശം തയ്യാറാക്കുന്നു...',
      useCuratedTemplate: 'തയ്യാറാക്കിയ മാതൃക ഉപയോഗിക്കുക',
      useInTribute: 'ഫോമിലേക്ക് ചേർക്കുക',
      writeTributeTitle: 'എഴുതിയ അനുശോചനം',
      yourName: 'നിങ്ങളുടെ പേര്',
      yourLocation: 'സ്ഥലം / രാജ്യം (ഉദാ: ദുബായ്, കോട്ടയം)',
      yourMessage: 'അനുശോചന സന്ദേശം',
      postTribute: 'അനുശോചനം പ്രസിദ്ധീകരിക്കുക',
      voiceTributeTitle: 'ശബ്ദസന്ദേശ അനുശോചനം റെക്കോർഡ് ചെയ്യുക',
      startRecording: 'റെക്കോർഡിംഗ് ആരംഭിക്കുക',
      stopRecording: 'നിർത്തുക',
      recordingInProgress: 'ശബ്ദം റെക്കോർഡ് ചെയ്യുന്നു...',
      saveVoiceTribute: 'ശബ്ദസന്ദേശം പ്രസിദ്ധീകരിക്കുക',
      discardRecording: 'വീണ്ടും റെക്കോർഡ് ചെയ്യുക',
      tributeWallTitle: 'അനുശോചന മതിൽ',
      posterStudioTitle: 'അനുശോചന പോസ്റ്റർ & വാട്സ്ആപ്പ് സ്റ്റാറ്റസ് സ്റ്റുഡിയോ',
      posterStudioSubtitle: 'നിങ്ങളുടെ പേരും കുടുംബപ്പേരും ചേർത്ത് മാന്യമായ അനുശോചന കാർഡുകൾ തയ്യാറാക്കാം.',
      templateFaith: 'സാംസ്കാരിക മാതൃക',
      formatPoster: 'പോസ്റ്റർ (4:5)',
      formatStatus: 'വാട്സ്ആപ്പ് സ്റ്റാറ്റസ് (9:16)',
      senderAttributionLabel: 'അയക്കുന്നയാളുടെ പേര്',
      senderPlaceholder: 'ഉദാ: പ്രാർത്ഥനയോടെ — മാത്യു & കുടുംബം, ലണ്ടൻ',
      customLineLabel: 'അധിക സന്ദേശം (ഐച്ഛികം)',
      downloadPoster: 'പോസ്റ്റർ ഡൗൺലോഡ് (PNG)',
      liveTitle: '360° & മൾട്ടി-ക്യാമറ തത്സമയ സംപ്രേഷണം',
      privateStreamGate: 'പാസ്‌വേഡ് സംരക്ഷിത സ്വകാര്യ സംപ്രേഷണം (RTMP)',
      enterPasscode: 'കുടുംബ ആക്സസ് കോഡ് നൽകുക',
      unlockStream: 'സംപ്രേഷണം തുറക്കുക',
      wrongPasscode: 'ആക്സസ് കോഡ് ശരിയല്ല. ദയവായി കുടുംബാംഗങ്ങളുമായി ബന്ധപ്പെടുക.',
      cameraAngle: 'ക്യാമറ വ്യൂ',
      virtualAttendanceTitle: 'വെർച്വൽ ഹാജർ രജിസ്റ്റർ',
      markAttendance: 'ഹാജർ രേഖപ്പെടുത്തുക',
      attendanceRecorded: 'നിങ്ങളുടെ വെർച്വൽ സാന്നിധ്യം രേഖപ്പെടുത്തി.',
      remembranceTitle: 'വാർഷിക ഓർമ്മ (ശ്രാദ്ധം / ചാത്തം) റിമൈൻഡർ',
      remembranceSubtitle: 'വാർഷിക ഓർമ്മ ദിനത്തിന് മുമ്പായി വാട്സ്ആപ്പ് അല്ലെങ്കിൽ എസ്എംഎസ് ഓർമ്മപ്പെടുത്തൽ ലഭിക്കും.',
      subscribeReminder: 'റിമൈൻഡർ സജ്ജമാക്കുക',
      reminderSaved: 'ഓർമ്മപ്പെടുത്തൽ വിജയകരമായി രേഖപ്പെടുത്തി.',
      greenMemorialTitle: 'ഹരിത സ്മാരകവും അന്നദാനവും',
      greenMemorialSubtitle: 'പ്രിയപ്പെട്ടവരുടെ സ്മരണയ്ക്കായി ഒരു വൃക്ഷത്തൈ നടുകയോ അന്നദാനം സ്പോൺസർ ചെയ്യുകയോ ചെയ്യാം.',
      plantTree: 'സ്മാരക വൃക്ഷം നടുക',
      sponsorAnnadanam: 'അന്നദാനം സ്പോൺസർ ചെയ്യുക',
      issueCertificate: 'സർട്ടിഫിക്കറ്റ് തയ്യാറാക്കുക',
      downloadCertificate: 'സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് (PNG)',
      reportFake: 'വ്യാജ വാർത്ത റിപ്പോർട്ട് ചെയ്യുക',
      familyTakedown: 'കുടുംബ നീക്കംചെയ്യൽ അഭ്യർത്ഥന',
      moderationLogged: 'നിങ്ങളുടെ അഭ്യർത്ഥന പരിശോധനയ്ക്കായി രേഖപ്പെടുത്തി.',
    },
    services: {
      title: 'സ്ഥിരീകരിച്ച സംസ്കാര സേവന ഡയറക്ടറി',
      subtitle: 'കേരളത്തിലുടനീളം വിശ്വസ്തരായ സേവനദാതാക്കളുടെ തത്സമയ ലഭ്യതയും നിരക്കുകളും നേരിട്ടുള്ള ബന്ധപ്പെടലും.',
      filterDistrict: 'ജില്ല',
      filterCategory: 'സേവന വിഭാഗം',
      allCategories: 'എല്ലാ സേവനങ്ങളും',
      verifiedAgency: 'സ്ഥിരീകരിച്ച ഏജൻസി ✓',
      available: 'ഇപ്പോൾ ലഭ്യമാണ്',
      busy: 'തിരക്കിലാണ്',
      updatedLabel: 'പുതുക്കിയത്',
      responseLabel: 'പ്രതികരണ സമയം',
      callAgency: 'വിളിക്കുക',
      whatsappAgency: 'വാട്സ്ആപ്പ്',
      bookService: 'സേവനം ബുക്ക് ചെയ്യുക',
      bookingModalTitle: 'സേവന ബുക്കിംഗ് അഭ്യർത്ഥന',
      confirmBooking: 'ബുക്കിംഗ് സ്ഥിരീകരിക്കുക',
      bookingConfirmed: 'ബുക്കിംഗ് അഭ്യർത്ഥന രേഖപ്പെടുത്തി. ഏജൻസി ഉടൻ ബന്ധപ്പെടും.',
      categories: {
        ambulance_hearse: '24x7 എസി ആംബുലൻസ് & ഹേഴ്സ്',
        freezer_box: 'മൊബൈൽ ഫ്രീസർ ബോക്സ്',
        pandal_seating: 'പന്തൽ, ഇരിപ്പിടം, പെട്ടി & സൗണ്ട്',
        florists: 'ഫ്ലോറിസ്റ്റുകൾ & റീത്തുകൾ',
        event_companies: 'സംസ്കാര ഇവന്റ് ഏകോപനം',
        catering: 'സംസ്കാരാനന്തര കാറ്ററിംഗ്',
        livestream_crews: 'തത്സമയ സംപ്രേഷണ ടീമുകൾ',
        cemetery_coordination: 'സെമിത്തേരി / ശ്മശാന ഏകോപനം',
      },
    },
    nri: {
      title: '24x7 പ്രവാസി എമർജൻസി & പത്രപ്പരസ്യ ഡെസ്ക്',
      subtitle: 'വിദേശത്തുള്ള മലയാളി കുടുംബങ്ങൾക്കായി ഏകജാലക ഏകോപനവും പത്രപ്പരസ്യ സഹായവും.',
      disclaimerBanner:
        'അറിയിപ്പ്: ഇത് ഒരു സ്വതന്ത്ര സേവന പോർട്ടലാണ്, കേരള സർക്കാരിന്റെ ഔദ്യോഗിക വെബ്‌സൈറ്റല്ല. K-SMART വിവരങ്ങൾ കുടുംബങ്ങളുടെ സഹായത്തിനായി മാത്രം നൽകുന്നതാണ്.',
      helplineCardTitle: 'അടിയന്തര പ്രവാസി സഹായ കേന്ദ്രം',
      helplineFormTitle: 'പ്രവാസി സഹായ അഭ്യർത്ഥന നൽകുക',
      submitNriRequest: 'അടിയന്തര കോൾബാക്ക് അഭ്യർത്ഥിക്കുക',
      nriRequestLogged: 'നിങ്ങളുടെ അഭ്യർത്ഥന രേഖപ്പെടുത്തി. കോട്ടയം ഡെസ്ക് ഉടൻ വാട്സ്ആപ്പിൽ ബന്ധപ്പെടും.',
      newspaperTitle: 'പത്ര ചരമവാർത്താ പരസ്യ ഫോർവേഡർ',
      newspaperSubtitle: 'പ്രമുഖ മലയാളം പത്രങ്ങളിലേക്ക് എഡിഷനും നിരക്കും തിരഞ്ഞെടുത്ത് വാർത്ത കൈമാറാം.',
      selectNewspaper: 'പത്രം തിരഞ്ഞെടുക്കുക',
      selectEdition: 'എഡിഷൻ',
      selectSize: 'പരസ്യ വലുപ്പം',
      estimatedTariff: 'ഏകദേശ നിരക്ക്',
      forwardToDesk: 'പരസ്യ ഡെസ്കിലേക്ക് കൈമാറുക',
      newspaperForwarded: 'പത്രപ്പരസ്യ അഭ്യർത്ഥന തയ്യാറാക്കി കൈമാറി.',
      ksmartTitle: 'K-SMART മരണ രജിസ്ട്രേഷൻ & മൃതദേഹ കൈമാറ്റ മാർഗ്ഗനിർദ്ദേശം',
      ksmartSubtitle: 'നാട്ടിലും വിദേശത്തുമുള്ള കുടുംബങ്ങൾക്കായുള്ള പ്രധാന രേഖകളുടെ പട്ടിക.',
      griefTitle: 'സൗജന്യ മനഃശാസ്ത്ര കൗൺസിലിംഗ് & ആശ്വാസ ഹെൽപ്പ്‌ലൈനുകൾ',
      griefSubtitle: 'ദുഃഖസമയത്ത് ആശ്വാസത്തിനായി കേരളത്തിലെ അംഗീകൃത കൗൺസിലർമാരുടെ സേവനം.',
    },
    common: {
      close: 'അടയ്ക്കുക',
      submit: 'സമർപ്പിക്കുക',
      cancel: 'റദ്ദാക്കുക',
      all: 'എല്ലാം',
      backToDirectory: 'ഡയറക്ടറിയിലേക്ക് മടങ്ങുക',
      faithLabels: {
        christian: 'ക്രിസ്ത്യൻ',
        hindu: 'ഹിന്ദു',
        muslim: 'മുസ്ലിം',
        secular: 'മതേതരം',
      },
    },
    footer: {
      tagline: 'കേരളത്തിനും ആഗോള മലയാളി സമൂഹത്തിനും വേണ്ടിയുള്ള ആദരണീയ ഡിജിറ്റൽ സ്മാരക പോർട്ടൽ.',
      portalsTitle: 'കുടുംബ & പങ്കാളി പോർട്ടലുകൾ',
      quickLinksTitle: 'പൊതു വിഭാഗങ്ങൾ',
      disclaimer:
        'കോട്ടയം ജില്ലാ പൈലറ്റോടെ കേരളത്തിലെ 14 ജില്ലകളിലും പ്രവർത്തിക്കുന്ന സ്വതന്ത്ര പൊതുസ്മാരക പോർട്ടൽ. ഒരു സർക്കാർ സ്ഥാപനവുമായും ഔദ്യോഗിക ബന്ധമില്ല.',
      copyright: '© 2026 കേരള ഒബിച്വറി & ഫ്യൂണറൽ സർവീസസ് പോർട്ടൽ.',
    },
  },
  hi: {
    brandName: 'केरल मेमोरियल',
    nav: {
      home: 'मुख्य पृष्ठ',
      directory: 'श्रद्धांजलि',
      services: 'अंतिम सेवाएं',
      nriCare: 'NRI सहायता',
      submitNotice: 'सूचना दें',
      login: 'लॉगिन',
      admin: 'एडमिन',
      agency: 'एजेंसी पोर्टल',
      account: 'खाता',
    },
    helpline: {
      label: '24x7 केरल आपातकालीन एवं NRI हेल्पलाइन',
      nriDesk: 'अंतर्राष्ट्रीय व्हाट्सएप एवं समन्वय डेस्क',
      availability: '24 घंटे उपलब्ध · कोट्टयम पायलट केंद्र',
      callNow: '+91 481 256 0108',
    },
    home: {
      pilotIndicator: 'कोट्टयम पायलट सक्रिय · सभी 14 जिले तैयार',
      heroTitle: 'गरिमा और संवेदना के साथ हर जीवन को सम्मानपूर्ण स्मरण',
      heroSubtitle:
        'कोट्टयम और केरल के सभी 14 जिलों में सत्यापित शोक सूचनाएं, डिजिटल स्मारक, और 24x7 अंतिम संस्कार समन्वय सेवाएं।',
      searchPlaceholder: 'पूरा नाम या परिवार / गृह नाम (वीट्टु पेरु) खोजें...',
      allDistricts: 'सभी 14 जिले',
      allTaluks: 'सभी तालुका',
      searchButton: 'खोजें',
      districtSectionTitle: '14-जिला शोक सूचना निर्देशिका',
      districtSectionSubtitle:
        'जिला, तालुका, पंचायत या नगर पालिका और पेरिश, मंदिर या महल्लू के अनुसार सत्यापित सूचनाएं देखें।',
      pilotActiveTag: 'पायलट सक्रिय',
      readyTag: 'तैयार',
      noticesCount: 'सूचनाएं',
      latestTitle: 'नवीनतम सत्यापित शोक सूचनाएं',
      latestSubtitle: 'प्रत्येक सूचना स्थानीय संस्था अथवा परिवार की पुष्टि के बाद प्रकाशित की जाती है।',
      viewAllObituaries: 'संपूर्ण निर्देशिका देखें',
      servicesBannerTitle: 'सत्यापित अंतिम संस्कार सेवाएं एवं NRI सहायता',
      servicesBannerBody:
        '24x7 एसी एम्बुलेंस, मोबाइल फ्रीजर, पुष्प सज्जा, लाइव-स्ट्रीम टीम और NRI समन्वयकों से सीधे संपर्क करें।',
      exploreServices: 'सेवाएं देखें',
      nriBannerCta: 'NRI आपातकालीन एवं समाचार पत्र डेस्क',
    },
    directory: {
      title: 'केरल शोक सूचना निर्देशिका',
      subtitle: 'सभी 14 जिलों में तालुका, स्थानीय निकाय और समुदाय संस्था के आधार पर सत्यापित सूचनाएं खोजें।',
      searchLabel: 'नाम या गृह नाम (वीट्टु पेरु)',
      searchPlaceholder: 'उदाहरण: थॉमस कुरियन या कल्लुपुरक्कल',
      districtLabel: 'जिला (14)',
      talukLabel: 'तालुका',
      localBodyLabel: 'पंचायत / नगर पालिका',
      institutionLabel: 'पेरिश / मंदिर / महल्लू',
      dateFilterLabel: 'तिथि अवधि',
      dateAll: 'सभी तिथियां',
      date7Days: 'पिछले 7 दिन',
      date30Days: 'पिछले 30 दिन',
      resetFilters: 'फ़िल्टर रीसेट करें',
      showingResults: 'सत्यापित सूचनाएं मिलीं',
      noResultsTitle: 'कोई मेल खाती शोक सूचना नहीं मिली',
      noResultsBody: 'कृपया तालुका या पंचायत का चयन बदलें अथवा खोज शब्द हटाएं।',
      viewMemorial: 'स्मारक देखें',
      watchLive: 'लाइव प्रसारण',
    },
    profile: {
      verifiedSeal: 'सत्यापित ✓',
      verifiedBy: 'पुष्टि:',
      houseName: 'गृह नाम (वीट्टु पेरु)',
      age: 'आयु',
      years: 'वर्ष',
      organDonorHonor: 'अंगदान सम्मान',
      eyeDonorHonor: 'नेत्रदान सम्मान',
      publicViewing: 'अंतिम दर्शन (पोतुदर्शनम)',
      finalRites: 'अंतिम संस्कार एवं प्रार्थना कार्यक्रम',
      openGoogleMaps: 'गूगल मैप्स दिशा-निर्देश',
      familyTreeTitle: 'शोकाकुल परिवार',
      biographyTitle: 'जीवन परिचय एवं स्मृति',
      tabOverview: 'संपूर्ण विवरण',
      tabTributes: 'श्रद्धांजलि एवं ऑडियो संदेश',
      tabPosterStudio: 'पोस्टर एवं स्टेटस स्टूडियो',
      tabLiveStream: 'लाइव प्रसारण एवं उपस्थिति',
      tabQrAndCare: 'QR पट्टिका एवं हरित स्मारक',
      qrTitle: 'QR कोड स्मारक पट्टिका',
      qrSubtitle: 'स्मारक शिला, फोटो फ्रेम और प्रार्थना पत्रों के लिए स्थायी स्कैन योग्य QR लिंक।',
      downloadQrPlaque: 'QR पट्टिका डाउनलोड (PNG)',
      copyMemorialLink: 'लिंक कॉपी करें',
      linkCopied: 'स्मारक लिंक कॉपी किया गया',
      condolenceTitle: 'श्रद्धांजलि अर्पित करें',
      aiAssistantTitle: 'संवेदना संदेश सहायक',
      aiAssistantNote: 'अंग्रेजी, मलयालम या हिन्दी में संवेदनशील शोक संदेश तैयार करें।',
      relationshipLabel: 'संबंध',
      toneLabel: 'भाव',
      messageLangLabel: 'भाषा',
      generateWithAi: 'Gemini AI से लिखें',
      generatingAi: 'संदेश तैयार किया जा रहा है...',
      useCuratedTemplate: 'तैयार ऑफ़लाइन संदेश चुनें',
      useInTribute: 'श्रद्धांजलि बॉक्स में डालें',
      writeTributeTitle: 'लिखित श्रद्धांजलि',
      yourName: 'आपका पूरा नाम',
      yourLocation: 'शहर / देश (उदा: दुबई, कोट्टयम)',
      yourMessage: 'श्रद्धांजलि संदेश',
      postTribute: 'श्रद्धांजलि प्रकाशित करें',
      voiceTributeTitle: 'वॉइस-नोट श्रद्धांजलि रिकॉर्ड करें',
      startRecording: 'रिकॉर्डिंग शुरू करें',
      stopRecording: 'रिकॉर्डिंग रोकें',
      recordingInProgress: 'ऑडियो श्रद्धांजलि रिकॉर्ड हो रही है...',
      saveVoiceTribute: 'ऑडियो श्रद्धांजलि प्रकाशित करें',
      discardRecording: 'हटाएं एवं पुनः रिकॉर्ड करें',
      tributeWallTitle: 'श्रद्धांजलि दीवार',
      posterStudioTitle: 'श्रद्धांजलि पोस्टर एवं व्हाट्सएप स्टेटस स्टूडियो',
      posterStudioSubtitle: 'परिवार के नाम सहित सांस्कृतिक रूप से उपयुक्त श्रद्धांजलि कार्ड बनाएं।',
      templateFaith: 'सांस्कृतिक प्रारूप',
      formatPoster: 'पोस्टर (4:5)',
      formatStatus: 'व्हाट्सएप स्टेटस (9:16)',
      senderAttributionLabel: 'प्रेषक का नाम / परिवार',
      senderPlaceholder: 'उदा: गहरी संवेदना सहित — मैथ्यू एवं परिवार, लंदन',
      customLineLabel: 'अतिरिक्त संदेश (वैकल्पिक)',
      downloadPoster: 'पोस्टर डाउनलोड करें (PNG)',
      liveTitle: '360° एवं मल्टी-कैमरा लाइव अंतिम संस्कार',
      privateStreamGate: 'पासवर्ड सुरक्षित पारिवारिक प्रसारण (RTMP)',
      enterPasscode: 'पारिवारिक एक्सेस कोड दर्ज करें',
      unlockStream: 'प्रसारण खोलें',
      wrongPasscode: 'गलत कोड। कृपया परिवार समन्वयक से पुष्टि करें।',
      cameraAngle: 'कैमरा दृश्य',
      virtualAttendanceTitle: 'वर्चुअल उपस्थिति रजिस्टर',
      markAttendance: 'उपस्थिति दर्ज करें',
      attendanceRecorded: 'आपकी वर्चुअल उपस्थिति परिवार हेतु दर्ज हो गई है।',
      remembranceTitle: 'वार्षिक स्मृति (श्राद्ध / चात्तम) रिमाइंडर',
      remembranceSubtitle: 'वार्षिक पुण्यतिथि से पूर्व व्हाट्सएप या एसएमएस स्मरण प्राप्त करें।',
      subscribeReminder: 'रिमाइंडर सेट करें',
      reminderSaved: 'वार्षिक स्मरण सफलतापूर्वक सहेजा गया।',
      greenMemorialTitle: 'हरित स्मारक एवं अन्नदानम',
      greenMemorialSubtitle: 'दिवंगत आत्मा की स्मृति में वृक्षारोपण करें या अन्नदानम प्रायोजित करें।',
      plantTree: 'स्मृति वृक्ष लगाएं',
      sponsorAnnadanam: 'अन्नदानम प्रायोजित करें',
      issueCertificate: 'श्रद्धांजलि प्रमाणपत्र बनाएं',
      downloadCertificate: 'प्रमाणपत्र डाउनलोड (PNG)',
      reportFake: 'असत्यापित सूचना रिपोर्ट करें',
      familyTakedown: 'पारिवारिक हटाने का अनुरोध',
      moderationLogged: 'आपका अनुरोध सत्यापन डेस्क में दर्ज कर लिया गया है।',
    },
    services: {
      title: 'सत्यापित अंतिम संस्कार सेवा निर्देशिका',
      subtitle: 'केरल भर में पारदर्शी दरें, लाइव उपलब्धता और सत्यापित सेवा प्रदाताओं से सीधा संपर्क।',
      filterDistrict: 'जिला',
      filterCategory: 'सेवा श्रेणी',
      allCategories: 'सभी सेवा श्रेणियां',
      verifiedAgency: 'सत्यापित एजेंसी ✓',
      available: 'उपलब्ध',
      busy: 'वर्तमान में व्यस्त',
      updatedLabel: 'अपडेट',
      responseLabel: 'प्रतिक्रिया समय',
      callAgency: 'कॉल करें',
      whatsappAgency: 'व्हाट्सएप',
      bookService: 'सेवा बुक करें',
      bookingModalTitle: 'सेवा बुकिंग अनुरोध',
      confirmBooking: 'बुकिंग की पुष्टि करें',
      bookingConfirmed: 'आपका बुकिंग अनुरोध दर्ज कर लिया गया है। समन्वयक शीघ्र संपर्क करेगा।',
      categories: {
        ambulance_hearse: '24x7 एसी एम्बुलेंस एवं शव वाहन',
        freezer_box: 'मोबाइल फ्रीजर बॉक्स',
        pandal_seating: 'पंडाल, बैठक, ताबूत एवं साउंड',
        florists: 'पुष्प सज्जा एवं माला',
        event_companies: 'अंतिम संस्कार समन्वय कंपनियां',
        catering: 'संस्कारोत्तर भोजन (कैटरिंग)',
        livestream_crews: 'लाइव-स्ट्रीम टीम',
        cemetery_coordination: 'कब्रिस्तान / श्मशान समन्वय',
      },
    },
    nri: {
      title: '24x7 NRI आपातकालीन सहायता एवं समाचार पत्र डेस्क',
      subtitle: 'विदेश में रहने वाले परिवारों के लिए एकल समन्वय, समाचार पत्र शोक विज्ञापन और दस्तावेज़ मार्गदर्शन।',
      disclaimerBanner:
        'मार्गदर्शन सूचना: यह एक स्वतंत्र सामुदायिक सेवा पोर्टल है, केरल सरकार की आधिकारिक वेबसाइट नहीं है। K-SMART और स्वदेश वापसी जानकारी केवल परिवार की सहायता के लिए है।',
      helplineCardTitle: 'तत्काल NRI परिवार समन्वय डेस्क',
      helplineFormTitle: 'NRI सहायता अनुरोध दर्ज करें',
      submitNriRequest: 'तत्काल कॉलबैक अनुरोध भेजें',
      nriRequestLogged: 'NRI सहायता अनुरोध दर्ज हो गया है। कोट्टयम डेस्क शीघ्र व्हाट्सएप पर संपर्क करेगा।',
      newspaperTitle: 'वन-क्लिक समाचार पत्र शोक विज्ञापन फॉरवर्डर',
      newspaperSubtitle: 'केरल के प्रमुख समाचार पत्रों के लिए संस्करण और अनुमानित शुल्क सहित सूचना भेजें।',
      selectNewspaper: 'समाचार पत्र चुनें',
      selectEdition: 'संस्करण',
      selectSize: 'विज्ञापन आकार',
      estimatedTariff: 'अनुमानित शुल्क',
      forwardToDesk: 'विज्ञापन डेस्क को भेजें',
      newspaperForwarded: 'समाचार पत्र विज्ञापन अनुरोध पुष्टि हेतु अग्रेषित किया गया।',
      ksmartTitle: 'K-SMART मृत्यु प्रमाणपत्र एवं स्वदेश वापसी मार्गदर्शन',
      ksmartSubtitle: 'स्थानीय एवं अंतर्राष्ट्रीय समन्वय हेतु आवश्यक दस्तावेजों की मार्गदर्शिका।',
      griefTitle: 'निःशुल्क शोक परामर्श एवं भावनात्मक सहायता हेल्पलाइन',
      griefSubtitle: 'सत्यापित केरल सामुदायिक परामर्शदाताओं द्वारा गोपनीय भावनात्मक सहयोग।',
    },
    common: {
      close: 'बंद करें',
      submit: 'जमा करें',
      cancel: 'रद्द करें',
      all: 'सभी',
      backToDirectory: 'निर्देशिका पर लौटें',
      faithLabels: {
        christian: 'ईसाई',
        hindu: 'हिन्दू',
        muslim: 'मुस्लिम',
        secular: 'धर्मनिरपेक्ष',
      },
    },
    footer: {
      tagline: 'केरल और विश्व भर के मलयाली परिवारों के लिए गरिमामय डिजिटल स्मारक और अंतिम सेवा पोर्टल।',
      portalsTitle: 'परिवार एवं भागीदार पोर्टल',
      quickLinksTitle: 'सार्वजनिक निर्देशिका',
      disclaimer:
        'कोट्टयम पायलट के साथ केरल के सभी 14 जिलों में संचालित स्वतंत्र सामुदायिक मंच। किसी सरकारी विभाग से संबद्ध नहीं।',
      copyright: '© 2026 केरल ऑबिचुअरी एवं फ्यूनरल सर्विसेज पोर्टल। सर्वाधिकार सुरक्षित।',
    },
  },
};
