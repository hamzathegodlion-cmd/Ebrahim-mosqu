import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  BookOpen,
  Award,
  MessageSquare,
  FileText,
  UserCircle,
  CheckCircle2,
  Sparkles,
  Download,
} from 'lucide-react';
import { auth, db } from '../../lib/firebase';
import {
  markMessageRead,
  markStudentAttendance,
  recordQuranLesson,
  saveAchievement,
  saveAssessment,
  sendMessage,
} from '../../lib/firestoreService';
import { useApp } from '../../contexts/AppContext';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import { QURAN_SURAHS, validateAyahRange } from '../../data/surahs';
import type {
  AchievementRecord,
  AssessmentPeriod,
  AssessmentRecord,
  AssessmentScores,
  AttendanceRecord,
  AttendanceStatus,
  ClassGroup,
  LearningLevel,
  LessonType,
  MessageRecord,
  QuranLesson,
  RevisionStatus,
  StudentProfile,
} from '../../types/domain';
import {
  calculateWeightedScore,
  scoreToLetterGrade,
  suggestLearningLevel,
  summarizeAttendance,
} from '../../utils/academic';
import { downloadCertificatePdf, downloadStudentReportPdf } from '../../utils/pdfReport';

type UstazTab =
  | 'dashboard'
  | 'students'
  | 'attendance'
  | 'lessons'
  | 'grades'
  | 'messages'
  | 'reports'
  | 'profile';

