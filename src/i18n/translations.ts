import type { Language } from '../types/domain';

export const LANGUAGE_META: Record<Language, { label: string; nativeLabel: string; dir: 'ltr' | 'rtl' }> = {
  am: { label: 'Amharic', nativeLabel: 'አማርኛ', dir: 'ltr' },
  en: { label: 'English', nativeLabel: 'English', dir: 'ltr' },
  ar: { label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl' },
};

export interface Translations {
  brandName: string;
  nav: {
    home: string;
    about: string;
    quranEducation: string;
    programs: string;
    support: string;
    suggestions: string;
    contact: string;
    login: string;
    dashboard: string;
    logout: string;
    developer: string;
  };
  hero: {
    title: string;
    learnAboutBtn: string;
    exploreQuranBtn: string;
    loginBtn: string;
    announcementsTitle: string;
    noAnnouncements: string;
  };
  about: {
    title: string;
    subtitle: string;
    missionTitle: string;
    visionTitle: string;
    communityRoleTitle: string;
    activitiesTitle: string;
  };
  quranEdu: {
    title: string;
    subtitle: string;
    pillars: {
      hifzTitle: string;
      hifzDesc: string;
      tilawahTitle: string;
      tilawahDesc: string;
      tajweedTitle: string;
      tajweedDesc: string;
      murajaahTitle: string;
      murajaahDesc: string;
      mannersTitle: string;
      mannersDesc: string;
      growthTitle: string;
      growthDesc: string;
    };
    surahExplorerTitle: string;
    surahExplorerSubtitle: string;
    searchSurahPlaceholder: string;
    ayahsUnit: string;
    aiHelperTitle: string;
    aiHelperSubtitle: string;
    aiPromptPlaceholder: string;
    aiAskBtn: string;
    aiLoading: string;
  };
  programs: {
    title: string;
    subtitle: string;
    scheduleLabel: string;
    empty: string;
  };
  support: {
    title: string;
    subtitle: string;
    instructionsTitle: string;
    instructionsBody: string;
    bankAccountsTitle: string;
    accountHolder: string;
    bankName: string;
    accountNumber: string;
    currency: string;
    branch: string;
    purpose: string;
    copyAccount: string;
    copied: string;
    noAccounts: string;
    reportTitle: string;
    reportNote: string;
    amount: string;
    dateSent: string;
    paymentMethod: string;
    referenceNumber: string;
    donorNote: string;
    submitReport: string;
    reportSuccess: string;
  };
  suggestions: {
    title: string;
    subtitle: string;
    nameLabel: string;
    contactLabel: string;
    categoryLabel: string;
    messageLabel: string;
    submitBtn: string;
    successMsg: string;
    privacyNote: string;
    categories: {
      education: string;
      activities: string;
      website: string;
      community: string;
      other: string;
    };
  };
  contact: {
    title: string;
    subtitle: string;
    phoneLabel: string;
    emailLabel: string;
    addressLabel: string;
    hoursLabel: string;
    mapTitle: string;
    nearbyTitle: string;
    nearbySubtitle: string;
    nearbyBtn: string;
    nearbyPlaceholder: string;
    verifiedOnlyNote: string;
  };
  developer: {
    title: string;
    name: string;
    role: string;
    creditLine: string;
    inquiryLine: string;
    phoneLabel: string;
    phoneNumber: string;
    separationNote: string;
  };
  login: {
    title: string;
    subtitle: string;
    googleBtn: string;
    signingIn: string;
    securityNote: string;
    unlinkedTitle: string;
    unlinkedDesc: string;
    deactivatedTitle: string;
    deactivatedDesc: string;
    backHome: string;
  };
  roles: {
    admin: string;
    ustaz: string;
    family: string;
    student: string;
    guest: string;
  };
  adminMenu: {
    dashboard: string;
    people: string;
    classes: string;
    reports: string;
    finance: string;
    suggestions: string;
    website: string;
    settings: string;
  };
  ustazMenu: {
    dashboard: string;
    students: string;
    attendance: string;
    lessons: string;
    grades: string;
    messages: string;
    reports: string;
    profile: string;
  };
  familyMenu: {
    dashboard: string;
    children: string;
    attendance: string;
    progress: string;
    messages: string;
    reports: string;
    profile: string;
  };
  studentMenu: {
    progress: string;
    lessons: string;
    attendance: string;
    grades: string;
    achievements: string;
    messages: string;
    profile: string;
  };
  common: {
    save: string;
    cancel: string;
    edit: string;
    add: string;
    delete: string;
    activate: string;
    deactivate: string;
    active: string;
    inactive: string;
    published: string;
    hidden: string;
    search: string;
    filter: string;
    all: string;
    date: string;
    status: string;
    actions: string;
    notes: string;
    loading: string;
    noData: string;
    savedSuccess: string;
    errorOccurred: string;
    downloadPdf: string;
    approve: string;
    approved: string;
    pendingReview: string;
    notifications: string;
    markRead: string;
    noNotifications: string;
    send: string;
    close: string;
    selectChild: string;
    classAverage: string;
    sampleDataBtn: string;
    sampleDataNote: string;
    resetAllDataBtn: string;
    resetAllDataConfirm: string;
    resetAllDataSuccess: string;
    aiSummaryBtn: string;
    printCertificate: string;
  };
  academic: {
    present: string;
    absent: string;
    late: string;
    excused: string;
    hifz: string;
    murajaah: string;
    tilawah: string;
    needs_revision: string;
    satisfactory: string;
    strong: string;
    beginner: string;
    elementary: string;
    intermediate: string;
    advanced: string;
    excellent: string;
    memorization: string;
    tajweed: string;
    pronunciation: string;
    revision: string;
    fluency: string;
    daily: string;
    weekly: string;
    monthly: string;
    yearly: string;
    semester: string;
    confirmedMilestone: string;
    lessonOnly: string;
  };
  suggestionStatus: {
    new: string;
    reviewed: string;
    in_progress: string;
    addressed: string;
    archived: string;
  };
  finance: {
    verifiedReceived: string;
    reportedByVisitor: string;
    verifyPayment: string;
    publicVisible: string;
    internalOnly: string;
    auditHistory: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  am: {
    brandName: 'ኢብራሂም መስጂድ',
    nav: {
      home: 'መነሻ',
      about: 'ስለ መስጂዱ',
      quranEducation: 'የቁርኣን ትምህርት',
      programs: 'ፕሮግራሞች',
      support: 'መስጂዱን ይደግፉ',
      suggestions: 'ሀሳብና አስተያየት',
      contact: 'ያግኙን',
      login: 'ግባ',
      dashboard: 'ዳሽቦርድ',
      logout: 'ውጣ',
      developer: 'ስለ ገንቢው',
    },
    hero: {
      title: 'ልቦችን በቁርኣን ብርሃን መምራት።',
      learnAboutBtn: 'ስለ መስጂዱ ይወቁ',
      exploreQuranBtn: 'የቁርኣን ትምህርት ይመልከቱ',
      loginBtn: 'ወደ መለያ ይግቡ',
      announcementsTitle: 'የመስጂዱ ማስታወቂያዎች',
      noAnnouncements: 'በአሁኑ ጊዜ አዲስ ማስታወቂያ የለም።',
    },
    about: {
      title: 'ስለ ኢብራሂም መስጂድ',
      subtitle: 'ለእምነት፣ ለቁርኣን እውቀትና ለማህበረሰብ አገልግሎት የተዘጋጀ ማዕከል።',
      missionTitle: 'ተልዕኳችን',
      visionTitle: 'ራዕያችን',
      communityRoleTitle: 'በማህበረሰቡ ውስጥ ያለን ሚና',
      activitiesTitle: 'ትምህርታዊና ማህበራዊ እንቅስቃሴዎች',
    },
    quranEdu: {
      title: 'የቁርኣን ትምህርት',
      subtitle: 'ቁርኣንን በትክክል መቅራት፣ መሃፈዝና በሥነ-ምግባር መኖር።',
      pillars: {
        hifzTitle: 'የቁርኣን ሂፍዝ (መሃፈዝ)',
        hifzDesc: 'የተማሪዎችን ዕድሜና አቅም ያገናዘበ የተደራጀ የቃል ሽምደዳ ፕሮግራም።',
        tilawahTitle: 'ትክክለኛ ንባብ (ቲላዋ)',
        tilawahDesc: 'ቁርኣንን በጥራት፣ በእርጋታና በትክክለኛ አነባበብ መቅራት።',
        tajweedTitle: 'የተጅዊድ ሕግጋት',
        tajweedDesc: 'የፊደላትን መውጫና የቁርኣን አነባበብ ሕግጋትን በተግባር መማር።',
        murajaahTitle: 'ሙራጃዓ (ክለሳ)',
        murajaahDesc: 'የተሃፈዙ የቁርኣን ክፍሎች እንዳይረሱ ቀጣይነት ያለው ክለሳ።',
        mannersTitle: 'ኢስላማዊ ሥነ-ምግባር (አደብ)',
        mannersDesc: 'የነብዩን (ሰ.ዐ.ወ) ውብ ሥነ-ምግባር፣ ክብርና ታማኝነት መላበስ።',
        growthTitle: 'ቀጣይነት ያለው እድገት',
        growthDesc: 'ከኡስታዞችና ከወላጆች ጋር በመተባበር የተማሪዎችን እድገት መከታተል።',
      },
      surahExplorerTitle: 'የ114ቱ ሱራዎች ማውጫ',
      surahExplorerSubtitle: 'የተረጋገጠ የአያት ብዛት መረጃ (ጠቅላላ 6,236 አያቶች)።',
      searchSurahPlaceholder: 'ሱራ በቁጥር ወይም በስም ይፈልጉ...',
      ayahsUnit: 'አያቶች',
      aiHelperTitle: 'የቁርኣን ትምህርት ረዳት',
      aiHelperSubtitle: 'ስለ ተጅዊድ፣ የመሃፈዝ ዘዴዎችና የትምህርት መርሃ-ግብር ይጠይቁ።',
      aiPromptPlaceholder: 'ምሳሌ፡ ጀማሪ ተማሪዎች ቁርኣንን እንዴት በቀላሉ መሃፈዝ ይችላሉ?',
      aiAskBtn: 'ጥያቄ ላክ',
      aiLoading: 'ምላሽ በማዘጋጀት ላይ...',
    },
    programs: {
      title: 'የትምህርት ፕሮግራሞች',
      subtitle: 'በኢብራሂም መስጂድ የሚሰጡ መደበኛና ልዩ ፕሮግራሞች።',
      scheduleLabel: 'መርሃ-ግብር',
      empty: 'በአሁኑ ጊዜ የታተመ ፕሮግራም የለም።',
    },
    support: {
      title: 'መስጂዱን ይደግፉ',
      subtitle: 'ለኢብራሂም መስጂድ የቁርኣን ትምህርትና የማህበረሰብ አገልግሎት አስተዋጽኦ ያድርጉ።',
      instructionsTitle: 'የድጋፍ መመሪያ',
      instructionsBody: 'ከታች በተዘረዘሩት የተረጋገጡ የመስጂዱ የባንክ ሂሳቦች በቀጥታ ድጋፍ ማድረግ ይችላሉ። የሂሳብ ቁጥሩን ለመቅዳት "ቁጥሩን ቅዳ" የሚለውን ይጫኑ።',
      bankAccountsTitle: 'የተፈቀዱ የመስጂዱ የባንክ ሂሳቦች',
      accountHolder: 'የሂሳብ ባለቤት',
      bankName: 'የባንክ ስም',
      accountNumber: 'የሂሳብ ቁጥር',
      currency: 'ምንዛሬ',
      branch: 'ቅርንጫፍ',
      purpose: 'የድጋፍ ዓላማ',
      copyAccount: 'ቁጥሩን ቅዳ',
      copied: 'ተቀድቷል!',
      noAccounts: 'በአሁኑ ጊዜ ለሕዝብ የታተመ የባንክ ሂሳብ የለም።',
      reportTitle: 'የላኩትን ድጋፍ ያሳውቁ (አማራጭ)',
      reportNote: 'ይህ ቅጽ ድጋፍ መላክዎን ለአስተዳደሩ ለማሳወቅ ብቻ ነው። ክፍያው በአስተዳደሩ ከተረጋገጠ በኋላ ብቻ እንደተቀበለ ይመዘገባል።',
      amount: 'መጠን',
      dateSent: 'የተላከበት ቀን',
      paymentMethod: 'የክፍያ ዘዴ',
      referenceNumber: 'የደረሰኝ / ማጣቀሻ ቁጥር',
      donorNote: 'ማስታወሻ',
      submitReport: 'ማሳወቂያ ላክ',
      reportSuccess: 'መረጃዎ ለአስተዳደሩ ደርሷል። ከተረጋገጠ በኋላ ይመዘገባል።',
    },
    suggestions: {
      title: 'ሀሳብና አስተያየት',
      subtitle: 'ያለ መለያ መስጂዱንና ትምህርቱን ለማሻሻል ሀሳብዎን ያጋሩ።',
      nameLabel: 'ስምዎ (አማራጭ)',
      contactLabel: 'ስልክ ወይም ኢሜይል (አማራጭ)',
      categoryLabel: 'ዘርፍ',
      messageLabel: 'ሀሳብዎ / አስተያየትዎ',
      submitBtn: 'ሀሳብ ላክ',
      successMsg: 'አመሰግናለሁ! ሀሳብዎ በተሳካ ሁኔታ ለመስጂዱ አስተዳደር ደርሷል።',
      privacyNote: 'ሀሳብዎ ለአስተዳደሩ ብቻ የሚታይ ሲሆን ለሕዝብ አይታተምም።',
      categories: {
        education: 'ትምህርት',
        activities: 'የመስጂድ እንቅስቃሴዎች',
        website: 'የድረ-ገጽ ማሻሻያ',
        community: 'የማህበረሰብ ሀሳቦች',
        other: 'ሌላ',
      },
    },
    contact: {
      title: 'ያግኙን',
      subtitle: 'ከኢብራሂም መስጂድ አስተዳደር ጋር ለመገናኘት የተረጋገጡ አድራሻዎች።',
      phoneLabel: 'ስልክ ቁጥር',
      emailLabel: 'ኢሜይል',
      addressLabel: 'አድራሻ',
      hoursLabel: 'የአገልግሎት ሰዓት',
      mapTitle: 'የመስጂዱ ካርታ',
      nearbyTitle: 'አካባቢያዊ የማህበረሰብ መረጃ',
      nearbySubtitle: 'በመስጂዱ አቅራቢያ ያሉ መንገዶችንና አገልግሎቶችን በGoogle Maps ይፈልጉ።',
      nearbyBtn: 'አካባቢውን ፈልግ',
      nearbyPlaceholder: 'ምሳሌ፡ በአቅራቢያ ያሉ የህዝብ ትራንስፖርት ማቆሚያዎች',
      verifiedOnlyNote: 'የሚታዩት መረጃዎች በመስጂዱ አስተዳደር የተረጋገጡ ብቻ ናቸው።',
    },
    developer: {
      title: 'ስለ ድረ-ገጹ ገንቢ',
      name: 'Hamza Maqsood',
      role: 'የድረ-ገጽ ገንቢ (Website Developer)',
      creditLine: 'በ Hamza Maqsood የተነደፈና የተገነባ።',
      inquiryLine: 'ለድረ-ገጽ ግንባታ ጥያቄዎች ወይም ለቴክኒክ እገዛ ገንቢውን ያግኙ።',
      phoneLabel: 'የገንቢው ስልክ ቁጥር',
      phoneNumber: '0986428693',
      separationNote: 'ይህ የቴክኒክ ገንቢው መረጃ ሲሆን የኢብራሂም መስጂድ ይፋዊ የአስተዳደር ወኪል አድራሻ አይደለም።',
    },
    login: {
      title: 'ወደ ኢብራሂም መስጂድ መግቢያ',
      subtitle: 'ለአስተዳዳሪ፣ ለኡስታዝ፣ ለቤተሰብና ለተማሪ የተገናኘ ደህንነቱ የተጠበቀ መግቢያ።',
      googleBtn: 'በGoogle መለያ ይግቡ',
      signingIn: 'በመግባት ላይ...',
      securityNote: 'የእርስዎ ሚና በመስጂዱ ዳታቤዝ ውስጥ ባለው የተመዘገበ ኢሜይል በራስ-ሰር ይለያል። ማንም ሰው ራሱን እንደ አስተዳዳሪ መመዝገብ አይችልም።',
      unlinkedTitle: 'መለያዎ ከመስጂዱ ጋር ገና አልተገናኘም',
      unlinkedDesc: 'በተሳካ ሁኔታ ገብተዋል፣ ነገር ግን ይህ ኢሜይል እንደ ኡስታዝ፣ ቤተሰብ ወይም ተማሪ በመስጂዱ አስተዳደር ገና አልተመዘገበም። እባክዎ አስተዳደሩን ያነጋግሩ።',
      deactivatedTitle: 'መለያው ታግዷል',
      deactivatedDesc: 'መለያዎ በአሁኑ ጊዜ ንቁ አይደለም። እባክዎ የመስጂዱን አስተዳደር ያነጋግሩ።',
      backHome: 'ወደ መነሻ ገጽ ተመለስ',
    },
    roles: {
      admin: 'አስተዳዳሪ (Admin)',
      ustaz: 'ኡስታዝ',
      family: 'ቤተሰብ',
      student: 'ተማሪ',
      guest: 'እንግዳ',
    },
    adminMenu: {
      dashboard: 'ዳሽቦርድ',
      people: 'ሰዎች',
      classes: 'ክፍሎች',
      reports: 'ሪፖርቶች',
      finance: 'የመስጂዱ ፋይናንስ',
      suggestions: 'ሀሳቦች',
      website: 'የድረ-ገጽ ይዘት',
      settings: 'ቅንብሮች',
    },
    ustazMenu: {
      dashboard: 'ዳሽቦርድ',
      students: 'ተማሪዎቼ',
      attendance: 'ክትትል (Attendance)',
      lessons: 'የቁርኣን ትምህርቶች',
      grades: 'ውጤትና እድገት',
      messages: 'መልዕክቶች',
      reports: 'ሪፖርቶች',
      profile: 'መገለጫ',
    },
    familyMenu: {
      dashboard: 'ዳሽቦርድ',
      children: 'ልጆቼ',
      attendance: 'የክትትል ሁኔታ',
      progress: 'የቁርኣን እድገት',
      messages: 'መልዕክቶች',
      reports: 'ሪፖርቶች',
      profile: 'መገለጫ',
    },
    studentMenu: {
      progress: 'እድገቴ',
      lessons: 'ትምህርቶቼ',
      attendance: 'ክትትሌ',
      grades: 'ውጤቶቼ',
      achievements: 'ሽልማቶቼ',
      messages: 'መልዕክቶች',
      profile: 'መገለጫ',
    },
    common: {
      save: 'አስቀምጥ',
      cancel: 'ሰርዝ',
      edit: 'አስተካክል',
      add: 'ጨምር',
      delete: 'አጥፋ',
      activate: 'አንቃ',
      deactivate: 'አግድ',
      active: 'ንቁ',
      inactive: 'የታገደ',
      published: 'የታተመ',
      hidden: 'የተደበቀ',
      search: 'ፈልግ...',
      filter: 'አጣራ',
      all: 'ሁሉም',
      date: 'ቀን',
      status: 'ሁኔታ',
      actions: 'ተግባራት',
      notes: 'ማስታወሻ',
      loading: 'በመጫን ላይ...',
      noData: 'ምንም መረጃ አልተገኘም።',
      savedSuccess: 'በተሳካ ሁኔታ ተቀምጧል።',
      errorOccurred: 'ስህተት ተፈጥሯል። እባክዎ ደግመው ይሞክሩ።',
      downloadPdf: 'PDF ሪፖርት አውርድ',
      approve: 'አጽድቅ',
      approved: 'የጸደቀ',
      pendingReview: 'በኡስታዝ ግምገማ ላይ',
      notifications: 'ማሳወቂያዎች',
      markRead: 'እንደተነበበ ምልክት አድርግ',
      noNotifications: 'አዲስ ማሳወቂያ የለም።',
      send: 'ላክ',
      close: 'ዝጋ',
      selectChild: 'ልጅ ይምረጡ',
      classAverage: 'የክፍል አማካይ',
      sampleDataBtn: 'የሙከራ ናሙና መረጃ ጫን',
      sampleDataNote: 'ለልማትና ለሙከራ የተዘጋጀ የናሙና መረጃ',
      resetAllDataBtn: 'ሁሉንም መረጃ ወደ ዜሮ አጽዳ',
      resetAllDataConfirm: 'ማጽዳቱን አረጋግጥ',
      resetAllDataSuccess: 'ሁሉም መረጃ ወደ ዜሮ ተመልሷል።',
      aiSummaryBtn: 'የእድገት ማጠቃለያ በAI ጻፍ',
      printCertificate: 'የምስክር ወረቀት PDF አውርድ',
    },
    academic: {
      present: 'ተገኝቷል',
      absent: 'ቀርቷል',
      late: 'ዘግይቷል',
      excused: 'በፈቃድ ቀርቷል',
      hifz: 'አዲስ መሃፈዝ (ሂፍዝ)',
      murajaah: 'ክለሳ (ሙራጃዓ)',
      tilawah: 'ንባብ (ቲላዋ)',
      needs_revision: 'ክለሳ ያስፈልጋል',
      satisfactory: 'በቂ',
      strong: 'ጠንካራ',
      beginner: 'ጀማሪ',
      elementary: 'መሠረታዊ',
      intermediate: 'መካከለኛ',
      advanced: 'ከፍተኛ',
      excellent: 'እጅግ በጣም ጥሩ',
      memorization: 'መሃፈዝ',
      tajweed: 'ተጅዊድ',
      pronunciation: 'አነባበብ',
      revision: 'ክለሳ',
      fluency: 'ቅልጥፍና',
      daily: 'ዕለታዊ',
      weekly: 'ሳምንታዊ',
      monthly: 'ወርሃዊ',
      yearly: 'ዓመታዊ',
      semester: 'ሴሚስተር',
      confirmedMilestone: 'የተረጋገጠ የመሃፈዝ ደረጃ',
      lessonOnly: 'የዕለት ትምህርት ብቻ',
    },
    suggestionStatus: {
      new: 'አዲስ',
      reviewed: 'ታይቷል',
      in_progress: 'በሂደት ላይ',
      addressed: 'ተፈትቷል',
      archived: 'ተቀምጧል',
    },
    finance: {
      verifiedReceived: 'ተረጋግጦ የደረሰ',
      reportedByVisitor: 'በላኪ የተገለጸ (ያልተረጋገጠ)',
      verifyPayment: 'ደርሷል ብለህ አረጋግጥ',
      publicVisible: 'ለሕዝብ የሚታይ',
      internalOnly: 'ውስጣዊ ብቻ',
      auditHistory: 'የለውጥ ታሪክ (Audit)',
    },
  },
  en: {
    brandName: 'Ibrahim Masjid',
    nav: {
      home: 'Home',
      about: 'About the Masjid',
      quranEducation: "Qur'an Education",
      programs: 'Programs',
      support: 'Support the Masjid',
      suggestions: 'Suggestions',
      contact: 'Contact',
      login: 'Login',
      dashboard: 'Dashboard',
      logout: 'Logout',
      developer: 'Developer',
    },
    hero: {
      title: "Guiding Hearts Through the Light of the Qur'an.",
      learnAboutBtn: 'Learn About the Masjid',
      exploreQuranBtn: "Explore Qur'an Education",
      loginBtn: 'Portal Login',
      announcementsTitle: 'Masjid Announcements',
      noAnnouncements: 'No new announcements at this time.',
    },
    about: {
      title: 'About Ibrahim Masjid',
      subtitle: 'A welcoming sanctuary dedicated to faith, Qur’anic knowledge, and community service.',
      missionTitle: 'Our Mission',
      visionTitle: 'Our Vision',
      communityRoleTitle: 'Role in the Community',
      activitiesTitle: 'Educational & Community Activities',
    },
    quranEdu: {
      title: "Qur'an Education",
      subtitle: 'Building lasting connection to the Book of Allah through structured recitation, memorization, and character.',
      pillars: {
        hifzTitle: "Qur'an Memorization (Hifz)",
        hifzDesc: 'Steady, age-appropriate memorization with verified daily tracking.',
        tilawahTitle: 'Correct Recitation (Tilawah)',
        tilawahDesc: 'Fluent, respectful recitation taught letter by letter.',
        tajweedTitle: 'Tajweed Rules',
        tajweedDesc: 'Articulation points and recitation rules practiced with qualified Ustaz.',
        murajaahTitle: "Revision (Muraja'ah)",
        murajaahDesc: 'Structured review cycles so memorized portions remain strong.',
        mannersTitle: 'Islamic Manners (Adab)',
        mannersDesc: 'Cultivating humility, honesty, respect for parents, and service.',
        growthTitle: 'Consistent Development',
        growthDesc: 'Clear cooperation between Ustaz, families, and students.',
      },
      surahExplorerTitle: '114 Surahs Reference',
      surahExplorerSubtitle: 'Verified ayah counts for every Surah (6,236 ayahs total).',
      searchSurahPlaceholder: 'Search Surah by number or name...',
      ayahsUnit: 'ayahs',
      aiHelperTitle: "Qur'an Study Companion",
      aiHelperSubtitle: 'Ask clear questions about Tajweed concepts, revision planning, or memorization tips.',
      aiPromptPlaceholder: 'Example: How should a beginner structure daily Muraja’ah?',
      aiAskBtn: 'Ask Question',
      aiLoading: 'Preparing answer...',
    },
    programs: {
      title: 'Educational Programs',
      subtitle: 'Clear, structured programs guided by qualified teachers at Ibrahim Masjid.',
      scheduleLabel: 'Schedule',
      empty: 'No published programs yet.',
    },
    support: {
      title: 'Support Ibrahim Masjid',
      subtitle: 'Transparent ways to contribute to Qur’an education and masjid operations.',
      instructionsTitle: 'Contribution Instructions',
      instructionsBody: 'You may send contributions directly using any active, approved bank account listed below. Click Copy to copy the account number accurately.',
      bankAccountsTitle: 'Approved Masjid Bank Accounts',
      accountHolder: 'Account Holder',
      bankName: 'Bank Name',
      accountNumber: 'Account Number',
      currency: 'Currency',
      branch: 'Branch',
      purpose: 'Contribution Purpose',
      copyAccount: 'Copy Number',
      copied: 'Copied!',
      noAccounts: 'No public bank accounts are currently published.',
      reportTitle: 'Notify Us of a Transfer (Optional)',
      reportNote: 'Submitting this form only notifies the Admin that you sent a transfer. It is marked as received only after Admin verification.',
      amount: 'Amount',
      dateSent: 'Date Sent',
      paymentMethod: 'Payment Method',
      referenceNumber: 'Receipt / Reference Number',
      donorNote: 'Notes',
      submitReport: 'Submit Transfer Notice',
      reportSuccess: 'Thank you. Your notice has been sent to Admin for verification.',
    },
    suggestions: {
      title: 'Public Suggestions & Feedback',
      subtitle: 'Share ideas to improve Ibrahim Masjid and our educational programs—no account needed.',
      nameLabel: 'Your Name (optional)',
      contactLabel: 'Phone or Email (optional)',
      categoryLabel: 'Category',
      messageLabel: 'Your Suggestion or Idea',
      submitBtn: 'Submit Suggestion',
      successMsg: 'Thank you! Your suggestion has been received by the Masjid administration.',
      privacyNote: 'Your submission is private to Admin and never shown publicly.',
      categories: {
        education: 'Education',
        activities: 'Masjid Activities',
        website: 'Website Improvement',
        community: 'Community Ideas',
        other: 'Other',
      },
    },
    contact: {
      title: 'Contact Ibrahim Masjid',
      subtitle: 'Verified official contact details and location map.',
      phoneLabel: 'Phone Number',
      emailLabel: 'Email Address',
      addressLabel: 'Physical Address',
      hoursLabel: 'Hours',
      mapTitle: 'Masjid Location Map',
      nearbyTitle: 'Neighborhood & Transit Info',
      nearbySubtitle: 'Ask about nearby transit stops or community landmarks using Google Maps grounding.',
      nearbyBtn: 'Search Nearby',
      nearbyPlaceholder: 'Example: Public transit or landmarks near Ibrahim Masjid',
      verifiedOnlyNote: 'Only verified information published by Admin is displayed here.',
    },
    developer: {
      title: 'About the Developer',
      name: 'Hamza Maqsood',
      role: 'Website Developer',
      creditLine: 'Designed and developed by Hamza Maqsood.',
      inquiryLine: 'For website development inquiries or technical assistance, contact the developer.',
      phoneLabel: 'Developer Contact Number',
      phoneNumber: '0986428693',
      separationNote: 'Developer contact details are separate from Ibrahim Masjid’s official administration.',
    },
    login: {
      title: 'Ibrahim Masjid Portal Login',
      subtitle: 'One connected, secure login for Admin, Ustaz, Family, and Student accounts.',
      googleBtn: 'Sign in with Google',
      signingIn: 'Signing in...',
      securityNote: 'Your role is determined strictly by your verified account in the Ibrahim Masjid database—never self-selected.',
      unlinkedTitle: 'Account Not Yet Linked',
      unlinkedDesc: 'You signed in successfully, but this email is not yet linked to an Ustaz, Family, or Student record. Please ask the Masjid Admin to register your email.',
      deactivatedTitle: 'Account Deactivated',
      deactivatedDesc: 'Your account is currently inactive. Please contact the Masjid Admin.',
      backHome: 'Back to Home',
    },
    roles: {
      admin: 'Admin',
      ustaz: 'Ustaz',
      family: 'Family',
      student: 'Student',
      guest: 'Guest',
    },
    adminMenu: {
      dashboard: 'Dashboard',
      people: 'People',
      classes: 'Classes',
      reports: 'Reports',
      finance: 'Masjid Finance',
      suggestions: 'Suggestions',
      website: 'Website Content',
      settings: 'Settings',
    },
    ustazMenu: {
      dashboard: 'Dashboard',
      students: 'My Students',
      attendance: 'Attendance',
      lessons: "Qur'an Lessons",
      grades: 'Grades & Progress',
      messages: 'Messages',
      reports: 'Reports',
      profile: 'Profile',
    },
    familyMenu: {
      dashboard: 'Dashboard',
      children: 'My Children',
      attendance: 'Attendance',
      progress: "Qur'an Progress",
      messages: 'Messages',
      reports: 'Reports',
      profile: 'Profile',
    },
    studentMenu: {
      progress: 'My Progress',
      lessons: 'My Lessons',
      attendance: 'My Attendance',
      grades: 'My Grades',
      achievements: 'My Achievements',
      messages: 'Messages',
      profile: 'Profile',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      add: 'Add',
      delete: 'Delete',
      activate: 'Activate',
      deactivate: 'Deactivate',
      active: 'Active',
      inactive: 'Inactive',
      published: 'Published',
      hidden: 'Hidden',
      search: 'Search...',
      filter: 'Filter',
      all: 'All',
      date: 'Date',
      status: 'Status',
      actions: 'Actions',
      notes: 'Notes',
      loading: 'Loading...',
      noData: 'No records found.',
      savedSuccess: 'Saved successfully.',
      errorOccurred: 'Something went wrong. Please try again.',
      downloadPdf: 'Download PDF Report',
      approve: 'Approve',
      approved: 'Approved',
      pendingReview: 'Pending Teacher Review',
      notifications: 'Notifications',
      markRead: 'Mark Read',
      noNotifications: 'No notifications yet.',
      send: 'Send',
      close: 'Close',
      selectChild: 'Select Child',
      classAverage: 'Class Average',
      sampleDataBtn: 'Load Sample Development Data',
      sampleDataNote: 'Sample development record',
      resetAllDataBtn: 'Reset All Data to Zero',
      resetAllDataConfirm: 'Confirm Reset',
      resetAllDataSuccess: 'All data has been reset to zero.',
      aiSummaryBtn: 'Draft Feedback with AI',
      printCertificate: 'Download Certificate PDF',
    },
    academic: {
      present: 'Present',
      absent: 'Absent',
      late: 'Late',
      excused: 'Excused',
      hifz: 'New Memorization (Hifz)',
      murajaah: "Revision (Muraja'ah)",
      tilawah: 'Reading (Tilawah)',
      needs_revision: 'Needs Revision',
      satisfactory: 'Satisfactory',
      strong: 'Strong',
      beginner: 'Beginner',
      elementary: 'Elementary',
      intermediate: 'Intermediate',
      advanced: 'Advanced',
      excellent: 'Excellent',
      memorization: 'Memorization',
      tajweed: 'Tajweed',
      pronunciation: 'Pronunciation',
      revision: 'Revision',
      fluency: 'Fluency',
      daily: 'Daily',
      weekly: 'Weekly',
      monthly: 'Monthly',
      yearly: 'Yearly',
      semester: 'Semester',
      confirmedMilestone: 'Confirmed Memorization Milestone',
      lessonOnly: 'Daily Lesson Record',
    },
    suggestionStatus: {
      new: 'New',
      reviewed: 'Reviewed',
      in_progress: 'In Progress',
      addressed: 'Addressed',
      archived: 'Archived',
    },
    finance: {
      verifiedReceived: 'Verified Received',
      reportedByVisitor: 'Reported by Visitor (Unverified)',
      verifyPayment: 'Verify & Record Received',
      publicVisible: 'Visible to Public',
      internalOnly: 'Internal Only',
      auditHistory: 'Audit History',
    },
  },
  ar: {
    brandName: 'مسجد إبراهيم',
    nav: {
      home: 'الرئيسية',
      about: 'عن المسجد',
      quranEducation: 'تعليم القرآن',
      programs: 'البرامج',
      support: 'دعم المسجد',
      suggestions: 'الاقتراحات',
      contact: 'اتصل بنا',
      login: 'تسجيل الدخول',
      dashboard: 'لوحة التحكم',
      logout: 'تسجيل الخروج',
      developer: 'المطور',
    },
    hero: {
      title: 'هداية القلوب بنور القرآن الكريم.',
      learnAboutBtn: 'تعرف على المسجد',
      exploreQuranBtn: 'استكشف تعليم القرآن',
      loginBtn: 'دخول البوابة',
      announcementsTitle: 'إعلانات المسجد',
      noAnnouncements: 'لا توجد إعلانات جديدة حالياً.',
    },
    about: {
      title: 'عن مسجد إبراهيم',
      subtitle: 'مركز إسلامي يجمع بين العبادة وتعليم القرآن وخدمة المجتمع.',
      missionTitle: 'رسالتنا',
      visionTitle: 'رؤيتنا',
      communityRoleTitle: 'دورنا في المجتمع',
      activitiesTitle: 'الأنشطة التعليمية والمجتمعية',
    },
    quranEdu: {
      title: 'تعليم القرآن الكريم',
      subtitle: 'تعلّم التلاوة الصحيحة والحفظ المتقن والآداب الإسلامية في بيئة هادئة.',
      pillars: {
        hifzTitle: 'حفظ القرآن الكريم',
        hifzDesc: 'برنامج منظم للحفظ يراعي قدرات الطالب ومتابعته اليومية.',
        tilawahTitle: 'التلاوة الصحيحة',
        tilawahDesc: 'تحسين القراءة والنطق السليم للآيات بإشراف الأساتذة.',
        tajweedTitle: 'أحكام التجويد',
        tajweedDesc: 'تطبيق مخارج الحروف وصفاتها وأحكام التلاوة بدقة.',
        murajaahTitle: 'المراجعة وتثبيت المحفوظ',
        murajaahDesc: 'جداول مراجعة مستمرة لضمان بقاء الحفظ متقناً.',
        mannersTitle: 'الآداب والأخلاق الإسلامية',
        mannersDesc: 'تربية الطلاب على الصدق والأدب واحترام الوالدين والناس.',
        growthTitle: 'التطوير المستمر',
        growthDesc: 'تواصل مستمر بين الأستاذ والأسرة لمتابعة تقدم الطالب.',
      },
      surahExplorerTitle: 'فهرس سور القرآن الكريم (114 سورة)',
      surahExplorerSubtitle: 'عدد الآيات المعتمد لكل سورة (المجموع 6,236 آية).',
      searchSurahPlaceholder: 'ابحث عن السورة بالاسم أو الرقم...',
      ayahsUnit: 'آية',
      aiHelperTitle: 'مساعد تعليم القرآن',
      aiHelperSubtitle: 'اسأل عن قواعد التجويد أو طرق المراجعة والحفظ.',
      aiPromptPlaceholder: 'مثال: كيف ينظم الطالب المبتدئ مراجعته اليومية؟',
      aiAskBtn: 'إرسال السؤال',
      aiLoading: 'جارٍ إعداد الإجابة...',
    },
    programs: {
      title: 'البرامج التعليمية',
      subtitle: 'البرامج المعتمدة في مسجد إبراهيم.',
      scheduleLabel: 'الموعد',
      empty: 'لا توجد برامج منشورة حالياً.',
    },
    support: {
      title: 'دعم مسجد إبراهيم',
      subtitle: 'ساهم في دعم تعليم القرآن الكريم وأنشطة المسجد بشفافية.',
      instructionsTitle: 'تعليمات التبرع',
      instructionsBody: 'يمكنكم التحويل مباشرة إلى الحسابات البنكية المعتمدة أدناه. اضغط على نسخ لنقل رقم الحساب بدقة.',
      bankAccountsTitle: 'الحسابات البنكية المعتمدة للمسجد',
      accountHolder: 'اسم صاحب الحساب',
      bankName: 'اسم البنك',
      accountNumber: 'رقم الحساب',
      currency: 'العملة',
      branch: 'الفرع',
      purpose: 'غرض التبرع',
      copyAccount: 'نسخ الرقم',
      copied: 'تم النسخ!',
      noAccounts: 'لا توجد حسابات بنكية منشورة للعامة حالياً.',
      reportTitle: 'إشعار بتحويل تبرع (اختياري)',
      reportNote: 'هذا النموذج لإشعار الإدارة فقط، ولا يُسجّل المبلغ كمستلم إلا بعد التحقق الفعلي من الإدارة.',
      amount: 'المبلغ',
      dateSent: 'تاريخ التحويل',
      paymentMethod: 'وسيلة الدفع',
      referenceNumber: 'رقم المرجع / الإيصال',
      donorNote: 'ملاحظات',
      submitReport: 'إرسال إشعار التحويل',
      reportSuccess: 'شكراً لك. تم إرسال الإشعار للإدارة للتحقق منه.',
    },
    suggestions: {
      title: 'الاقتراحات والملاحظات',
      subtitle: 'شارك أفكارك لتطوير المسجد وبرامجه دون الحاجة لحساب.',
      nameLabel: 'الاسم (اختياري)',
      contactLabel: 'رقم الهاتف أو البريد (اختياري)',
      categoryLabel: 'التصنيف',
      messageLabel: 'الاقتراح أو الفكرة',
      submitBtn: 'إرسال الاقتراح',
      successMsg: 'شكراً لك! تم استلام اقتراحك بنجاح من قبل إدارة المسجد.',
      privacyNote: 'تبقى الاقتراحات خاصة بالإدارة ولا تُنشر للعامة.',
      categories: {
        education: 'التعليم',
        activities: 'أنشطة المسجد',
        website: 'تطوير الموقع',
        community: 'أفكار مجتمعية',
        other: 'أخرى',
      },
    },
    contact: {
      title: 'تواصل معنا',
      subtitle: 'بيانات التواصل المعتمدة وخريطة موقع المسجد.',
      phoneLabel: 'رقم الهاتف',
      emailLabel: 'البريد الإلكتروني',
      addressLabel: 'العنوان',
      hoursLabel: 'ساعات العمل',
      mapTitle: 'موقع المسجد على الخريطة',
      nearbyTitle: 'معلومات المنطقة والمواصلات',
      nearbySubtitle: 'ابحث عن المعالم أو المواصلات القريبة عبر خرائط Google.',
      nearbyBtn: 'بحث في الجوار',
      nearbyPlaceholder: 'مثال: محطات المواصلات القريبة من المسجد',
      verifiedOnlyNote: 'تظهر هنا البيانات المعتمدة من الإدارة فقط.',
    },
    developer: {
      title: 'عن مطور الموقع',
      name: 'Hamza Maqsood',
      role: 'مطور مواقع إلكترونية (Website Developer)',
      creditLine: 'تصميم وتطوير: Hamza Maqsood.',
      inquiryLine: 'لاستفسارات تطوير المواقع أو الدعم الفني، يمكنكم التواصل مع المطور.',
      phoneLabel: 'رقم هاتف المطور',
      phoneNumber: '0986428693',
      separationNote: 'معلومات المطور منفصلة عن بيانات التواصل الرسمية لإدارة مسجد إبراهيم.',
    },
    login: {
      title: 'تسجيل الدخول — مسجد إبراهيم',
      subtitle: 'نظام موحد وآمن لحسابات الإدارة والأستاذ والأسرة والطالب.',
      googleBtn: 'تسجيل الدخول عبر Google',
      signingIn: 'جارٍ تسجيل الدخول...',
      securityNote: 'يتم تحديد صلاحيتك تلقائياً من قاعدة البيانات المعتمدة فقط.',
      unlinkedTitle: 'الحساب غير مرتبط بعد',
      unlinkedDesc: 'تم تسجيل الدخول بنجاح، ولكن هذا البريد الإلكتروني غير مرتبط بسجل أستاذ أو أسرة أو طالب بعد. يرجى مراجعة إدارة المسجد.',
      deactivatedTitle: 'الحساب موقوف',
      deactivatedDesc: 'حسابك غير مفعل حالياً. يرجى التواصل مع إدارة المسجد.',
      backHome: 'العودة للرئيسية',
    },
    roles: {
      admin: 'الإدارة (Admin)',
      ustaz: 'أستاذ',
      family: 'أسرة',
      student: 'طالب',
      guest: 'زائر',
    },
    adminMenu: {
      dashboard: 'لوحة التحكم',
      people: 'الأشخاص',
      classes: 'الحلقات والفصول',
      reports: 'التقارير',
      finance: 'مالية المسجد',
      suggestions: 'الاقتراحات',
      website: 'محتوى الموقع',
      settings: 'الإعدادات',
    },
    ustazMenu: {
      dashboard: 'لوحة التحكم',
      students: 'طلابي',
      attendance: 'الحضور والغياب',
      lessons: 'دروس القرآن',
      grades: 'الدرجات والتقدم',
      messages: 'الرسائل',
      reports: 'التقارير',
      profile: 'الملف الشخصي',
    },
    familyMenu: {
      dashboard: 'لوحة التحكم',
      children: 'أبنائي',
      attendance: 'سجل الحضور',
      progress: 'تقدم القرآن',
      messages: 'الرسائل',
      reports: 'التقارير',
      profile: 'الملف الشخصي',
    },
    studentMenu: {
      progress: 'تقدمي',
      lessons: 'دروسي',
      attendance: 'حضوري',
      grades: 'درجاتي',
      achievements: 'إنجازاتي',
      messages: 'الرسائل',
      profile: 'الملف الشخصي',
    },
    common: {
      save: 'حفظ',
      cancel: 'إلغاء',
      edit: 'تعديل',
      add: 'إضافة',
      delete: 'حذف',
      activate: 'تفعيل',
      deactivate: 'تعطيل',
      active: 'مفعل',
      inactive: 'معطل',
      published: 'منشور',
      hidden: 'مخفي',
      search: 'بحث...',
      filter: 'تصفية',
      all: 'الكل',
      date: 'التاريخ',
      status: 'الحالة',
      actions: 'الإجراءات',
      notes: 'ملاحظات',
      loading: 'جارٍ التحميل...',
      noData: 'لا توجد سجلات.',
      savedSuccess: 'تم الحفظ بنجاح.',
      errorOccurred: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
      downloadPdf: 'تحميل تقرير PDF',
      approve: 'اعتماد',
      approved: 'معتمد',
      pendingReview: 'بانتظار اعتماد الأستاذ',
      notifications: 'الإشعارات',
      markRead: 'تحديد كمقروء',
      noNotifications: 'لا توجد إشعارات جديدة.',
      send: 'إرسال',
      close: 'إغلاق',
      selectChild: 'اختر الابن/الابنة',
      classAverage: 'متوسط الحلقة',
      sampleDataBtn: 'تحميل بيانات تجريبية',
      sampleDataNote: 'بيانات تجريبية للتطوير',
      resetAllDataBtn: 'تصفير جميع البيانات',
      resetAllDataConfirm: 'تأكيد التصفير',
      resetAllDataSuccess: 'تم تصفير جميع البيانات بنجاح.',
      aiSummaryBtn: 'صياغة ملاحظات بالذكاء الاصطناعي',
      printCertificate: 'تحميل شهادة PDF',
    },
    academic: {
      present: 'حاضر',
      absent: 'غائب',
      late: 'متأخر',
      excused: 'بعذر',
      hifz: 'حفظ جديد',
      murajaah: 'مراجعة',
      tilawah: 'تلاوة',
      needs_revision: 'يحتاج مراجعة',
      satisfactory: 'جيد',
      strong: 'متقن',
      beginner: 'مبتدئ',
      elementary: 'أساسي',
      intermediate: 'متوسط',
      advanced: 'متقدم',
      excellent: 'ممتاز',
      memorization: 'الحفظ',
      tajweed: 'التجويد',
      pronunciation: 'النطق',
      revision: 'المراجعة',
      fluency: 'الطلاقة',
      daily: 'يومي',
      weekly: 'أسبوعي',
      monthly: 'شهري',
      yearly: 'سنوي',
      semester: 'فصلي',
      confirmedMilestone: 'إنجاز حفظ مؤكد',
      lessonOnly: 'سجل درس يومي',
    },
    suggestionStatus: {
      new: 'جديد',
      reviewed: 'تمت المراجعة',
      in_progress: 'قيد التنفيذ',
      addressed: 'تمت المعالجة',
      archived: 'مؤرشف',
    },
    finance: {
      verifiedReceived: 'مستلم ومؤكد',
      reportedByVisitor: 'مُبلّغ من المتبرع (غير مؤكد)',
      verifyPayment: 'تأكيد الاستلام',
      publicVisible: 'ظاهر للعامة',
      internalOnly: 'داخلي فقط',
      auditHistory: 'سجل التدقيق',
    },
  },
};

export function pickLocalized(
  lang: Language,
  am?: string,
  en?: string,
  ar?: string
): string {
  if (lang === 'ar') return ar || en || am || '';
  if (lang === 'en') return en || am || ar || '';
  return am || en || ar || '';
}
