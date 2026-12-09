import { useEffect, useMemo, useRef, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import {
  LayoutDashboard,
  Users,
  BookOpenCheck,
  FileBarChart2,
  Landmark,
  MessageSquare,
  Globe,
  Settings,
  Plus,
  Database,
  CheckCircle2,
  Download,
  Trash2,
  Pencil,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { db } from '../../lib/firebase';
import {
  addVerifiedContribution,
  deleteProgram,
  fetchAuditLogs,
  hasZeroResetMarker,
  resetAllDataToZero,
  saveBankAccount,
  saveClassGroup,
  saveFamily,
  saveProgram,
  saveSettings,
  saveSiteContent,
  saveStudent,
  saveTeacher,
  seedDevelopmentData,
  updateSuggestionStatus,
  verifyTransferClaim,
} from '../../lib/firestoreService';
import { useApp } from '../../contexts/AppContext';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import type {
  AchievementRecord,
  AssessmentRecord,
  AttendanceRecord,
  AuditLogEntry,
  BankAccount,
  ClassGroup,
  ContributionRecord,
  FamilyProfile,
  GradeWeights,
  LearningLevel,
  ProgramItem,
  PublicSuggestion,
  QuranLesson,
  SiteContent,
  StudentProfile,
  SuggestionStatus,
  TeacherProfile,
} from '../../types/domain';
import { summarizeAttendance } from '../../utils/academic';
import { downloadStudentReportPdf } from '../../utils/pdfReport';

type AdminTab =
  | 'dashboard'
  | 'people'
  | 'classes'
  | 'reports'
  | 'finance'
  | 'suggestions'
  | 'website'
  | 'settings';

export function AdminDashboard() {
  const { t, siteContent, programs, settings, userAccount } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmZeroReset, setConfirmZeroReset] = useState(false);
  const autoZeroCheckedRef = useRef(false);

  // Collections state
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [families, setFamilies] = useState<FamilyProfile[]>([]);
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [lessons, setLessons] = useState<QuranLesson[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [contributions, setContributions] = useState<ContributionRecord[]>([]);
  const [claims, setClaims] = useState<ContributionRecord[]>([]);
  const [suggestions, setSuggestions] = useState<PublicSuggestion[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  useEffect(() => {
    const onSnapErr = (label: string) => (err: Error) => {
      console.warn(`${label} listener notice:`, err.message);
    };
    const unsubs = [
      onSnapshot(
        collection(db, 'teachers'),
        (s) => setTeachers(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TeacherProfile, 'id'>) }))),
        onSnapErr('teachers')
      ),
      onSnapshot(
        collection(db, 'families'),
        (s) => setFamilies(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FamilyProfile, 'id'>) }))),
        onSnapErr('families')
      ),
      onSnapshot(
        collection(db, 'classes'),
        (s) => setClasses(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClassGroup, 'id'>) }))),
        onSnapErr('classes')
      ),
      onSnapshot(
        collection(db, 'students'),
        (s) => setStudents(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentProfile, 'id'>) }))),
        onSnapErr('students')
      ),
      onSnapshot(
        collection(db, 'attendanceRecords'),
        (s) =>
          setAttendance(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
          ),
        onSnapErr('attendanceRecords')
      ),
      onSnapshot(
        collection(db, 'quranLessons'),
        (s) => setLessons(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuranLesson, 'id'>) }))),
        onSnapErr('quranLessons')
      ),
      onSnapshot(
        collection(db, 'assessments'),
        (s) =>
          setAssessments(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AssessmentRecord, 'id'>) }))
          ),
        onSnapErr('assessments')
      ),
      onSnapshot(
        collection(db, 'achievements'),
        (s) =>
          setAchievements(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AchievementRecord, 'id'>) }))
          ),
        onSnapErr('achievements')
      ),
      onSnapshot(
        collection(db, 'bankAccounts'),
        (s) =>
          setBankAccounts(
            s.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<BankAccount, 'id'>) }))
              .sort((a, b) => a.sortOrder - b.sortOrder)
          ),
        onSnapErr('bankAccounts')
      ),
      onSnapshot(
        collection(db, 'contributions'),
        (s) =>
          setContributions(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContributionRecord, 'id'>) }))
          ),
        onSnapErr('contributions')
      ),
      onSnapshot(
        collection(db, 'contributionClaims'),
        (s) =>
          setClaims(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContributionRecord, 'id'>) }))
          ),
        onSnapErr('contributionClaims')
      ),
      onSnapshot(
        collection(db, 'publicSuggestions'),
        (s) =>
          setSuggestions(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PublicSuggestion, 'id'>) }))
          ),
        onSnapErr('publicSuggestions')
      ),
    ];
    return () => unsubs.forEach((u) => u());
  }, []);

  useEffect(() => {
    if (activeTab === 'finance') {
      void fetchAuditLogs()
        .then(setAuditLogs)
        .catch((err) => console.warn('auditLogs fetch notice:', err));
    }
  }, [activeTab]);

  const flash = (msg: string) => {
    setErrorMsg('');
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 3500);
  };

  const runSafe = async (fn: () => Promise<void>) => {
    setSaving(true);
    setErrorMsg('');
    try {
      await fn();
    } catch (err) {
      let msg = err instanceof Error ? err.message : t.common.errorOccurred;
      try {
        const parsed = JSON.parse(msg) as { error?: string };
        if (parsed.error) msg = parsed.error;
      } catch {
        // keep plain message
      }
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  // People tabs & forms
  const [peopleSubTab, setPeopleSubTab] = useState<'students' | 'ustaz' | 'families'>('students');
  const [peopleSearch, setPeopleSearch] = useState('');

  const [editingTeacherId, setEditingTeacherId] = useState<string | null>(null);
  const [teacherForm, setTeacherForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialization: '',
    isActive: true,
  });

  const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);
  const [familyForm, setFamilyForm] = useState({
    guardianName: '',
    email: '',
    phone: '',
    address: '',
    isActive: true,
  });

  const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
  const [studentForm, setStudentForm] = useState({
    studentCode: '',
    fullName: '',
    familyId: '',
    classId: '',
    studentEmail: '',
    portalEnabled: false,
    currentLevel: 'beginner' as LearningLevel,
    enrollmentDate: '',
    isActive: true,
  });

  // Class form
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [classForm, setClassForm] = useState({
    name: '',
    programSlug: 'hifz',
    teacherId: '',
    schedule: '',
    isActive: true,
  });

  // Reports
  const [reportStudentId, setReportStudentId] = useState('');
  const [reportPeriod, setReportPeriod] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>(
    'monthly'
  );

  // Finance forms
  const [bankForm, setBankForm] = useState({
    accountHolder: '',
    bankName: '',
    accountNumber: '',
    currency: 'ETB',
    branchInfo: '',
    purposeEn: '',
    isActive: true,
    isPublic: true,
  });
  const [contribForm, setContribForm] = useState({
    amount: '',
    currency: 'ETB',
    dateReceived: new Date().toISOString().slice(0, 10),
    purpose: 'General Masjid Fund',
    paymentMethod: 'Bank Transfer',
    referenceNumber: '',
    notes: '',
  });

  // Website Content Editor state
  const [contentDraft, setContentDraft] = useState<SiteContent>(siteContent);
  useEffect(() => {
    setContentDraft(siteContent);
  }, [siteContent]);

  const [announcementDraft, setAnnouncementDraft] = useState({
    titleAm: '',
    titleEn: '',
    titleAr: '',
    bodyAm: '',
    bodyEn: '',
    bodyAr: '',
  });

  const [programForm, setProgramForm] = useState({
    slug: '',
    titleAm: '',
    titleEn: '',
    titleAr: '',
    descriptionAm: '',
    descriptionEn: '',
    descriptionAr: '',
    scheduleNote: '',
  });

  // Settings draft
  const [weightsDraft, setWeightsDraft] = useState<GradeWeights>(settings.weights);
  const [showAvgDraft, setShowAvgDraft] = useState(settings.showClassAverageToFamilies);
  const [studentMsgDraft, setStudentMsgDraft] = useState(settings.enableStudentMessaging);
  const [semesterDraft, setSemesterDraft] = useState(settings.activeSemester);
  useEffect(() => {
    setWeightsDraft(settings.weights);
    setShowAvgDraft(settings.showClassAverageToFamilies);
    setStudentMsgDraft(settings.enableStudentMessaging);
    setSemesterDraft(settings.activeSemester);
  }, [settings]);

  const attSummary = useMemo(() => summarizeAttendance(attendance), [attendance]);
  const attendanceChartData = useMemo(
    () => [
      { name: t.academic.present, count: attSummary.present },
      { name: t.academic.late, count: attSummary.late },
      { name: t.academic.absent, count: attSummary.absent },
      { name: t.academic.excused, count: attSummary.excused },
    ],
    [attSummary, t]
  );

  const newSuggestionsCount = suggestions.filter((s) => s.status === 'new').length;
  const unverifiedClaimsCount = claims.filter(
    (c) => c.verificationStatus === 'reported_by_visitor'
  ).length;

  const navItems: DashboardNavItem[] = [
    { id: 'dashboard', label: t.adminMenu.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'people', label: t.adminMenu.people, icon: <Users className="w-4 h-4" /> },
    { id: 'classes', label: t.adminMenu.classes, icon: <BookOpenCheck className="w-4 h-4" /> },
    { id: 'reports', label: t.adminMenu.reports, icon: <FileBarChart2 className="w-4 h-4" /> },
    {
      id: 'finance',
      label: t.adminMenu.finance,
      icon: <Landmark className="w-4 h-4" />,
      badge: unverifiedClaimsCount,
    },
    {
      id: 'suggestions',
      label: t.adminMenu.suggestions,
      icon: <MessageSquare className="w-4 h-4" />,
      badge: newSuggestionsCount,
    },
    { id: 'website', label: t.adminMenu.website, icon: <Globe className="w-4 h-4" /> },
    { id: 'settings', label: t.adminMenu.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  const handleSeed = async () => {
    await runSafe(async () => {
      await seedDevelopmentData();
      flash(t.common.savedSuccess);
    });
  };

  const resetAllDraftForms = () => {
    resetTeacherForm();
    resetFamilyForm();
    resetClassForm();
    resetStudentForm();
    setReportStudentId('');
    setPeopleSearch('');
    setBankForm({
      accountHolder: '',
      bankName: '',
      accountNumber: '',
      currency: 'ETB',
      branchInfo: '',
      purposeEn: '',
      isActive: true,
      isPublic: true,
    });
    setContribForm({
      amount: '',
      currency: 'ETB',
      dateReceived: new Date().toISOString().slice(0, 10),
      purpose: 'General Masjid Fund',
      paymentMethod: 'Bank Transfer',
      referenceNumber: '',
      notes: '',
    });
    setAnnouncementDraft({
      titleAm: '',
      titleEn: '',
      titleAr: '',
      bodyAm: '',
      bodyEn: '',
      bodyAr: '',
    });
    setProgramForm({
      slug: '',
      titleAm: '',
      titleEn: '',
      titleAr: '',
      descriptionAm: '',
      descriptionEn: '',
      descriptionAr: '',
      scheduleNote: '',
    });
  };

  const handleResetAllToZero = async (markerId?: string) => {
    await runSafe(async () => {
      await resetAllDataToZero(markerId);
      resetAllDraftForms();
      setConfirmZeroReset(false);
      if (activeTab === 'finance') {
        const logs = await fetchAuditLogs();
        setAuditLogs(logs);
      }
      flash(t.common.resetAllDataSuccess);
    });
  };

  useEffect(() => {
    if (autoZeroCheckedRef.current) return;
    if (userAccount?.role !== 'admin' || !userAccount?.isActive) return;
    autoZeroCheckedRef.current = true;
    const markerId = 'reset_zero_2026_12_06';
    void hasZeroResetMarker(markerId)
      .then((alreadyReset) => {
        if (!alreadyReset) {
          return handleResetAllToZero(markerId);
        }
        return undefined;
      })
      .catch((err) => {
        console.warn('Zero reset marker check notice:', err);
      });
  }, [userAccount?.role, userAccount?.isActive]);

  const resetTeacherForm = () => {
    setEditingTeacherId(null);
    setTeacherForm({ fullName: '', email: '', phone: '', specialization: '', isActive: true });
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherForm.fullName.trim() || !teacherForm.email.trim()) return;
    await runSafe(async () => {
      await saveTeacher({
        ...(editingTeacherId ? { id: editingTeacherId } : {}),
        fullName: teacherForm.fullName,
        email: teacherForm.email,
        phone: teacherForm.phone,
        specialization: teacherForm.specialization,
        isActive: teacherForm.isActive,
      });
      resetTeacherForm();
      flash(t.common.savedSuccess);
    });
  };

  const resetFamilyForm = () => {
    setEditingFamilyId(null);
    setFamilyForm({ guardianName: '', email: '', phone: '', address: '', isActive: true });
  };

  const handleAddFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!familyForm.guardianName.trim() || !familyForm.email.trim()) return;
    await runSafe(async () => {
      await saveFamily({
        ...(editingFamilyId ? { id: editingFamilyId } : {}),
        guardianName: familyForm.guardianName,
        email: familyForm.email,
        phone: familyForm.phone,
        address: familyForm.address,
        isActive: familyForm.isActive,
      });
      resetFamilyForm();
      flash(t.common.savedSuccess);
    });
  };

  const resetClassForm = () => {
    setEditingClassId(null);
    setClassForm({ name: '', programSlug: 'hifz', teacherId: '', schedule: '', isActive: true });
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const tch = teachers.find((x) => x.id === classForm.teacherId);
    if (!classForm.name.trim() || !tch) return;
    await runSafe(async () => {
      await saveClassGroup({
        ...(editingClassId ? { id: editingClassId } : {}),
        name: classForm.name,
        programSlug: classForm.programSlug,
        teacherId: tch.id,
        teacherName: tch.fullName,
        teacherEmail: tch.email,
        schedule: classForm.schedule,
        isActive: classForm.isActive,
      });
      resetClassForm();
      flash(t.common.savedSuccess);
    });
  };

  const resetStudentForm = () => {
    setEditingStudentId(null);
    setStudentForm({
      studentCode: '',
      fullName: '',
      familyId: '',
      classId: '',
      studentEmail: '',
      portalEnabled: false,
      currentLevel: 'beginner',
      enrollmentDate: '',
      isActive: true,
    });
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const fam = families.find((f) => f.id === studentForm.familyId);
    const cls = classes.find((c) => c.id === studentForm.classId);
    if (!studentForm.fullName.trim() || !studentForm.studentCode.trim() || !fam || !cls) {
      setErrorMsg('Please select an active Family and Class before saving the student.');
      return;
    }
    await runSafe(async () => {
      await saveStudent({
        ...(editingStudentId ? { id: editingStudentId } : {}),
        studentCode: studentForm.studentCode,
        fullName: studentForm.fullName,
        familyId: fam.id,
        familyName: fam.guardianName,
        familyEmail: fam.email,
        teacherId: cls.teacherId,
        teacherName: cls.teacherName,
        teacherEmail: cls.teacherEmail,
        classId: cls.id,
        className: cls.name,
        studentEmail: studentForm.studentEmail,
        portalEnabled: studentForm.portalEnabled,
        currentLevel: studentForm.currentLevel,
        enrollmentDate: studentForm.enrollmentDate || new Date().toISOString().slice(0, 10),
        isActive: studentForm.isActive,
      });
      resetStudentForm();
      flash(t.common.savedSuccess);
    });
  };

  const selectedReportStudent = students.find((s) => s.id === reportStudentId) || students[0];
  const activeFamilies = families.filter((f) => f.isActive || f.id === studentForm.familyId);
  const activeClasses = classes.filter((c) => c.isActive || c.id === studentForm.classId);

  return (
    <DashboardShell
      roleLabel={t.roles.admin}
      title={t.brandName}
      subtitle={t.adminMenu.dashboard}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as AdminTab)}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {confirmZeroReset ? (
            <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleResetAllToZero()}
                className="min-h-[30px] px-2.5 py-1 rounded bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50 cursor-pointer"
              >
                {t.common.resetAllDataConfirm}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmZeroReset(false)}
                className="min-h-[30px] px-2.5 py-1 rounded bg-white border border-[#E5EDE8] text-xs font-semibold text-[#172B24] hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmZeroReset(true)}
              className="min-h-[38px] px-3.5 py-2 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.common.resetAllDataBtn}</span>
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSeed()}
            className="min-h-[38px] px-3.5 py-2 rounded-lg border border-[#E5EDE8] bg-white text-xs font-semibold text-[#064E3B] hover:bg-[#E9F7EF] disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-[#087A50]" />
            <span>{t.common.sampleDataBtn}</span>
          </button>
        </div>
      }
    >
      {statusMsg && (
        <div className="p-3.5 rounded-lg bg-[#E9F7EF] border border-[#087A50]/25 text-sm text-[#064E3B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#087A50] shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. DASHBOARD OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.roles.student}</p>
              <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                {students.filter((s) => s.isActive).length}
              </p>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.roles.ustaz}</p>
              <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                {teachers.filter((x) => x.isActive).length}
              </p>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.adminMenu.classes}</p>
              <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                {classes.filter((c) => c.isActive).length}
              </p>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.ustazMenu.attendance}</p>
              <p className="text-2xl font-bold font-mono-num text-[#087A50] mt-1">
                {attSummary.rate}%
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6">
            <h2 className="font-display font-bold text-base text-[#064E3B] mb-4">
              {t.ustazMenu.attendance}
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceChartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#087A50" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* 2. PEOPLE (Students / Ustaz / Families) */}
      {activeTab === 'people' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-[#E5EDE8] bg-white p-1">
              {(['students', 'ustaz', 'families'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPeopleSubTab(tab)}
                  className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    peopleSubTab === tab
                      ? 'bg-[#087A50] text-white'
                      : 'text-[#6B7C72] hover:text-[#172B24]'
                  }`}
                >
                  {tab === 'students'
                    ? t.roles.student
                    : tab === 'ustaz'
                      ? t.roles.ustaz
                      : t.roles.family}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={peopleSearch}
              onChange={(e) => setPeopleSearch(e.target.value)}
              placeholder={t.common.search}
              className="min-h-[38px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm w-full sm:w-64"
            />
          </div>

          {peopleSubTab === 'ustaz' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleAddTeacher(e)}
                className="bg-white border border-[#E5EDE8] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={teacherForm.fullName}
                  onChange={(e) => setTeacherForm({ ...teacherForm, fullName: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <input
                  type="email"
                  required
                  placeholder="Google Email *"
                  value={teacherForm.email}
                  onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={teacherForm.phone}
                  onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingTeacherId ? t.common.save : t.common.add}</span>
                  </button>
                  {editingTeacherId && (
                    <button
                      type="button"
                      onClick={resetTeacherForm}
                      className="min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-xs font-semibold text-[#6B7C72] hover:text-[#172B24] cursor-pointer"
                    >
                      {t.common.cancel}
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-[#E5EDE8] rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead className="bg-[#F8FBF9] text-xs text-[#6B7C72] border-b border-[#E5EDE8]">
                    <tr>
                      <th className="p-3.5 text-start">{t.roles.ustaz}</th>
                      <th className="p-3.5 text-start">Email</th>
                      <th className="p-3.5 text-start">{t.common.status}</th>
                      <th className="p-3.5 text-end">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EDE8]">
                    {teachers
                      .filter(
                        (x) =>
                          !peopleSearch.trim() ||
                          x.fullName.toLowerCase().includes(peopleSearch.toLowerCase()) ||
                          x.email.toLowerCase().includes(peopleSearch.toLowerCase())
                      )
                      .map((tch) => (
                        <tr key={tch.id}>
                          <td className="p-3.5 font-semibold text-[#172B24]">{tch.fullName}</td>
                          <td className="p-3.5 text-[#6B7C72] font-mono-num text-xs">{tch.email}</td>
                          <td className="p-3.5">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                tch.isActive
                                  ? 'bg-[#E9F7EF] text-[#064E3B]'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {tch.isActive ? t.common.active : t.common.inactive}
                            </span>
                          </td>
                          <td className="p-3.5 text-end space-x-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTeacherId(tch.id);
                                setTeacherForm({
                                  fullName: tch.fullName,
                                  email: tch.email,
                                  phone: tch.phone || '',
                                  specialization: tch.specialization || '',
                                  isActive: tch.isActive,
                                });
                              }}
                              className="text-xs font-semibold text-[#6B7C72] hover:text-[#064E3B] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{t.common.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runSafe(async () => {
                                  await saveTeacher({ ...tch, isActive: !tch.isActive });
                                  flash(t.common.savedSuccess);
                                })
                              }
                              className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                            >
                              {tch.isActive ? t.common.deactivate : t.common.activate}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {peopleSubTab === 'families' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleAddFamily(e)}
                className="bg-white border border-[#E5EDE8] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Guardian Name *"
                  value={familyForm.guardianName}
                  onChange={(e) => setFamilyForm({ ...familyForm, guardianName: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <input
                  type="email"
                  required
                  placeholder="Guardian Google Email *"
                  value={familyForm.email}
                  onChange={(e) => setFamilyForm({ ...familyForm, email: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <input
                  type="text"
                  placeholder="Phone"
                  value={familyForm.phone}
                  onChange={(e) => setFamilyForm({ ...familyForm, phone: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingFamilyId ? t.common.save : t.common.add}</span>
                  </button>
                  {editingFamilyId && (
                    <button
                      type="button"
                      onClick={resetFamilyForm}
                      className="min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-xs font-semibold text-[#6B7C72] hover:text-[#172B24] cursor-pointer"
                    >
                      {t.common.cancel}
                    </button>
                  )}
                </div>
              </form>

              <div className="bg-white border border-[#E5EDE8] rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead className="bg-[#F8FBF9] text-xs text-[#6B7C72] border-b border-[#E5EDE8]">
                    <tr>
                      <th className="p-3.5 text-start">{t.roles.family}</th>
                      <th className="p-3.5 text-start">Email</th>
                      <th className="p-3.5 text-start">{t.common.status}</th>
                      <th className="p-3.5 text-end">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EDE8]">
                    {families
                      .filter(
                        (f) =>
                          !peopleSearch.trim() ||
                          f.guardianName.toLowerCase().includes(peopleSearch.toLowerCase()) ||
                          f.email.toLowerCase().includes(peopleSearch.toLowerCase())
                      )
                      .map((fam) => (
                        <tr key={fam.id}>
                          <td className="p-3.5 font-semibold text-[#172B24]">
                            {fam.guardianName}
                          </td>
                          <td className="p-3.5 text-[#6B7C72] font-mono-num text-xs">{fam.email}</td>
                          <td className="p-3.5">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                fam.isActive
                                  ? 'bg-[#E9F7EF] text-[#064E3B]'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {fam.isActive ? t.common.active : t.common.inactive}
                            </span>
                          </td>
                          <td className="p-3.5 text-end space-x-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingFamilyId(fam.id);
                                setFamilyForm({
                                  guardianName: fam.guardianName,
                                  email: fam.email,
                                  phone: fam.phone || '',
                                  address: fam.address || '',
                                  isActive: fam.isActive,
                                });
                              }}
                              className="text-xs font-semibold text-[#6B7C72] hover:text-[#064E3B] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{t.common.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runSafe(async () => {
                                  await saveFamily({ ...fam, isActive: !fam.isActive });
                                  flash(t.common.savedSuccess);
                                })
                              }
                              className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                            >
                              {fam.isActive ? t.common.deactivate : t.common.activate}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {peopleSubTab === 'students' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => void handleAddStudent(e)}
                className="bg-white border border-[#E5EDE8] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder="Student Code (e.g. IM-105) *"
                  value={studentForm.studentCode}
                  onChange={(e) => setStudentForm({ ...studentForm, studentCode: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <input
                  type="text"
                  required
                  placeholder="Student Full Name *"
                  value={studentForm.fullName}
                  onChange={(e) => setStudentForm({ ...studentForm, fullName: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <select
                  required
                  value={studentForm.familyId}
                  onChange={(e) => setStudentForm({ ...studentForm, familyId: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
                >
                  <option value="">
                    {activeFamilies.length > 0 ? 'Select Family *' : 'No active families yet *'}
                  </option>
                  {activeFamilies.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.guardianName}
                    </option>
                  ))}
                </select>
                <select
                  required
                  value={studentForm.classId}
                  onChange={(e) => setStudentForm({ ...studentForm, classId: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
                >
                  <option value="">
                    {activeClasses.length > 0
                      ? 'Select Class (links Ustaz) *'
                      : 'No active classes yet *'}
                  </option>
                  {activeClasses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.teacherName}
                    </option>
                  ))}
                </select>
                <input
                  type="email"
                  placeholder="Optional Student Google Email"
                  value={studentForm.studentEmail}
                  onChange={(e) => setStudentForm({ ...studentForm, studentEmail: e.target.value })}
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <select
                  value={studentForm.currentLevel}
                  onChange={(e) =>
                    setStudentForm({ ...studentForm, currentLevel: e.target.value as LearningLevel })
                  }
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
                >
                  <option value="beginner">{t.academic.beginner}</option>
                  <option value="elementary">{t.academic.elementary}</option>
                  <option value="intermediate">{t.academic.intermediate}</option>
                  <option value="advanced">{t.academic.advanced}</option>
                  <option value="excellent">{t.academic.excellent}</option>
                </select>
                <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-xs text-[#172B24]">
                      <input
                        type="checkbox"
                        checked={studentForm.portalEnabled}
                        onChange={(e) =>
                          setStudentForm({ ...studentForm, portalEnabled: e.target.checked })
                        }
                      />
                      <span>Enable Student Portal</span>
                    </label>
                    {(activeFamilies.length === 0 || activeClasses.length === 0) && (
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7C72]">
                        {activeFamilies.length === 0 && (
                          <button
                            type="button"
                            onClick={() => setPeopleSubTab('families')}
                            className="text-[#087A50] font-semibold hover:underline cursor-pointer"
                          >
                            + Add Family first
                          </button>
                        )}
                        {activeClasses.length === 0 && (
                          <button
                            type="button"
                            onClick={() => setActiveTab('classes')}
                            className="text-[#087A50] font-semibold hover:underline cursor-pointer"
                          >
                            + Create Class first
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {editingStudentId && (
                      <button
                        type="button"
                        onClick={resetStudentForm}
                        className="min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-xs font-semibold text-[#6B7C72] hover:text-[#172B24] cursor-pointer"
                      >
                        {t.common.cancel}
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={saving}
                      className="min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{editingStudentId ? t.common.save : t.common.add}</span>
                    </button>
                  </div>
                </div>
              </form>

              <div className="bg-white border border-[#E5EDE8] rounded-xl overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead className="bg-[#F8FBF9] text-xs text-[#6B7C72] border-b border-[#E5EDE8]">
                    <tr>
                      <th className="p-3.5 text-start">Code</th>
                      <th className="p-3.5 text-start">{t.roles.student}</th>
                      <th className="p-3.5 text-start">{t.adminMenu.classes}</th>
                      <th className="p-3.5 text-start">{t.roles.family}</th>
                      <th className="p-3.5 text-start">{t.common.status}</th>
                      <th className="p-3.5 text-end">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EDE8]">
                    {students
                      .filter(
                        (s) =>
                          !peopleSearch.trim() ||
                          s.fullName.toLowerCase().includes(peopleSearch.toLowerCase()) ||
                          s.studentCode.toLowerCase().includes(peopleSearch.toLowerCase())
                      )
                      .map((stu) => (
                        <tr key={stu.id}>
                          <td className="p-3.5 font-mono-num text-xs text-[#6B7C72]">
                            {stu.studentCode}
                          </td>
                          <td className="p-3.5 font-semibold text-[#172B24]">{stu.fullName}</td>
                          <td className="p-3.5 text-xs text-[#6B7C72]">
                            {stu.className || stu.classId}
                          </td>
                          <td className="p-3.5 text-xs text-[#6B7C72]">{stu.familyEmail}</td>
                          <td className="p-3.5">
                            <span
                              className={`text-xs font-semibold px-2 py-0.5 rounded ${
                                stu.isActive
                                  ? 'bg-[#E9F7EF] text-[#064E3B]'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {stu.isActive ? t.common.active : t.common.inactive}
                            </span>
                          </td>
                          <td className="p-3.5 text-end space-x-3">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingStudentId(stu.id);
                                setStudentForm({
                                  studentCode: stu.studentCode,
                                  fullName: stu.fullName,
                                  familyId: stu.familyId,
                                  classId: stu.classId,
                                  studentEmail: stu.studentEmail || '',
                                  portalEnabled: stu.portalEnabled,
                                  currentLevel: stu.currentLevel,
                                  enrollmentDate: stu.enrollmentDate,
                                  isActive: stu.isActive,
                                });
                              }}
                              className="text-xs font-semibold text-[#6B7C72] hover:text-[#064E3B] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{t.common.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void runSafe(async () => {
                                  await saveStudent({ ...stu, isActive: !stu.isActive });
                                  flash(t.common.savedSuccess);
                                })
                              }
                              className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                            >
                              {stu.isActive ? t.common.deactivate : t.common.activate}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. CLASSES */}
      {activeTab === 'classes' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void handleAddClass(e)}
            className="bg-white border border-[#E5EDE8] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Class Name *"
              value={classForm.name}
              onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
              className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
            />
            <select
              required
              value={classForm.teacherId}
              onChange={(e) => setClassForm({ ...classForm, teacherId: e.target.value })}
              className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
            >
              <option value="">
                {teachers.filter((x) => x.isActive).length > 0
                  ? 'Assign Ustaz *'
                  : 'Add an Ustaz first *'}
              </option>
              {teachers
                .filter((x) => x.isActive || x.id === classForm.teacherId)
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.fullName}
                  </option>
                ))}
            </select>
            <input
              type="text"
              placeholder="Schedule (e.g. Mon-Thu 4-6 PM)"
              value={classForm.schedule}
              onChange={(e) => setClassForm({ ...classForm, schedule: e.target.value })}
              className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{editingClassId ? t.common.save : t.common.add}</span>
              </button>
              {editingClassId && (
                <button
                  type="button"
                  onClick={resetClassForm}
                  className="min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-xs font-semibold text-[#6B7C72] hover:text-[#172B24] cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              )}
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {classes.map((cls) => (
              <div
                key={cls.id}
                className="bg-white border border-[#E5EDE8] rounded-xl p-5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold text-base text-[#064E3B] truncate">{cls.name}</h3>
                  <p className="text-xs text-[#6B7C72] mt-1">
                    {t.roles.ustaz}: {cls.teacherName}
                  </p>
                  {cls.schedule && (
                    <p className="text-xs text-[#6B7C72] mt-0.5">{cls.schedule}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-mono-num px-2.5 py-1 rounded bg-[#E9F7EF] text-[#064E3B]">
                    {students.filter((s) => s.classId === cls.id).length} {t.roles.student}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingClassId(cls.id);
                      setClassForm({
                        name: cls.name,
                        programSlug: cls.programSlug,
                        teacherId: cls.teacherId,
                        schedule: cls.schedule || '',
                        isActive: cls.isActive,
                      });
                    }}
                    className="p-1.5 rounded border border-[#E5EDE8] text-[#6B7C72] hover:text-[#064E3B] cursor-pointer"
                    title={t.common.edit}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto min-w-0">
              <select
                value={selectedReportStudent?.id || ''}
                onChange={(e) => setReportStudentId(e.target.value)}
                className="w-full sm:w-auto min-w-0 max-w-full min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.studentCode})
                  </option>
                ))}
              </select>
              <select
                value={reportPeriod}
                onChange={(e) =>
                  setReportPeriod(e.target.value as 'daily' | 'weekly' | 'monthly' | 'yearly')
                }
                className="w-full sm:w-auto min-w-0 max-w-full min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                <option value="daily">{t.academic.daily}</option>
                <option value="weekly">{t.academic.weekly}</option>
                <option value="monthly">{t.academic.monthly}</option>
                <option value="yearly">{t.academic.yearly}</option>
              </select>
            </div>
            {selectedReportStudent && (
              <button
                type="button"
                onClick={() =>
                  downloadStudentReportPdf({
                    student: selectedReportStudent,
                    periodLabel: `${reportPeriod.toUpperCase()} — ${settings.activeSemester}`,
                    attendance: attendance.filter((a) => a.studentId === selectedReportStudent.id),
                    lessons: lessons.filter((l) => l.studentId === selectedReportStudent.id),
                    assessments: assessments.filter(
                      (a) => a.studentId === selectedReportStudent.id
                    ),
                    achievements: achievements.filter(
                      (a) => a.studentId === selectedReportStudent.id
                    ),
                    approvedOnly: false,
                  })
                }
                className="min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] inline-flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{t.common.downloadPdf}</span>
              </button>
            )}
          </div>

          {selectedReportStudent ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8]">
                <p className="text-xs text-[#6B7C72]">{t.ustazMenu.attendance}</p>
                <p className="text-xl font-bold font-mono-num text-[#064E3B] mt-1">
                  {
                    summarizeAttendance(
                      attendance.filter((a) => a.studentId === selectedReportStudent.id)
                    ).rate
                  }
                  %
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8]">
                <p className="text-xs text-[#6B7C72]">{t.ustazMenu.lessons}</p>
                <p className="text-xl font-bold font-mono-num text-[#064E3B] mt-1">
                  {lessons.filter((l) => l.studentId === selectedReportStudent.id).length}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8]">
                <p className="text-xs text-[#6B7C72]">{t.ustazMenu.grades}</p>
                <p className="text-xl font-bold font-mono-num text-[#064E3B] mt-1">
                  {assessments.filter((a) => a.studentId === selectedReportStudent.id).length}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#6B7C72]">{t.common.noData}</p>
          )}
        </div>
      )}

      {/* 5. MASJID FINANCE */}
      {activeTab === 'finance' && (
        <div className="space-y-6">
          {/* Bank Accounts Management */}
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#064E3B]">
              {t.support.bankAccountsTitle}
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runSafe(async () => {
                  await saveBankAccount({ ...bankForm, sortOrder: bankAccounts.length + 1 });
                  setBankForm({
                    accountHolder: '',
                    bankName: '',
                    accountNumber: '',
                    currency: 'ETB',
                    branchInfo: '',
                    purposeEn: '',
                    isActive: true,
                    isPublic: true,
                  });
                  flash(t.common.savedSuccess);
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              <input
                type="text"
                required
                placeholder="Account Holder *"
                value={bankForm.accountHolder}
                onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                required
                placeholder="Bank Name *"
                value={bankForm.bankName}
                onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                required
                placeholder="Account Number *"
                value={bankForm.accountNumber}
                onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Purpose (optional)"
                value={bankForm.purposeEn}
                onChange={(e) => setBankForm({ ...bankForm, purposeEn: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <label className="flex items-center gap-2 text-xs text-[#172B24]">
                <input
                  type="checkbox"
                  checked={bankForm.isPublic}
                  onChange={(e) => setBankForm({ ...bankForm, isPublic: e.target.checked })}
                />
                <span>{t.finance.publicVisible}</span>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
              >
                {t.common.add}
              </button>
            </form>

            <div className="divide-y divide-[#E5EDE8]">
              {bankAccounts.map((acc) => (
                <div key={acc.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#172B24]">
                      {acc.bankName} — <span className="font-mono-num">{acc.accountNumber}</span>
                    </p>
                    <p className="text-xs text-[#6B7C72]">{acc.accountHolder}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void runSafe(async () => {
                          await saveBankAccount({ ...acc, isPublic: !acc.isPublic });
                          flash(t.common.savedSuccess);
                        })
                      }
                      className="text-xs px-2.5 py-1 rounded border border-[#E5EDE8] cursor-pointer disabled:opacity-50"
                    >
                      {acc.isPublic ? t.finance.publicVisible : t.finance.internalOnly}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void runSafe(async () => {
                          await saveBankAccount({ ...acc, isActive: !acc.isActive });
                          flash(t.common.savedSuccess);
                        })
                      }
                      className="text-xs px-2.5 py-1 rounded bg-[#E9F7EF] text-[#064E3B] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {acc.isActive ? t.common.active : t.common.inactive}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pending Visitor Transfer Claims */}
          {claims.some((c) => c.verificationStatus === 'reported_by_visitor') && (
            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-6 space-y-3">
              <h3 className="font-display font-bold text-base text-amber-900">
                {t.finance.reportedByVisitor}
              </h3>
              {claims
                .filter((c) => c.verificationStatus === 'reported_by_visitor')
                .map((c) => (
                  <div
                    key={c.id}
                    className="bg-white border border-amber-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="text-sm min-w-0">
                      <p className="font-bold font-mono-num text-[#064E3B]">
                        {c.amount} {c.currency} — {c.purpose}
                      </p>
                      <p className="text-xs text-[#6B7C72]">
                        {c.dateReceived} | {c.paymentMethod}{' '}
                        {c.referenceNumber ? `| Ref: ${c.referenceNumber}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void runSafe(async () => {
                          await verifyTransferClaim(c);
                          flash(t.common.savedSuccess);
                        })
                      }
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
                    >
                      {t.finance.verifyPayment}
                    </button>
                  </div>
                ))}
            </div>
          )}

          {/* Direct Verified Contributions Ledger */}
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4">
            <h2 className="font-display font-bold text-lg text-[#064E3B]">
              {t.finance.verifiedReceived}
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const amt = Number(contribForm.amount);
                if (!amt || amt <= 0) return;
                void runSafe(async () => {
                  await addVerifiedContribution({
                    amount: amt,
                    currency: contribForm.currency,
                    dateReceived: contribForm.dateReceived,
                    purpose: contribForm.purpose,
                    paymentMethod: contribForm.paymentMethod,
                    referenceNumber: contribForm.referenceNumber,
                    notes: contribForm.notes,
                  });
                  setContribForm({ ...contribForm, amount: '', referenceNumber: '', notes: '' });
                  flash(t.common.savedSuccess);
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
            >
              <input
                type="number"
                required
                min="1"
                step="0.01"
                placeholder="Amount *"
                value={contribForm.amount}
                onChange={(e) => setContribForm({ ...contribForm, amount: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="date"
                required
                value={contribForm.dateReceived}
                onChange={(e) => setContribForm({ ...contribForm, dateReceived: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                required
                placeholder="Purpose *"
                value={contribForm.purpose}
                onChange={(e) => setContribForm({ ...contribForm, purpose: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
              >
                {t.common.add}
              </button>
            </form>

            <div className="divide-y divide-[#E5EDE8]">
              {contributions.map((c) => (
                <div key={c.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#172B24]">{c.purpose}</p>
                    <p className="text-xs text-[#6B7C72]">
                      {c.dateReceived} • {c.paymentMethod}
                    </p>
                  </div>
                  <span className="font-mono-num font-bold text-[#087A50] shrink-0">
                    {c.amount} {c.currency}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Audit History */}
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-3">
            <h3 className="font-display font-bold text-base text-[#064E3B]">
              {t.finance.auditHistory}
            </h3>
            <div className="max-h-60 overflow-y-auto divide-y divide-[#E5EDE8] text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2 flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold text-[#064E3B]">{log.action}</span> —{' '}
                    <span className="text-[#172B24]">{log.summary}</span>
                  </div>
                  <span className="text-[#6B7C72] shrink-0">{log.actorEmail}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. SUGGESTIONS */}
      {activeTab === 'suggestions' && (
        <div className="space-y-4">
          {suggestions.length === 0 ? (
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-8 text-center text-sm text-[#6B7C72]">
              {t.common.noData}
            </div>
          ) : (
            suggestions.map((sug) => (
              <div
                key={sug.id}
                className="bg-white border border-[#E5EDE8] rounded-xl p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#087A50] min-w-0">
                    {t.suggestions.categories[sug.category]}{' '}
                    {sug.senderName ? `• ${sug.senderName}` : ''}{' '}
                    {sug.senderContact ? `(${sug.senderContact})` : ''}
                  </div>
                  <select
                    value={sug.status}
                    disabled={saving}
                    onChange={(e) =>
                      void runSafe(async () => {
                        await updateSuggestionStatus({
                          id: sug.id,
                          status: e.target.value as SuggestionStatus,
                          adminNotes: sug.adminNotes || '',
                        });
                        flash(t.common.savedSuccess);
                      })
                    }
                    className="max-w-full min-w-0 min-h-[34px] px-2.5 rounded-lg border border-[#E5EDE8] text-xs bg-white font-semibold focus:outline-none focus:border-[#087A50]"
                  >
                    <option value="new">{t.suggestionStatus.new}</option>
                    <option value="reviewed">{t.suggestionStatus.reviewed}</option>
                    <option value="in_progress">{t.suggestionStatus.in_progress}</option>
                    <option value="addressed">{t.suggestionStatus.addressed}</option>
                    <option value="archived">{t.suggestionStatus.archived}</option>
                  </select>
                </div>
                <p className="text-sm text-[#172B24] whitespace-pre-wrap">{sug.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* 7. WEBSITE CONTENT & PROGRAMS */}
      {activeTab === 'website' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runSafe(async () => {
                await saveSiteContent(contentDraft);
                flash(t.common.savedSuccess);
              });
            }}
            className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-[#064E3B]">
              {t.adminMenu.website}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="min-w-0">
                <label className="block text-xs font-semibold mb-1">Hero Description (አማ)</label>
                <textarea
                  rows={3}
                  value={contentDraft.heroDescriptionAm}
                  onChange={(e) =>
                    setContentDraft({ ...contentDraft, heroDescriptionAm: e.target.value })
                  }
                  className="w-full min-w-0 p-2.5 rounded-lg border border-[#E5EDE8] text-xs focus:outline-none focus:border-[#087A50]"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold mb-1">Hero Description (EN)</label>
                <textarea
                  rows={3}
                  value={contentDraft.heroDescriptionEn}
                  onChange={(e) =>
                    setContentDraft({ ...contentDraft, heroDescriptionEn: e.target.value })
                  }
                  className="w-full min-w-0 p-2.5 rounded-lg border border-[#E5EDE8] text-xs focus:outline-none focus:border-[#087A50]"
                />
              </div>
              <div className="min-w-0">
                <label className="block text-xs font-semibold mb-1">Hero Description (AR)</label>
                <textarea
                  rows={3}
                  value={contentDraft.heroDescriptionAr}
                  onChange={(e) =>
                    setContentDraft({ ...contentDraft, heroDescriptionAr: e.target.value })
                  }
                  className="w-full min-w-0 p-2.5 rounded-lg border border-[#E5EDE8] text-xs focus:outline-none focus:border-[#087A50]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Verified Masjid Phone"
                value={contentDraft.contactPhone}
                onChange={(e) =>
                  setContentDraft({ ...contentDraft, contactPhone: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="email"
                placeholder="Verified Masjid Email"
                value={contentDraft.contactEmail}
                onChange={(e) =>
                  setContentDraft({ ...contentDraft, contactEmail: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="number"
                step="0.0001"
                placeholder="Map Latitude"
                value={contentDraft.mapLat}
                onChange={(e) =>
                  setContentDraft({ ...contentDraft, mapLat: Number(e.target.value) })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="number"
                step="0.0001"
                placeholder="Map Longitude"
                value={contentDraft.mapLng}
                onChange={(e) =>
                  setContentDraft({ ...contentDraft, mapLng: Number(e.target.value) })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-[#172B24]">
              <input
                type="checkbox"
                checked={contentDraft.showDeveloperCredit}
                onChange={(e) =>
                  setContentDraft({ ...contentDraft, showDeveloperCredit: e.target.checked })
                }
              />
              <span>Show Developer Credit (Hamza Maqsood)</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
            >
              {t.common.save}
            </button>
          </form>

          {/* Add Announcement */}
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-[#064E3B]">
              {t.hero.announcementsTitle}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Title (AM)"
                value={announcementDraft.titleAm}
                onChange={(e) =>
                  setAnnouncementDraft({ ...announcementDraft, titleAm: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Title (EN)"
                value={announcementDraft.titleEn}
                onChange={(e) =>
                  setAnnouncementDraft({ ...announcementDraft, titleEn: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Title (AR)"
                value={announcementDraft.titleAr}
                onChange={(e) =>
                  setAnnouncementDraft({ ...announcementDraft, titleAr: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Message (AM)"
                value={announcementDraft.bodyAm}
                onChange={(e) =>
                  setAnnouncementDraft({ ...announcementDraft, bodyAm: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Message (EN)"
                value={announcementDraft.bodyEn}
                onChange={(e) =>
                  setAnnouncementDraft({ ...announcementDraft, bodyEn: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Message (AR)"
                value={announcementDraft.bodyAr}
                onChange={(e) =>
                  setAnnouncementDraft({ ...announcementDraft, bodyAr: e.target.value })
                }
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (!announcementDraft.titleEn && !announcementDraft.titleAm) return;
                const updated: SiteContent = {
                  ...contentDraft,
                  announcements: [
                    {
                      id: `ann_${Date.now()}`,
                      ...announcementDraft,
                      date: new Date().toISOString().slice(0, 10),
                    },
                    ...(contentDraft.announcements || []),
                  ],
                };
                void runSafe(async () => {
                  await saveSiteContent(updated);
                  setAnnouncementDraft({
                    titleAm: '',
                    titleEn: '',
                    titleAr: '',
                    bodyAm: '',
                    bodyEn: '',
                    bodyAr: '',
                  });
                  flash(t.common.savedSuccess);
                });
              }}
              className="min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
            >
              {t.common.add}
            </button>
          </div>

          {/* Manage Programs */}
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-[#064E3B]">
              {t.programs.title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Title (AM) *"
                value={programForm.titleAm}
                onChange={(e) => setProgramForm({ ...programForm, titleAm: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Title (EN) *"
                value={programForm.titleEn}
                onChange={(e) => setProgramForm({ ...programForm, titleEn: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Title (AR) *"
                value={programForm.titleAr}
                onChange={(e) => setProgramForm({ ...programForm, titleAr: e.target.value })}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  if (!programForm.titleEn || !programForm.titleAm) return;
                  void runSafe(async () => {
                    await saveProgram({
                      slug:
                        programForm.slug || programForm.titleEn.toLowerCase().replace(/\s+/g, '-'),
                      titleAm: programForm.titleAm,
                      titleEn: programForm.titleEn,
                      titleAr: programForm.titleAr || programForm.titleEn,
                      descriptionAm: programForm.descriptionAm || programForm.titleAm,
                      descriptionEn: programForm.descriptionEn || programForm.titleEn,
                      descriptionAr:
                        programForm.descriptionAr || programForm.titleAr || programForm.titleEn,
                      scheduleNote: programForm.scheduleNote,
                      isPublished: true,
                      sortOrder: programs.length + 1,
                    } as Omit<ProgramItem, 'id'>);
                    setProgramForm({
                      slug: '',
                      titleAm: '',
                      titleEn: '',
                      titleAr: '',
                      descriptionAm: '',
                      descriptionEn: '',
                      descriptionAr: '',
                      scheduleNote: '',
                    });
                    flash(t.common.savedSuccess);
                  });
                }}
                className="w-full min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
              >
                {t.common.add}
              </button>
            </div>

            <div className="divide-y divide-[#E5EDE8]">
              {programs.map((prog) => (
                <div key={prog.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#172B24]">{prog.titleEn}</p>
                    <p className="text-xs text-[#6B7C72]">{prog.titleAm}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void runSafe(async () => {
                          await saveProgram({ ...prog, isPublished: !prog.isPublished });
                          flash(t.common.savedSuccess);
                        })
                      }
                      className="text-xs px-2.5 py-1 rounded bg-[#E9F7EF] text-[#064E3B] font-semibold cursor-pointer disabled:opacity-50"
                    >
                      {prog.isPublished ? t.common.published : t.common.hidden}
                    </button>
                    {!prog.id.startsWith('default_') && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() =>
                          void runSafe(async () => {
                            await deleteProgram(prog.id);
                            flash(t.common.savedSuccess);
                          })
                        }
                        aria-label={t.common.delete}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runSafe(async () => {
              await saveSettings({
                weights: weightsDraft,
                showClassAverageToFamilies: showAvgDraft,
                enableStudentMessaging: studentMsgDraft,
                activeSemester: semesterDraft,
              });
              flash(t.common.savedSuccess);
            });
          }}
          className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-5"
        >
          <h2 className="font-display font-bold text-lg text-[#064E3B]">
            {t.adminMenu.settings}
          </h2>

          <div>
            <label className="block text-xs font-semibold text-[#172B24] mb-1">
              {t.academic.semester}
            </label>
            <input
              type="text"
              required
              value={semesterDraft}
              onChange={(e) => setSemesterDraft(e.target.value)}
              className="min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm w-full sm:w-80 focus:outline-none focus:border-[#087A50]"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {(
              ['memorization', 'tajweed', 'pronunciation', 'revision', 'fluency'] as const
            ).map((key) => (
              <div key={key} className="min-w-0">
                <label className="block text-xs text-[#6B7C72] mb-1 truncate">
                  {t.academic[key]} (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={weightsDraft[key]}
                  onChange={(e) =>
                    setWeightsDraft({ ...weightsDraft, [key]: Number(e.target.value) })
                  }
                  className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm font-mono-num focus:outline-none focus:border-[#087A50]"
                />
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 text-sm text-[#172B24]">
              <input
                type="checkbox"
                checked={showAvgDraft}
                onChange={(e) => setShowAvgDraft(e.target.checked)}
              />
              <span>Show Class Average to Families (when enabled)</span>
            </label>
            <label className="flex items-center gap-2 text-sm text-[#172B24]">
              <input
                type="checkbox"
                checked={studentMsgDraft}
                onChange={(e) => setStudentMsgDraft(e.target.checked)}
              />
              <span>Enable Student Messaging View</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-5 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
          >
            {t.common.save}
          </button>
        </form>
      )}
    </DashboardShell>
  );
}
