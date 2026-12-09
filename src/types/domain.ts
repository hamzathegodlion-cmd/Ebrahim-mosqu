export type Language = 'am' | 'en' | 'ar';

export type UserRole = 'admin' | 'ustaz' | 'family' | 'student' | 'guest';

export type LearningLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'advanced'
  | 'excellent';

export type LetterGrade =
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D'
  | 'F';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type LessonType = 'hifz' | 'murajaah' | 'tilawah';
export type RevisionStatus = 'needs_revision' | 'satisfactory' | 'strong';
export type AssessmentPeriod = 'daily' | 'weekly' | 'monthly' | 'semester';
export type SuggestionCategory = 'education' | 'activities' | 'website' | 'community' | 'other';
export type SuggestionStatus = 'new' | 'reviewed' | 'in_progress' | 'addressed' | 'archived';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  isActive: boolean;
  preferredLang: Language;
  linkedEntityId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AnnouncementItem {
  id: string;
  titleAm: string;
  titleEn: string;
  titleAr: string;
  bodyAm: string;
  bodyEn: string;
  bodyAr: string;
  date: string;
}

export interface SiteContent {
  heroDescriptionAm: string;
  heroDescriptionEn: string;
  heroDescriptionAr: string;
  aboutAm: string;
  aboutEn: string;
  aboutAr: string;
  missionAm: string;
  missionEn: string;
  missionAr: string;
  visionAm: string;
  visionEn: string;
  visionAr: string;
  communityRoleAm: string;
  communityRoleEn: string;
  communityRoleAr: string;
  quranEducationAm: string;
  quranEducationEn: string;
  quranEducationAr: string;
  contactPhone: string;
  contactEmail: string;
  contactAddressAm: string;
  contactAddressEn: string;
  contactAddressAr: string;
  contactHoursAm: string;
  contactHoursEn: string;
  contactHoursAr: string;
  socialLinks?: {
    telegram?: string;
    youtube?: string;
    facebook?: string;
  };
  mapLat: number;
  mapLng: number;
  showDeveloperCredit: boolean;
  announcements: AnnouncementItem[];
  updatedAt?: unknown;
}

export interface ProgramItem {
  id: string;
  slug: string;
  titleAm: string;
  titleEn: string;
  titleAr: string;
  descriptionAm: string;
  descriptionEn: string;
  descriptionAr: string;
  scheduleNote?: string;
  isPublished: boolean;
  sortOrder: number;
}

export interface BankAccount {
  id: string;
  accountHolder: string;
  bankName: string;
  accountNumber: string;
  currency: string;
  branchInfo?: string;
  purposeAm?: string;
  purposeEn?: string;
  purposeAr?: string;
  isActive: boolean;
  isPublic: boolean;
  sortOrder: number;
}

export interface ContributionRecord {
  id: string;
  amount: number;
  currency: string;
  dateReceived: string;
  purpose: string;
  paymentMethod: string;
  referenceNumber?: string;
  donorNote?: string;
  notes?: string;
  verificationStatus: 'reported_by_visitor' | 'verified_received';
  createdAt?: unknown;
}

export interface PublicSuggestion {
  id: string;
  senderName?: string;
  senderContact?: string;
  category: SuggestionCategory;
  message: string;
  status: SuggestionStatus;
  adminNotes?: string;
  createdAt?: unknown;
}

export interface TeacherProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  specialization?: string;
  isActive: boolean;
}

export interface FamilyProfile {
  id: string;
  guardianName: string;
  email: string;
  phone?: string;
  address?: string;
  isActive: boolean;
}

export interface ClassGroup {
  id: string;
  name: string;
  programSlug: string;
  teacherId: string;
  teacherName: string;
  teacherEmail: string;
  schedule?: string;
  isActive: boolean;
}

export interface StudentProfile {
  id: string;
  studentCode: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  familyId: string;
  familyName?: string;
  familyEmail: string;
  teacherId: string;
  teacherName?: string;
  teacherEmail: string;
  classId: string;
  className?: string;
  studentEmail?: string;
  portalEnabled: boolean;
  currentLevel: LearningLevel;
  suggestedLevel?: LearningLevel;
  enrollmentDate: string;
  isActive: boolean;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  className?: string;
  teacherId: string;
  teacherEmail: string;
  familyEmail: string;
  studentEmail?: string;
  date: string;
  status: AttendanceStatus;
  notes?: string;
}

export interface QuranLesson {
  id: string;
  studentId: string;
  studentName: string;
  classId?: string;
  teacherId: string;
  teacherName?: string;
  teacherEmail: string;
  familyEmail: string;
  studentEmail?: string;
  date: string;
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  additionalSurahNote?: string;
  lessonType: LessonType;
  evaluation?: string;
  comments?: string;
  tajweedNotes?: string;
  revisionStatus?: RevisionStatus;
  nextTarget?: string;
  memorizationConfirmed: boolean;
}

export interface AssessmentScores {
  memorization?: number | null;
  tajweed?: number | null;
  pronunciation?: number | null;
  revision?: number | null;
  fluency?: number | null;
}

export interface AssessmentRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  teacherId: string;
  teacherEmail: string;
  familyEmail: string;
  studentEmail?: string;
  periodType: AssessmentPeriod;
  semesterName?: string;
  date: string;
  scores: AssessmentScores;
  calculatedScore: number;
  calculatedLetter: LetterGrade;
  finalLetter?: LetterGrade;
  isApproved: boolean;
  approvedByEmail?: string;
  teacherComments?: string;
  suggestedLevel?: LearningLevel;
  approvedLevel?: LearningLevel;
  levelApproved?: boolean;
  changeLog?: string[];
}

export interface AchievementRecord {
  id: string;
  studentId: string;
  studentName: string;
  teacherId: string;
  teacherEmail: string;
  familyEmail: string;
  studentEmail?: string;
  category: 'surah' | 'juz' | 'memorization' | 'attendance' | 'tajweed' | 'milestone';
  title: string;
  description?: string;
  date: string;
  isApproved: boolean;
  certificateIssued: boolean;
}

export interface MessageRecord {
  id: string;
  senderUid: string;
  senderEmail: string;
  senderName: string;
  senderRole: 'admin' | 'ustaz' | 'family' | 'student';
  recipientType: 'family' | 'student' | 'class' | 'ustaz';
  familyEmail?: string;
  studentEmail?: string;
  teacherEmail?: string;
  studentId?: string;
  classId?: string;
  subject: string;
  body: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface NotificationItem {
  id: string;
  recipientEmail: string;
  type: 'absence' | 'lesson' | 'grade' | 'message' | 'announcement' | 'report' | 'account';
  titleAm: string;
  titleEn: string;
  titleAr: string;
  bodyAm?: string;
  bodyEn?: string;
  bodyAr?: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface GradeWeights {
  memorization: number;
  tajweed: number;
  pronunciation: number;
  revision: number;
  fluency: number;
}

export interface InstitutionSettings {
  weights: GradeWeights;
  showClassAverageToFamilies: boolean;
  enableStudentMessaging: boolean;
  activeSemester: string;
  updatedAt?: unknown;
}

export interface AuditLogEntry {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  category: 'people' | 'finance' | 'academic' | 'content' | 'settings';
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}
