import type { InstitutionSettings, ProgramItem, SiteContent } from '../types/domain';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroDescriptionAm:
    'ኢብራሂም መስጂድ ለቁርኣን ትምህርት፣ ለአምልኮና ለማህበረሰብ አንድነት የተቋቋመ ሰላማዊ ማዕከል ነው። ይህ መግለጫ በአስተዳደሩ ሊስተካከል ይችላል።',
  heroDescriptionEn:
    'Ibrahim Masjid is a peaceful center dedicated to Qur’an education, worship, and community service. Admins can update this description at any time.',
  heroDescriptionAr:
    'مسجد إبراهيم مركز هادئ مخصص لتعليم القرآن الكريم والعبادة وخدمة المجتمع. يمكن للإدارة تعديل هذا الوصف في أي وقت.',
  aboutAm:
    'ኢብራሂም መስጂድ በተማሪዎች፣ በቤተሰቦችና በኡስታዞች መካከል የተቀናጀ የቁርኣን ትምህርትና ኢስላማዊ ሥነ-ምግባርን ለማጠናከር የተገነባ ማዕከል ነው። (በአስተዳደሩ የሚሞላ የተረጋገጠ መረጃ)',
  aboutEn:
    'Ibrahim Masjid serves as a structured learning and community space connecting students, families, and qualified teachers around the Holy Qur’an. (Editable placeholder awaiting verified history from Admin.)',
  aboutAr:
    'يعمل مسجد إبراهيم على توفير بيئة تعليمية منظمة تربط الطلاب والأسر بالمعلمين حول كتاب الله الكريم. (نص قابل للتعديل من الإدارة عند توفر المعلومات المعتمدة.)',
  missionAm:
    'ቁርኣንን በትክክል የሚያነብ፣ የሚሃፍዝና በሥነ-ምግባሩ ምሳሌ የሚሆን ትውልድ ማፍራት።',
  missionEn:
    'To nurture a generation that recites, memorizes, and lives by the teachings of the Qur’an with sincerity and good character.',
  missionAr:
    'تنشئة جيل يتلو كتاب الله ويحفظه ويتخلق بأخلاقه بإخلاص وإتقان.',
  visionAm:
    'ለሁሉም የማህበረሰብ ክፍሎች ግልጽ፣ ታማኝና ቀላል የቁርኣን ትምህርት ማዕከል መሆን።',
  visionEn:
    'To be a transparent, welcoming, and accessible center of Qur’anic learning for every family.',
  visionAr:
    'أن يكون المسجد منارة موثوقة وسهلة الوصول لتعليم القرآن الكريم لكل أسرة.',
  communityRoleAm:
    'ዕለታዊ ሰላቶችን ማስተናገድ፣ ወላጆችን ከትምህርት ጋር ማገናኘትና ማህበራዊ ትብብርን ማጠናከር።',
  communityRoleEn:
    'Hosting daily prayers, partnering closely with parents, and supporting community harmony.',
  communityRoleAr:
    'إقامة الصلوات، والشراكة المباشرة مع أولياء الأمور، وتعزيز التكافل المجتمعي.',
  quranEducationAm:
    'የቁርኣን ትምህርታችን በሂፍዝ፣ በቲላዋ፣ በተጅዊድና በሙራጃዓ ላይ የተመሠረተ ነው።',
  quranEducationEn:
    'Our Qur’an curriculum balances memorization (Hifz), fluent recitation (Tilawah), Tajweed rules, and consistent revision.',
  quranEducationAr:
    'يجمع منهجنا القرآني بين الحفظ والتلاوة وأحكام التجويد والمراجعة المنتظمة.',
  contactPhone: '',
  contactEmail: '',
  contactAddressAm: 'አድራሻ በአስተዳደሩ ሲረጋገጥ እዚህ ይታያል።',
  contactAddressEn: 'Verified physical address will appear here once added by Admin.',
  contactAddressAr: 'سيظهر العنوان المعتمد هنا فور إضافته من الإدارة.',
  contactHoursAm: 'ዕለታዊ የሰላትና የትምህርት ሰዓታት',
  contactHoursEn: 'Open daily for prayers and scheduled Qur’an classes',
  contactHoursAr: 'مفتوح يومياً للصلوات وحلقات تعليم القرآن',
  socialLinks: {},
  mapLat: 9.0192,
  mapLng: 38.7525,
  showDeveloperCredit: true,
  announcements: [],
};

