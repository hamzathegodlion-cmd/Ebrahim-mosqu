import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import {
  TrendingUp,
  BookOpen,
  CalendarCheck,
  Award,
  Trophy,
  MessageSquare,
  UserCircle,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { markMessageRead } from '../../lib/firestoreService';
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
import { downloadCertificatePdf } from '../../utils/pdfReport';

type StudentTab =
  | 'progress'
  | 'lessons'
  | 'attendance'
  | 'grades'
  | 'achievements'
  | 'messages'
  | 'profile';

export function StudentDashboard() {
  const { t, userAccount, settings } = useApp();
  const [activeTab, setActiveTab] = useState<StudentTab>('progress');
  const email = userAccount?.email?.toLowerCase() || '';

  const [student, setStudent] = useState<StudentProfile | null>(null);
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
        query(
          collection(db, 'students'),
          where('studentEmail', '==', email),
          where('portalEnabled', '==', true)
        ),
        (s) => {
          if (!s.empty) {
            const d = s.docs[0];
            setStudent({ id: d.id, ...(d.data() as Omit<StudentProfile, 'id'>) });
          } else {
            setStudent(null);
          }
        },
        onSnapErr('students')
      ),
      onSnapshot(
        query(collection(db, 'attendanceRecords'), where('studentEmail', '==', email)),
        (s) =>
          setAttendance(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
          ),
        onSnapErr('attendanceRecords')
      ),
      onSnapshot(
        query(collection(db, 'quranLessons'), where('studentEmail', '==', email)),
        (s) =>
          setLessons(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuranLesson, 'id'>) }))),
        onSnapErr('quranLessons')
      ),
      onSnapshot(
        query(
          collection(db, 'assessments'),
          where('studentEmail', '==', email),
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
          where('studentEmail', '==', email),
          where('isApproved', '==', true)
        ),
        (s) =>
          setAchievements(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AchievementRecord, 'id'>) }))
          ),
        onSnapErr('achievements')
      ),
      onSnapshot(
        query(
          collection(db, 'messages'),
          where('studentEmail', '==', email),
          where('recipientType', '==', 'student')
        ),
        (s) =>
          setMessages(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MessageRecord, 'id'>) }))),
        onSnapErr('messages')
      ),
    ];
    return () => unsubs.forEach((u) => u());
  }, [email]);

  const attSummary = summarizeAttendance(attendance);
  const unreadMessages = messages.filter((m) => !m.isRead).length;

  const navItems: DashboardNavItem[] = [
    { id: 'progress', label: t.studentMenu.progress, icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'lessons', label: t.studentMenu.lessons, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'attendance', label: t.studentMenu.attendance, icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'grades', label: t.studentMenu.grades, icon: <Award className="w-4 h-4" /> },
    { id: 'achievements', label: t.studentMenu.achievements, icon: <Trophy className="w-4 h-4" /> },
    ...(settings.enableStudentMessaging
      ? [
          {
            id: 'messages',
            label: t.studentMenu.messages,
            icon: <MessageSquare className="w-4 h-4" />,
            badge: unreadMessages,
          },
        ]
      : []),
    { id: 'profile', label: t.studentMenu.profile, icon: <UserCircle className="w-4 h-4" /> },
  ];

  return (
    <DashboardShell
      roleLabel={t.roles.student}
      title={student?.fullName || userAccount?.displayName || t.roles.student}
      subtitle={student?.className || settings.activeSemester}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(id) => setActiveTab(id as StudentTab)}
    >
      {activeTab === 'progress' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
            <p className="text-xs text-[#6B7C72]">Level</p>
            <p className="text-xl font-bold text-[#064E3B] mt-1">
              {student ? t.academic[student.currentLevel] : '—'}
            </p>
          </div>
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
            <p className="text-xs text-[#6B7C72]">{t.studentMenu.attendance}</p>
            <p className="text-2xl font-bold font-mono-num text-[#087A50] mt-1">
              {attSummary.rate}%
            </p>
          </div>
          <div className="bg-white border border-[#E5EDE8] rounded-xl p-5">
            <p className="text-xs text-[#6B7C72]">{t.academic.confirmedMilestone}</p>
            <p className="text-2xl font-bold font-mono-num text-[#064E3B] mt-1">
              {lessons.filter((l) => l.memorizationConfirmed).length}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'lessons' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
          {lessons.length === 0 ? (
            <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
          ) : (
            lessons.map((l) => (
              <div key={l.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#064E3B]">
                    Surah {l.surahNumber}. {l.surahName} ({l.startAyah}-{l.endAyah})
                  </p>
                  <p className="text-xs text-[#6B7C72]">
                    {l.date} • {t.academic[l.lessonType]}
                  </p>
                </div>
                {l.nextTarget && (
                  <span className="text-xs text-[#087A50]">Next: {l.nextTarget}</span>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'attendance' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
          {attendance.length === 0 ? (
            <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
          ) : (
            attendance.map((r) => (
              <div key={r.id} className="p-4 flex items-center justify-between text-sm">
                <span className="font-mono-num">{r.date}</span>
                <span className="font-semibold text-[#064E3B]">{t.academic[r.status]}</span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'grades' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
          {assessments.length === 0 ? (
            <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
          ) : (
            assessments.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#064E3B]">
                    {a.date} • {t.academic[a.periodType]}
                  </p>
                  {a.teacherComments && (
                    <p className="text-xs text-[#6B7C72] mt-0.5">{a.teacherComments}</p>
                  )}
                </div>
                <span className="font-mono-num font-bold text-[#087A50]">
                  {a.finalLetter || a.calculatedLetter} ({a.calculatedScore}%)
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
          {achievements.length === 0 ? (
            <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
          ) : (
            achievements.map((ach) => (
              <div key={ach.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-[#064E3B]">{ach.title}</p>
                  <p className="text-xs text-[#6B7C72]">{ach.date}</p>
                </div>
                <button
                  type="button"
                  onClick={() => downloadCertificatePdf(ach)}
                  className="text-xs font-semibold text-[#087A50] hover:underline cursor-pointer"
                >
                  {t.common.printCertificate}
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'messages' && settings.enableStudentMessaging && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl divide-y divide-[#E5EDE8]">
          {messages.length === 0 ? (
            <p className="p-6 text-sm text-[#6B7C72] text-center">{t.common.noData}</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="p-4 space-y-1">
                <div className="flex items-center justify-between text-xs text-[#6B7C72]">
                  <span>{m.senderName}</span>
                  {!m.isRead && (
                    <button
                      type="button"
                      onClick={() => void markMessageRead(m.id)}
                      className="text-[#087A50] font-semibold hover:underline cursor-pointer"
                    >
                      {t.common.markRead}
                    </button>
                  )}
                </div>
                <p className="font-semibold text-sm text-[#172B24]">{m.subject}</p>
                <p className="text-sm text-[#6B7C72]">{m.body}</p>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="bg-white border border-[#E5EDE8] rounded-xl p-6 space-y-2 text-sm">
          <h2 className="font-display font-bold text-lg text-[#064E3B]">
            {t.studentMenu.profile}
          </h2>
          <p>
            <strong>Name:</strong> {student?.fullName || userAccount?.displayName}
          </p>
          <p>
            <strong>Email:</strong> {userAccount?.email}
          </p>
          <p>
            <strong>Class:</strong> {student?.className || '—'}
          </p>
          <p>
            <strong>Ustaz:</strong> {student?.teacherName || student?.teacherEmail || '—'}
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
