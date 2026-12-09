import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  BookOpen,
  MessageSquare,
  FileText,
  UserCircle,
  Download,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { markMessageRead, sendMessage } from '../../lib/firestoreService';
import { useApp } from '../../contexts/AppContext';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import type {
  AchievementRecord,
  AssessmentRecord,
  AttendanceRecord,
  MessageRecord,
  QuranLesson,
  StudentProfile,
} from '../../types/domain';
import { summarizeAttendance } from '../../utils/academic';
import { downloadCertificatePdf, downloadStudentReportPdf } from '../../utils/pdfReport';

type FamilyTab =
  | 'dashboard'
  | 'children'
  | 'attendance'
  | 'progress'
  | 'messages'
  | 'reports'
  | 'profile';

export function FamilyDashboard() {
  const { t, userAccount, settings } = useApp();
  const [activeTab, setActiveTab] = useState<FamilyTab>('dashboard');
  const [selectedChildId, setSelectedChildId] = useState('');
  const [monthsFilter, setMonthsFilter] = useState<1 | 3 | 6 | 12>(3);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sending, setSending] = useState(false);

  const email = userAccount?.email?.toLowerCase() || '';

  const [children, setChildren] = useState<StudentProfile[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [lessons, setLessons] = useState<QuranLesson[]>([]);
  const [assessments, setAssessments] = useState<AssessmentRecord[]>([]);
  const [achievements, setAchievements] = useState<AchievementRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);

  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');

  useEffect(() => {
    if (!email) return;
    const onSnapErr = (label: string) => (err: Error) => {
      console.warn(`${label} listener notice:`, err.message);
    };
    const unsubs = [
      onSnapshot(
        query(collection(db, 'students'), where('familyEmail', '==', email)),
        (s) => {
          const list = s.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StudentProfile, 'id'>),
          }));
          setChildren(list);
        },
        onSnapErr('students')
      ),
      onSnapshot(
        query(collection(db, 'attendanceRecords'), where('familyEmail', '==', email)),
        (s) =>
          setAttendance(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
          ),
        onSnapErr('attendanceRecords')
      ),
      onSnapshot(
        query(collection(db, 'quranLessons'), where('familyEmail', '==', email)),
        (s) =>
          setLessons(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuranLesson, 'id'>) }))),
        onSnapErr('quranLessons')
      ),
      onSnapshot(
        query(
          collection(db, 'assessments'),
          where('familyEmail', '==', email),
          where('isApproved', '==', true)
        ),
        (s) =>
          setAssessments(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AssessmentRecord, 'id'>) }))
          ),
        onSnapErr('assessments')
      ),
      onSnapshot(
        query(
          collection(db, 'achievements'),
          where('familyEmail', '==', email),
          where('isApproved', '==', true)
        ),
        (s) =>
          setAchievements(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AchievementRecord, 'id'>) }))
          ),
        onSnapErr('achievements')
      ),
      onSnapshot(
        query(collection(db, 'messages'), where('familyEmail', '==', email)),
        (s) =>
          setMessages(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MessageRecord, 'id'>) }))),
        onSnapErr('messages')
      ),
    ];
    return () => unsubs.forEach((u) => u());
  }, [email]);

  const activeChild =
    children.find((c) => c.id === selectedChildId) || children[0] || null;

  const childAttendance = useMemo(() => {
    if (!activeChild) return [];
    const cutoff = new Date();
    cutoff.setMonth(cutoff.getMonth() - monthsFilter);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return attendance.filter((a) => a.studentId === activeChild.id && a.date >= cutoffStr);
  }, [attendance, activeChild, monthsFilter]);

  const childLessons = useMemo(
    () => (activeChild ? lessons.filter((l) => l.studentId === activeChild.id) : []),
    [lessons, activeChild]
  );

  const childAssessments = useMemo(
    () => (activeChild ? assessments.filter((a) => a.studentId === activeChild.id) : []),
    [assessments, activeChild]
  );

  const childAchievements = useMemo(
    () => (activeChild ? achievements.filter((a) => a.studentId === activeChild.id) : []),
    [achievements, activeChild]
  );

  const attSummary = useMemo(() => summarizeAttendance(childAttendance), [childAttendance]);
  const unreadMessages = messages.filter((m) => !m.isRead && m.senderEmail !== email).length;

  const navItems: DashboardNavItem[] = [
    { id: 'dashboard', label: t.familyMenu.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'children', label: t.familyMenu.children, icon: <Users className="w-4 h-4" /> },
    { id: 'attendance', label: t.familyMenu.attendance, icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'progress', label: t.familyMenu.progress, icon: <BookOpen className="w-4 h-4" /> },
    {
      id: 'messages',
      label: t.familyMenu.messages,
      icon: <MessageSquare className="w-4 h-4" />,
      badge: unreadMessages,
    },
    { id: 'reports', label: t.familyMenu.reports, icon: <FileText className="w-4 h-4" /> },
    { id: 'profile', label: t.familyMenu.profile, icon: <UserCircle className="w-4 h-4" /> },
  ];

  const handleSendToUstaz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChild || !msgSubject.trim() || !msgBody.trim() || sending) return;
    setSending(true);
    setErrorMsg('');
    try {
      await sendMessage({
        senderName: userAccount?.displayName || activeChild.familyName || 'Family',
        senderRole: 'family',
        recipientType: 'ustaz',
        familyEmail: email,
        teacherEmail: activeChild.teacherEmail,
        studentId: activeChild.id,
        classId: activeChild.classId,
        subject: msgSubject,
        body: msgBody,
      });
      setMsgSubject('');
      setMsgBody('');
      setStatusMsg(t.common.savedSuccess);
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.common.errorOccurred);
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardShell
      roleLabel={t.roles.family}
      title={userAccount?.displayName || t.roles.family}
      subtitle={settings.activeSemester}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as FamilyTab)}
      actions={
        children.length > 0 ? (
          <select
            aria-label={t.common.selectChild}
            value={activeChild?.id || ''}
            onChange={(e) => setSelectedChildId(e.target.value)}
            className="max-w-full min-w-0 min-h-[38px] px-3 rounded-lg border border-[#E5EDE8] bg-white text-sm font-semibold text-[#064E3B] focus:outline-none focus:border-[#087A50]"
          >
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.fullName}
              </option>
            ))}
          </select>
        ) : null
      }
    >
      {statusMsg && (
        <div className="p-3.5 rounded-lg bg-[#E9F7EF] border border-[#087A50]/25 text-sm text-[#064E3B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#087A50] shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMsg}
        </div>
      )}

      {!activeChild ? (
        <div className="bg-white border border-[#E5EDE8] rounded-xl p-8 text-center text-sm text-[#6B7C72]">
          {t.common.noData}
        </div>
      ) : (
        <>
          {/* 1. OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
                <p className="text-xs text-[#6B7C72]">{t.roles.student}</p>
                <p className="text-base font-bold text-[#064E3B] mt-1">{activeChild.fullName}</p>
                <p className="text-xs text-[#087A50] mt-0.5">
                  {t.academic[activeChild.currentLevel]}
                </p>
              </div>
              <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
                <p className="text-xs text-[#6B7C72]">{t.familyMenu.attendance}</p>
                <p className="text-2xl font-bold font-mono-num text-[#087A50] mt-1">
                  {attSummary.rate}%
                </p>
              </div>
              <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
                <p className="text-xs text-[#6B7C72]">{t.academic.confirmedMilestone}</p>
                <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                  {childLessons.filter((l) => l.memorizationConfirmed).length}
                </p>
              </div>
              <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
                <p className="text-xs text-[#6B7C72]">{t.studentMenu.grades}</p>
                <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
                  {childAssessments[0]
                    ? childAssessments[0].finalLetter || childAssessments[0].calculatedLetter
                    : '—'}
                </p>
              </div>
            </div>
          )}

          {/* 2. MY CHILDREN */}
          {activeTab === 'children' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {children.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedChildId(c.id)}
                  className={`bg-white border rounded-xl p-5 cursor-pointer transition-colors ${
                    activeChild.id === c.id ? 'border-[#087A50]' : 'border-[#E5EDE8]'
                  }`}
                >
                  <p className="font-bold text-base text-[#064E3B]">{c.fullName}</p>
                  <p className="text-xs font-mono-num text-[#6B7C72] mt-0.5">{c.studentCode}</p>
                  <p className="text-xs text-[#172B24] mt-2">
                    {t.adminMenu.classes}: {c.className}
                  </p>
                  <p className="text-xs text-[#172B24]">
                    {t.roles.ustaz}: {c.teacherName || c.teacherEmail}
                  </p>
                  <p className="text-xs font-semibold text-[#087A50] mt-2">
                    {t.academic[c.currentLevel]}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* 3. ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E5EDE8] rounded-xl p-4">
                <span className="text-sm font-semibold text-[#064E3B]">
                  {t.familyMenu.attendance}: {attSummary.rate}%
                </span>
                <select
                  value={monthsFilter}
                  onChange={(e) => setMonthsFilter(Number(e.target.value) as 1 | 3 | 6 | 12)}
                  className="max-w-full min-w-0 min-h-[38px] px-3 rounded-lg border border-[#E5EDE8] text-xs bg-white text-[#172B24] focus:outline-none focus:border-[#087A50]"
                >
                  <option value={1}>1 Month</option>
                  <option value={3}>3 Months</option>
                  <option value={6}>6 Months</option>
                  <option value={12}>12 Months</option>
                </select>
              </div>
              <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
                {childAttendance.length === 0 ? (
                  <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
                ) : (
                  childAttendance.map((r) => (
                    <div key={r.id} className="p-4 flex items-center justify-between text-sm">
                      <span className="font-mono-num text-[#172B24]">{r.date}</span>
                      <span className="font-semibold text-[#064E3B]">
                        {t.academic[r.status]}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 4. QUR'AN PROGRESS & ACHIEVEMENTS */}
          {activeTab === 'progress' && (
            <div className="space-y-6">
              <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
                {childLessons.length === 0 ? (
                  <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
                ) : (
                  childLessons.map((l) => (
                    <div key={l.id} className="p-4 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-[#064E3B]">
                          Surah {l.surahNumber}. {l.surahName} (Ayah {l.startAyah}-{l.endAyah})
                        </p>
                        <span className="text-xs font-mono-num text-[#6B7C72]">{l.date}</span>
                      </div>
                      <p className="text-xs text-[#6B7C72]">
                        {t.academic[l.lessonType]} •{' '}
                        {l.memorizationConfirmed
                          ? t.academic.confirmedMilestone
                          : t.academic.lessonOnly}
                      </p>
                      {l.comments && <p className="text-xs text-[#172B24] pt-1">{l.comments}</p>}
                    </div>
                  ))
                )}
              </div>

              {childAchievements.length > 0 && (
                <div className="bg-white border border-[#E5EDE8] rounded-xl p-5 space-y-3">
                  <h3 className="font-display font-bold text-base text-[#064E3B]">
                    {t.studentMenu.achievements}
                  </h3>
                  {childAchievements.map((ach) => (
                    <div key={ach.id} className="flex items-center justify-between text-sm">
                      <span>{ach.title}</span>
                      <button
                        type="button"
                        onClick={() => downloadCertificatePdf(ach)}
                        className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                      >
                        {t.common.printCertificate}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 5. MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => void handleSendToUstaz(e)}
                className="bg-white border border-[#E5EDE8] rounded-xl p-5 space-y-3"
              >
                <h2 className="font-display font-bold text-base text-[#064E3B]">
                  {t.roles.ustaz}: {activeChild.teacherName || activeChild.teacherEmail}
                </h2>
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
                  placeholder="Message to Ustaz..."
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  className="w-full min-w-0 p-3 rounded-lg border border-[#E5EDE8] text-sm focus:outline-none focus:border-[#087A50]"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-[#087A50] text-white text-sm font-semibold hover:bg-[#075B42] disabled:opacity-50 cursor-pointer"
                >
                  {t.common.send}
                </button>
              </form>

              <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
                {messages.map((m) => (
                  <div key={m.id} className="p-4 space-y-1">
                    <div className="flex items-center justify-between text-xs text-[#6B7C72]">
                      <span>{m.senderName}</span>
                      {!m.isRead && m.senderEmail !== email && (
                        <button
                          type="button"
                          onClick={() =>
                            void markMessageRead(m.id).catch((err) =>
                              setErrorMsg(err instanceof Error ? err.message : t.common.errorOccurred)
                            )
                          }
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

          {/* 6. REPORTS */}
          {activeTab === 'reports' && (
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#064E3B]">
                    {t.familyMenu.reports} — {activeChild.fullName}
                  </h2>
                  <p className="text-xs text-[#6B7C72]">{settings.activeSemester}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadStudentReportPdf({
                      student: activeChild,
                      periodLabel: settings.activeSemester,
                      attendance: childAttendance,
                      lessons: childLessons,
                      assessments: childAssessments,
                      achievements: childAchievements,
                      approvedOnly: true,
                    })
                  }
                  className="min-h-[40px] px-4 rounded-lg bg-[#087A50] text-white text-xs font-semibold hover:bg-[#075B42] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.common.downloadPdf}</span>
                </button>
              </div>

              {childAssessments.length === 0 ? (
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{t.common.pendingReview}</span>
                </div>
              ) : (
                <div className="divide-y divide-[#E5EDE8]">
                  {childAssessments.map((a) => (
                    <div key={a.id} className="py-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm text-[#064E3B]">
                          {a.date} • {t.academic[a.periodType]}
                        </span>
                        <span className="font-mono-num font-bold text-sm text-[#087A50]">
                          {a.finalLetter || a.calculatedLetter} ({a.calculatedScore}%)
                        </span>
                      </div>
                      {a.teacherComments && (
                        <p className="text-xs text-[#6B7C72]">{a.teacherComments}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-2 text-sm">
              <h2 className="font-display font-bold text-lg text-[#064E3B]">
                {t.familyMenu.profile}
              </h2>
              <p>
                <strong>Name:</strong> {userAccount?.displayName}
              </p>
              <p>
                <strong>Email:</strong> {userAccount?.email}
              </p>
              <p>
                <strong>Role:</strong> {t.roles.family}
              </p>
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