export const DEFAULT_PROGRAMS: Omit<ProgramItem, 'id'>[] = [
  {
    slug: 'hifz',
    titleAm: 'ሂፍዝ — የቁርኣን ሽምደዳ',
    titleEn: "Hifz — Qur'an Memorization",
    titleAr: 'الحفظ — تحفيظ القرآن الكريم',
    descriptionAm: 'በተማሪው ፍጥነትና አቅም የተደራጀ የዕለት ተዕለት የቁርኣን መሃፈዝ ፕሮግራም።',
    descriptionEn: 'Structured daily Qur’an memorization paced thoughtfully for each student.',
    descriptionAr: 'برنامج يومي منظم لحفظ القرآن الكريم يناسب قدرة كل طالب.',
    scheduleNote: 'Morning & Afternoon Circles',
    isPublished: true,
    sortOrder: 1,
  },
  {
    slug: 'tilawah',
    titleAm: 'ቲላዋ — የቁርኣን ንባብ',
    titleEn: "Tilawah — Qur'an Recitation",
    titleAr: 'التلاوة — إتقان القراءة',
    descriptionAm: 'ቁርኣንን ከመጀመሪያው ጀምሮ በጥራትና በእርጋታ ለመቅራት የሚያስችል ትምህርት።',
    descriptionEn: 'Developing smooth, accurate Qur’an recitation directly with an Ustaz.',
    descriptionAr: 'تطوير مهارات القراءة السليمة للقرآن الكريم مباشرة مع الأستاذ.',
    scheduleNote: 'Daily Reading Sessions',
    isPublished: true,
    sortOrder: 2,
  },
  {
    slug: 'murajaah',
    titleAm: 'ሙራጃዓ — የመሃፈዝ ክለሳ',
    titleEn: "Muraja'ah — Revision",
    titleAr: 'المراجعة — تثبيت المحفوظ',
    descriptionAm: 'ቀደም ሲል የተሃፈዙ ሱራዎችና ጁዞች እንዳይረሱ መደበኛ የክለሳ ክፍለ-ጊዜ።',
    descriptionEn: 'Dedicated revision cycles ensuring previously memorized Surahs stay firm.',
    descriptionAr: 'جلسات مراجعة منتظمة لتثبيت السور والأجزاء المحفوظة.',
    scheduleNote: 'Weekly & Daily Review',
    isPublished: true,
    sortOrder: 3,
  },
  {
    slug: 'tajweed',
    titleAm: 'ተጅዊድ — የአነባበብ ሕግጋት',
    titleEn: 'Tajweed — Recitation Rules',
    titleAr: 'التجويد — أحكام التلاوة',
    descriptionAm: 'የፊደላትን መውጫ፣ መድንና የቁርኣን አነባበብ ሕግጋትን በቀላል መንገድ መማር።',
    descriptionEn: 'Clear, practical instruction in Makharij, Madd, and Tajweed foundations.',
    descriptionAr: 'تعليم عملي واضح لمخارج الحروف والمدود وأحكام التجويد.',
    scheduleNote: 'Interactive Practical Study',
    isPublished: true,
    sortOrder: 4,
  },
  {
    slug: 'manners',
    titleAm: 'ኢስላማዊ ሥነ-ምግባር',
    titleEn: 'Islamic Manners & Character',
    titleAr: 'الآداب والأخلاق الإسلامية',
    descriptionAm: 'ታማኝነትን፣ ለወላጆች ክብርን፣ ሰላምንና መልካም ባህሪን በተግባር ማስተማር።',
    descriptionEn: 'Nurturing respect for parents, honesty, humility, and compassionate character.',
    descriptionAr: 'غرس بر الوالدين والصدق والتواضع والأخلاق الفاضلة.',
    scheduleNote: 'Integrated Weekly Guidance',
    isPublished: true,
    sortOrder: 5,
  },
];

export const DEFAULT_SETTINGS: InstitutionSettings = {
  weights: {
    memorization: 30,
    tajweed: 25,
    pronunciation: 15,
    revision: 15,
    fluency: 15,
  },
  showClassAverageToFamilies: true,
  enableStudentMessaging: true,
  activeSemester: 'Semester 1 — 2026',
};