export function UstazDashboard() {
  const { language, t, userAccount, settings } = useApp();
  const [activeTab, setActiveTab] = useState<UstazTab>('dashboard');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const email = userAccount?.email?.toLowerCase() || '';

  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [lessons, setLessons] = useState<QuranLesson[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);

  useEffect(() => {
    if (!email) return;
    const onSnapErr = (label: string) => (err: Error) => {
      console.warn(`${label} listener notice:`, err.message);
    };
    const unsubs = [
      onSnapshot(
        query(collection(db, 'classes'), where('teacherEmail', '==', email)),
        (s) => setClasses(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClassGroup, 'id'>) }))),
        onSnapErr('classes')
      ),
      onSnapshot(
        query(collection(db, 'students'), where('teacherEmail', '==', email)),
        (s) =>
          setStudents(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StudentProfile, 'id'>) }))),
        onSnapErr('students')
      ),
      onSnapshot(
        query(collection(db, 'attendanceRecords'), where('teacherEmail', '==', email)),
        (s) =>
          setAttendance(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
          ),
        onSnapErr('attendanceRecords')
      ),
      onSnapshot(
        query(collection(db, 'quranLessons'), where('teacherEmail', '==', email)),
        (s) =>
          setLessons(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuranLesson, 'id'>) }))),
        onSnapErr('quranLessons')
      ),
      onSnapshot(
        query(collection(db, 'assessments'), where('teacherEmail', '==', email)),
        (s) =>
          setAssessments(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AssessmentRecord, 'id'>) }))
          ),
        onSnapErr('assessments')
      ),
      onSnapshot(
        query(collection(db, 'achievements'), where('teacherEmail', '==', email)),
        (s) =>
          setAchievements(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AchievementRecord, 'id'>) }))
          ),
        onSnapErr('achievements')
      ),
      onSnapshot(
        query(collection(db, 'messages'), where('teacherEmail', '==', email)),
        (s) =>
          setMessages(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MessageRecord, 'id'>) }))),
        onSnapErr('messages')
      ),
    ];
    return () => unsubs.forEach((u) => u());
  }, [email]);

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

  // Student drawer
  const [inspectStudent, setInspectStudent] = useState<StudentProfile | null>(null);

  // Attendance controls
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attClassFilter, setAttClassFilter] = useState('');
  const [attRange, setAttRange] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly');

  // Lesson form
  const [lessonStudentId, setLessonStudentId] = useState('');
  const [lessonDate, setLessonDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [lessonSurahNum, setLessonSurahNum] = useState(1);
  const [lessonStartAyah, setLessonStartAyah] = useState(1);
  const [lessonEndAyah, setLessonEndAyah] = useState(7);
  const [lessonType, setLessonType] = useState<LessonType>('hifz');
  const [revisionStatus, setRevisionStatus] = useState<RevisionStatus>('satisfactory');
  const [tajweedNotes, setTajweedNotes] = useState('');
  const [lessonComments, setLessonComments] = useState('');
  const [nextTarget, setNextTarget] = useState('');
  const [memorizationConfirmed, setMemorizationConfirmed] = useState(false);

  // Assessment form
  const [gradeStudentId, setGradeStudentId] = useState('');
  const [gradePeriod, setGradePeriod] = useState<AssessmentPeriod>('monthly');
  const [scoresDraft, setScoresDraft] = useState<Record<keyof AssessmentScores, string>>({
    memorization: '',
    tajweed: '',
    pronunciation: '',
    revision: '',
    fluency: '',
  });
  const [teacherComments, setTeacherComments] = useState('');
  const [approveGrade, setApproveGrade] = useState(true);
  const [approveLevel, setApproveLevel] = useState<LearningLevel | ''>('');
  const [aiDrafting, setAiDrafting] = useState(false);

  // Achievement form
  const [achStudentId, setAchStudentId] = useState('');
  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] = useState<AchievementRecord['category']>('surah');

  // Messaging form
  const [msgTargetStudentId, setMsgTargetStudentId] = useState('');
  const [msgRecipientType, setMsgRecipientType] = useState<'family' | 'student'>('family');
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  // Report student
  const [reportStudentId, setReportStudentId] = useState('');

  const activeStudents = students.filter((s) => s.isActive);
  const selectedSurah = QURAN_SURAHS.find((s) => s.number === lessonSurahNum) || QURAN_SURAHS[0];

  const parsedScores: AssessmentScores = useMemo(() => {
    const numOrNull = (val: string) => {
      if (!val.trim()) return null;
      const n = Number(val);
      return Number.isNaN(n) ? null : Math.max(0, Math.min(100, n));
    };
    return {
      memorization: numOrNull(scoresDraft.memorization),
      tajweed: numOrNull(scoresDraft.tajweed),
      pronunciation: numOrNull(scoresDraft.pronunciation),
      revision: numOrNull(scoresDraft.revision),
      fluency: numOrNull(scoresDraft.fluency),
    };
  }, [scoresDraft]);

  const previewScore = useMemo(
    () => calculateWeightedScore(parsedScores, settings.weights),
    [parsedScores, settings.weights]
  );
  const previewLetter = useMemo(() => scoreToLetterGrade(previewScore), [previewScore]);

  const unreadMessages = messages.filter(
    (m) => !m.isRead && m.senderEmail !== email
  ).length;

  const navItems: DashboardNavItem[] = [
    { id: 'dashboard', label: t.ustazMenu.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'students', label: t.ustazMenu.students, icon: <Users className="w-4 h-4" /> },
    { id: 'attendance', label: t.ustazMenu.attendance, icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'lessons', label: t.ustazMenu.lessons, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'grades', label: t.ustazMenu.grades, icon: <Award className="w-4 h-4" /> },
    {
      id: 'messages',
      label: t.ustazMenu.messages,
      icon: <MessageSquare className="w-4 h-4" />,
      badge: unreadMessages,
    },
    { id: 'reports', label: t.ustazMenu.reports, icon: <FileText className="w-4 h-4" /> },
    { id: 'profile', label: t.ustazMenu.profile, icon: <UserCircle className="w-4 h-4" /> },
  ];

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = activeStudents.find((s) => s.id === (lessonStudentId || activeStudents[0]?.id));
    if (!student) return;
    const validation = validateAyahRange(lessonSurahNum, lessonStartAyah, lessonEndAyah);
    if (!validation.valid) {
      setErrorMsg(
        `Invalid Ayah range (${validation.errorKey || 'error'}, max ${validation.maxAyah || selectedSurah.ayahCount}).`
      );
      return;
    }
    await runSafe(async () => {
      await recordQuranLesson({
        student,
        date: lessonDate,
        surahNumber: lessonSurahNum,
        surahName: selectedSurah.nameEn,
        startAyah: lessonStartAyah,
        endAyah: lessonEndAyah,
        lessonType,
        revisionStatus,
        tajweedNotes,
        comments: lessonComments,
        nextTarget,
        memorizationConfirmed,
      });
      setTajweedNotes('');
      setLessonComments('');
      setNextTarget('');
      setMemorizationConfirmed(false);
      flash(t.common.savedSuccess);
    });
  };

  const handleDraftFeedback = async () => {
    const stu = activeStudents.find((s) => s.id === (gradeStudentId || activeStudents[0]?.id));
    if (!stu || aiDrafting) return;
    setAiDrafting(true);
    setErrorMsg('');
    try {
      const token = await auth.currentUser?.getIdToken();
      const stuAtt = summarizeAttendance(attendance.filter((a) => a.studentId === stu.id));
      const latestLesson = lessons.find((l) => l.studentId === stu.id);
      const res = await fetch('/api/ai/teacher-feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          studentFirstName: stu.fullName.split(' ')[0],
          currentLevel: stu.currentLevel,
          attendanceRate: stuAtt.rate,
          calculatedScore: previewScore,
          recentSurah: latestLesson?.surahName,
          language,
        }),
      });
      const data = (await res.json()) as { draft?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || t.common.errorOccurred);
      } else if (data.draft) {
        setTeacherComments(data.draft);
      }
    } catch {
      setErrorMsg(t.common.errorOccurred);
    } finally {
      setAiDrafting(false);
    }
  };

  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = activeStudents.find((s) => s.id === (gradeStudentId || activeStudents[0]?.id));
    if (!stu) return;
    const stuAtt = summarizeAttendance(attendance.filter((a) => a.studentId === stu.id));
    const confirmedCount = lessons.filter(
      (l) => l.studentId === stu.id && l.memorizationConfirmed
    ).length;
    const suggested = suggestLearningLevel({
      averageScore: previewScore,
      attendanceRate: stuAtt.rate,
      confirmedLessonsCount: confirmedCount,
    });

    await runSafe(async () => {
      await saveAssessment({
        student: stu,
        periodType: gradePeriod,
        semesterName: settings.activeSemester,
        date: new Date().toISOString().slice(0, 10),
        scores: parsedScores,
        weights: settings.weights,
        isApproved: approveGrade,
        teacherComments,
        suggestedLevel: suggested,
        approveLevel: approveLevel || undefined,
      });
      setTeacherComments('');
      setApproveLevel('');
      flash(t.common.savedSuccess);
    });
  };

  const reportStu = activeStudents.find((s) => s.id === reportStudentId) || activeStudents[0];

  return (
    <DashboardShell
      roleLabel={t.roles.ustaz}
      title={userAccount?.displayName || t.roles.ustaz}
      subtitle={settings.activeSemester}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as UstazTab)}
    >
      {statusMsg && (
        <div className="p-3.5 rounded-lg bg-[#E9F7EF] border border-[#087A50]/25 text-sm text-[#064E3B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#087A50]" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 1. OVERVIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.ustazMenu.students}</p>
              <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                {activeStudents.length}
              </p>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.adminMenu.classes}</p>
              <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                {classes.length}
              </p>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.ustazMenu.lessons}</p>
              <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                {lessons.length}
              </p>
            </div>
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
              <p className="text-xs text-[#6B7C72]">{t.ustazMenu.attendance}</p>
              <p className="text-2xl font-bold font-mono-num text-[#087A50] mt-1">
                {summarizeAttendance(attendance).rate}%
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('attendance')}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] cursor-pointer"
            >
              {t.ustazMenu.attendance}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lessons')}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#E5EDE8] text-sm font-semibold text-[#064E3B] hover:bg-[#E9F7EF] cursor-pointer"
            >
              {t.ustazMenu.lessons}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('grades')}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[#E5EDE8] text-sm font-semibold text-[#064E3B] hover:bg-[#E9F7EF] cursor-pointer"
            >
              {t.ustazMenu.grades}
            </button>
          </div>
        </div>
      )}

      {/* 2. MY STUDENTS */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E5EDE8] rounded-xl overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FBF9] text-xs text-[#6B7C72] border-b border-[#E5EDE8]">
                <tr>
                  <th className="p-3.5 text-start">{t.roles.student}</th>
                  <th className="p-3.5 text-start">{t.adminMenu.classes}</th>
                  <th className="p-3.5 text-start">Level</th>
                  <th className="p-3.5 text-end">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EDE8]">
                {activeStudents.map((stu) => (
                  <tr key={stu.id}>
                    <td className="p-3.5 font-semibold text-[#172B24]">
                      {stu.fullName}{' '}
                      <span className="text-xs font-mono-num text-[#6B7C72]">
                        ({stu.studentCode})
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-[#6B7C72]">{stu.className}</td>
                    <td className="p-3.5 text-xs font-semibold text-[#087A50]">
                      {t.academic[stu.currentLevel]}
                    </td>
                    <td className="p-3.5 text-end">
                      <button
                        type="button"
                        onClick={() => setInspectStudent(stu)}
                        className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                      >
                        History
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {inspectStudent && (
            <div className="bg-white border border-[#087A50]/30 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-[#064E3B]">
                  {inspectStudent.fullName} — {t.academic[inspectStudent.currentLevel]}
                </h3>
                <button
                  type="button"
                  onClick={() => setInspectStudent(null)}
                  className="text-xs text-[#6B7C72] hover:text-[#172B24] cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="p-3.5 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8]">
                  <p className="text-xs text-[#6B7C72]">{t.ustazMenu.attendance}</p>
                  <p className="font-bold font-mono-num text-[#064E3B]">
                    {
                      summarizeAttendance(
                        attendance.filter((a) => a.studentId === inspectStudent.id)
                      ).rate
                    }
                    %
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8]">
                  <p className="text-xs text-[#6B7C72]">{t.academic.confirmedMilestone}</p>
                  <p className="font-bold font-mono-num text-[#064E3B]">
                    {
                      lessons.filter(
                        (l) => l.studentId === inspectStudent.id && l.memorizationConfirmed
                      ).length
                    }
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F8FBF9] border border-[#E5EDE8]">
                  <p className="text-xs text-[#6B7C72]">{t.ustazMenu.grades}</p>
                  <p className="font-bold font-mono-num text-[#064E3B]">
                    {assessments.filter((a) => a.studentId === inspectStudent.id).length}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-5">
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-5 flex flex-wrap items-center gap-3">
            <input
              type="date"
              value={attDate}
              onChange={(e) => setAttDate(e.target.value)}
              className="w-full sm:w-auto min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
            />
            <select
              value={attClassFilter}
              onChange={(e) => setAttClassFilter(e.target.value)}
              className="w-full sm:w-auto min-w-0 max-w-full min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
            >
              <option value="">{t.common.all}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select
              value={attRange}
              onChange={(e) =>
                setAttRange(e.target.value as 'daily' | 'weekly' | 'monthly' | 'yearly')
              }
              className="w-full sm:w-auto min-w-0 max-w-full min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
            >
              <option value="daily">{t.academic.daily}</option>
              <option value="weekly">{t.academic.weekly}</option>
              <option value="monthly">{t.academic.monthly}</option>
              <option value="yearly">{t.academic.yearly}</option>
            </select>
          </div>

          <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
            {activeStudents
              .filter((s) => !attClassFilter || s.classId === attClassFilter)
              .map((stu) => {
                const existingRec = attendance.find(
                  (a) => a.studentId === stu.id && a.date === attDate && a.classId === stu.classId
                );
                const statuses: AttendanceStatus[] = ['present', 'late', 'absent', 'excused'];
                return (
                  <div
                    key={stu.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#172B24]">{stu.fullName}</p>
                      <p className="text-xs text-[#6B7C72]">{stu.className}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {statuses.map((st) => {
                        const isSelected = existingRec?.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              void runSafe(async () => {
                                await markStudentAttendance({
                                  student: stu,
                                  date: attDate,
                                  status: st,
                                  existing: !!existingRec,
                                });
                                flash(t.common.savedSuccess);
                              })
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer disabled:opacity-50 transition-colors ${
                              isSelected
                                ? 'bg-[#087A50] text-white'
                                : 'bg-[#F8FBF9] border border-[#E5EDE8] text-[#172B24] hover:border-[#087A50]'
                            }`}
                          >
                            {t.academic[st]}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 4. QUR'AN LESSONS */}
      {activeTab === 'lessons' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void handleSaveLesson(e)}
            className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-[#064E3B]">
              {t.ustazMenu.lessons}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <select
                value={lessonStudentId || activeStudents[0]?.id || ''}
                onChange={(e) => setLessonStudentId(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                {activeStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <select
                value={lessonType}
                onChange={(e) => setLessonType(e.target.value as LessonType)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                <option value="hifz">{t.academic.hifz}</option>
                <option value="murajaah">{t.academic.murajaah}</option>
                <option value="tilawah">{t.academic.tilawah}</option>
              </select>
              <select
                value={lessonSurahNum}
                onChange={(e) => {
                  const num = Number(e.target.value);
                  setLessonSurahNum(num);
                  const found = QURAN_SURAHS.find((x) => x.number === num);
                  if (found) {
                    setLessonStartAyah(1);
                    setLessonEndAyah(Math.min(10, found.ayahCount));
                  }
                }}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                {QURAN_SURAHS.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.nameEn} ({s.ayahCount} ayahs)
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={selectedSurah.ayahCount}
                value={lessonStartAyah}
                onChange={(e) => setLessonStartAyah(Number(e.target.value))}
                placeholder="From Ayah"
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm font-mono-num focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="number"
                min={1}
                max={selectedSurah.ayahCount}
                value={lessonEndAyah}
                onChange={(e) => setLessonEndAyah(Number(e.target.value))}
                placeholder="To Ayah"
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm font-mono-num focus:outline-none focus:border-[#087A50]"
              />
              <select
                value={revisionStatus}
                onChange={(e) => setRevisionStatus(e.target.value as RevisionStatus)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                <option value="strong">{t.academic.strong}</option>
                <option value="satisfactory">{t.academic.satisfactory}</option>
                <option value="needs_revision">{t.academic.needs_revision}</option>
              </select>
              <input
                type="text"
                placeholder="Tajweed Notes"
                value={tajweedNotes}
                onChange={(e) => setTajweedNotes(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <input
                type="text"
                placeholder="Next Target"
                value={nextTarget}
                onChange={(e) => setNextTarget(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <textarea
              rows={2}
              placeholder={t.common.notes}
              value={lessonComments}
              onChange={(e) => setLessonComments(e.target.value)}
              className="w-full min-w-0 p-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-[#064E3B] font-medium">
                <input
                  type="checkbox"
                  checked={memorizationConfirmed}
                  onChange={(e) => setMemorizationConfirmed(e.target.checked)}
                />
                <span>{t.academic.confirmedMilestone}</span>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] px-5 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </form>

          <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
            {lessons.slice(0, 15).map((l) => (
              <div key={l.id} className="p-4 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold text-[#172B24]">
                    {l.studentName} — Surah {l.surahNumber}. {l.surahName} ({l.startAyah}-{l.endAyah})
                  </p>
                  <p className="text-xs text-[#6B7C72]">
                    {l.date} • {t.academic[l.lessonType]}
                  </p>
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded ${
                    l.memorizationConfirmed
                      ? 'bg-[#E9F7EF] text-[#064E3B]'
                      : 'bg-[#F8FBF9] text-[#6B7C72]'
                  }`}
                >
                  {l.memorizationConfirmed ? t.academic.confirmedMilestone : t.academic.lessonOnly}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. GRADES, LEVELS & ACHIEVEMENTS */}
      {activeTab === 'grades' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => void handleSaveAssessment(e)}
            className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display font-bold text-lg text-[#064E3B]">
                {t.ustazMenu.grades}
              </h2>
              <div className="px-3 py-1.5 rounded-lg bg-[#E9F7EF] text-[#064E3B] text-sm font-bold font-mono-num">
                {previewLetter} ({previewScore}%)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={gradeStudentId || activeStudents[0]?.id || ''}
                onChange={(e) => setGradeStudentId(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                {activeStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
              <select
                value={gradePeriod}
                onChange={(e) => setGradePeriod(e.target.value as AssessmentPeriod)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                <option value="daily">{t.academic.daily}</option>
                <option value="weekly">{t.academic.weekly}</option>
                <option value="monthly">{t.academic.monthly}</option>
                <option value="semester">{t.academic.semester}</option>
              </select>
              <select
                value={approveLevel}
                onChange={(e) => setApproveLevel(e.target.value as LearningLevel | '')}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                <option value="">Keep Current Level</option>
                <option value="beginner">{t.academic.beginner}</option>
                <option value="elementary">{t.academic.elementary}</option>
                <option value="intermediate">{t.academic.intermediate}</option>
                <option value="advanced">{t.academic.advanced}</option>
                <option value="excellent">{t.academic.excellent}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {(
                ['memorization', 'tajweed', 'pronunciation', 'revision', 'fluency'] as const
              ).map((cat) => (
                <div key={cat} className="min-w-0">
                  <label className="block text-xs text-[#6B7C72] mb-1 truncate">
                    {t.academic[cat]} ({settings.weights[cat]}%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    placeholder="—"
                    value={scoresDraft[cat]}
                    onChange={(e) =>
                      setScoresDraft({ ...scoresDraft, [cat]: e.target.value })
                    }
                    className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm font-mono-num focus:outline-none focus:border-[#087A50]"
                  />
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#172B24]">{t.common.notes}</label>
                <button
                  type="button"
                  onClick={() => void handleDraftFeedback()}
                  disabled={aiDrafting}
                  className="text-xs font-semibold text-[#087A50] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{aiDrafting ? t.common.loading : t.common.aiSummaryBtn}</span>
                </button>
              </div>
              <textarea
                rows={3}
                value={teacherComments}
                onChange={(e) => setTeacherComments(e.target.value)}
                className="w-full min-w-0 p-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm font-medium text-[#064E3B]">
                <input
                  type="checkbox"
                  checked={approveGrade}
                  onChange={(e) => setApproveGrade(e.target.checked)}
                />
                <span>{t.common.approve} (Publish to Family & Student)</span>
              </label>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] px-5 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </form>

          {/* Issue Achievement / Certificate */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const stu = activeStudents.find((s) => s.id === (achStudentId || activeStudents[0]?.id));
              if (!stu || !achTitle.trim()) return;
              void runSafe(async () => {
                await saveAchievement({
                  student: stu,
                  category: achCategory,
                  title: achTitle,
                  date: new Date().toISOString().slice(0, 10),
                  isApproved: true,
                  certificateIssued: true,
                });
                setAchTitle('');
                flash(t.common.savedSuccess);
              });
            }}
            className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4"
          >
            <h3 className="font-display font-bold text-base text-[#064E3B]">
              {t.studentMenu.achievements}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={achStudentId || activeStudents[0]?.id || ''}
                onChange={(e) => setAchStudentId(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                {activeStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Achievement Title (e.g. Completed Juz Amma)"
                value={achTitle}
                onChange={(e) => setAchTitle(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
              >
                {t.common.approve} & Issue
              </button>
            </div>

            {achievements.length > 0 && (
              <div className="divide-y divide-[#E5EDE8]">
                {achievements.map((ach) => (
                  <div key={ach.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="min-w-0">
                      <strong>{ach.studentName}</strong> — {ach.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => downloadCertificatePdf(ach)}
                      className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer shrink-0"
                    >
                      {t.common.printCertificate}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      )}

      {/* 6. MESSAGES */}
      {activeTab === 'messages' && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const stu = activeStudents.find(
                (s) => s.id === (msgTargetStudentId || activeStudents[0]?.id)
              );
              if (!stu || !msgSubject.trim() || !msgBody.trim()) return;
              void runSafe(async () => {
                await sendMessage({
                  senderName: userAccount?.displayName || 'Ustaz',
                  senderRole: 'ustaz',
                  recipientType: msgRecipientType,
                  familyEmail: stu.familyEmail,
                  studentEmail: stu.studentEmail,
                  teacherEmail: email,
                  studentId: stu.id,
                  classId: stu.classId,
                  subject: msgSubject,
                  body: msgBody,
                });
                setMsgSubject('');
                setMsgBody('');
                flash(t.common.savedSuccess);
              });
            }}
            className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-3"
          >
            <h2 className="font-display font-bold text-lg text-[#064E3B]">
              {t.ustazMenu.messages}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={msgTargetStudentId || activeStudents[0]?.id || ''}
                onChange={(e) => setMsgTargetStudentId(e.target.value)}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                {activeStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.familyEmail})
                  </option>
                ))}
              </select>
              <select
                value={msgRecipientType}
                onChange={(e) => setMsgRecipientType(e.target.value as 'family' | 'student')}
                className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
              >
                <option value="family">{t.roles.family}</option>
                {settings.enableStudentMessaging && (
                  <option value="student">{t.roles.student}</option>
                )}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Subject"
              value={msgSubject}
              onChange={(e) => setMsgSubject(e.target.value)}
              className="w-full min-w-0 min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
            />
            <textarea
              required
              rows={3}
              placeholder="Message..."
              value={msgBody}
              onChange={(e) => setMsgBody(e.target.value)}
              className="w-full min-w-0 p-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
            />
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-5 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
            >
              {t.common.send}
            </button>
          </form>

          <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
            {messages.map((m) => (
              <div key={m.id} className="p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#6B7C72]">
                  <span>
                    {m.senderName} ({m.senderRole})
                  </span>
                  {!m.isRead && m.senderEmail !== email && (
                    <button
                      type="button"
                      onClick={() => void runSafe(() => markMessageRead(m.id))}
                      className="text-[#087A50] font-semibold hover:underline cursor-pointer"
                    >
                      {t.common.markRead}
                    </button>
                  )}
                </div>
                <p className="font-semibold text-sm text-[#172B24]">{m.subject}</p>
                <p className="text-sm text-[#6B7C72]">{m.body}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={reportStu?.id || ''}
              onChange={(e) => setReportStudentId(e.target.value)}
              className="w-full sm:w-auto min-w-0 max-w-full min-h-[40px] px-3 rounded-lg border border-[#E5EDE8] text-sm bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
            >
              {activeStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </select>
            {reportStu && (
              <button
                type="button"
                onClick={() =>
                  downloadStudentReportPdf({
                    student: reportStu,
                    periodLabel: settings.activeSemester,
                    attendance: attendance.filter((a) => a.studentId === reportStu.id),
                    lessons: lessons.filter((l) => l.studentId === reportStu.id),
                    assessments: assessments.filter((a) => a.studentId === reportStu.id),
                    achievements: achievements.filter((a) => a.studentId === reportStu.id),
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
        </div>
      )}

      {/* 8. PROFILE */}
      {activeTab === 'profile' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-2 text-sm">
          <h2 className="font-display font-bold text-lg text-[#064E3B]">
            {t.ustazMenu.profile}
          </h2>
          <p>
            <strong>Name:</strong> {userAccount?.displayName}
          </p>
          <p>
            <strong>Email:</strong> {userAccount?.email}
          </p>
          <p>
            <strong>Role:</strong> {t.roles.ustaz}
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
