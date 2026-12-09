import { jsPDF } from 'jspdf';
import type {
  AchievementRecord,
  AssessmentRecord,
  AttendanceRecord,
  QuranLesson,
  StudentProfile,
} from '../types/domain';
import { summarizeAttendance } from './academic';

export function downloadStudentReportPdf(params: {
  student: StudentProfile;
  periodLabel: string;
  attendance: AttendanceRecord[];
  lessons: QuranLesson[];
  assessments: AssessmentRecord[];
  achievements: AchievementRecord[];
  approvedOnly: boolean;
}) {
  const { student, periodLabel, attendance, lessons, assessments, achievements, approvedOnly } =
    params;
  const doc = new jsPDF();

  // Header band
  doc.setFillColor(8, 122, 80); // #087A50
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('IBRAHIM MASJID', 16, 15);
  doc.setFontSize(10);
  doc.text("Qur'an Education & Academic Progress Report", 16, 23);
  doc.setTextColor(198, 164, 92);
  doc.text(periodLabel, 194, 15, { align: 'right' });

  // Student info
  doc.setTextColor(23, 43, 36);
  doc.setFontSize(12);
  let y = 44;
  doc.text(`Student: ${student.fullName} (${student.studentCode})`, 16, y);
  y += 7;
  doc.setFontSize(10);
  doc.setTextColor(107, 124, 114);
  doc.text(`Class: ${student.className || student.classId}  |  Ustaz: ${student.teacherName || student.teacherEmail}`, 16, y);
  y += 6;
  doc.text(`Approved Learning Level: ${student.currentLevel.toUpperCase()}  |  Generated: ${new Date().toISOString().slice(0, 10)}`, 16, y);

  // Attendance Summary
  y += 12;
  doc.setDrawColor(229, 237, 232);
  doc.line(16, y - 4, 194, y - 4);
  doc.setTextColor(7, 91, 66);
  doc.setFontSize(12);
  doc.text('Attendance Summary', 16, y);
  y += 7;
  const attSummary = summarizeAttendance(attendance);
  doc.setTextColor(23, 43, 36);
  doc.setFontSize(10);
  doc.text(
    `Total Sessions: ${attSummary.total}   |   Present: ${attSummary.present}   |   Late: ${attSummary.late}   |   Absent: ${attSummary.absent}   |   Excused: ${attSummary.excused}   |   Rate: ${attSummary.rate}%`,
    16,
    y
  );

  // Approved Assessments
  y += 12;
  doc.setTextColor(7, 91, 66);
  doc.setFontSize(12);
  doc.text('Academic Assessments', 16, y);
  y += 7;
  const visibleAssessments = approvedOnly ? assessments.filter((a) => a.isApproved) : assessments;
  doc.setFontSize(9.5);
  doc.setTextColor(23, 43, 36);
  if (visibleAssessments.length === 0) {
    doc.text('No approved assessments recorded for this period yet.', 16, y);
    y += 6;
  } else {
    for (const a of visibleAssessments.slice(0, 8)) {
      if (y > 265) {
        doc.addPage();
        y = 20;
      }
      const grade = a.finalLetter || a.calculatedLetter;
      const status = a.isApproved ? `Approved (${a.approvedByEmail || 'Ustaz'})` : 'Pending Teacher Review';
      doc.text(`${a.date}  |  ${a.periodType.toUpperCase()}  |  Grade: ${grade} (${a.calculatedScore}%)  |  ${status}`, 16, y);
      y += 5.5;
      if (a.teacherComments) {
        doc.setTextColor(107, 124, 114);
        doc.text(`   Comment: ${a.teacherComments.slice(0, 95)}`, 16, y);
        doc.setTextColor(23, 43, 36);
        y += 5.5;
      }
    }
  }

  // Recent Qur'an Lessons
  y += 8;
  if (y > 250) {
    doc.addPage();
    y = 20;
  }
  doc.setTextColor(7, 91, 66);
  doc.setFontSize(12);
  doc.text("Recent Qur'an Lessons", 16, y);
  y += 7;
  doc.setFontSize(9.5);
  doc.setTextColor(23, 43, 36);
  if (lessons.length === 0) {
    doc.text('No lessons recorded yet.', 16, y);
    y += 6;
  } else {
    for (const l of lessons.slice(0, 10)) {
      if (y > 268) {
        doc.addPage();
        y = 20;
      }
      const milestone = l.memorizationConfirmed ? ' [Confirmed Milestone]' : '';
      doc.text(
        `${l.date}  |  ${l.lessonType.toUpperCase()}  |  Surah ${l.surahNumber}. ${l.surahName} (Ayah ${l.startAyah}-${l.endAyah})${milestone}`,
        16,
        y
      );
      y += 5.5;
    }
  }

  // Verified Achievements
  y += 8;
  if (y > 255) {
    doc.addPage();
    y = 20;
  }
  doc.setTextColor(7, 91, 66);
  doc.setFontSize(12);
  doc.text('Approved Achievements', 16, y);
  y += 7;
  const visibleAchievements = achievements.filter((a) => a.isApproved);
  doc.setFontSize(9.5);
  doc.setTextColor(23, 43, 36);
  if (visibleAchievements.length === 0) {
    doc.text('No approved achievements recorded yet.', 16, y);
  } else {
    for (const ach of visibleAchievements.slice(0, 6)) {
      doc.text(`• ${ach.date} — ${ach.title} (${ach.category})`, 16, y);
      y += 5.5;
    }
  }

  doc.save(`Ibrahim-Masjid-Report-${student.studentCode}.pdf`);
}

export function downloadCertificatePdf(achievement: AchievementRecord) {
  if (!achievement.isApproved) return;
  const doc = new jsPDF({ orientation: 'landscape' });

  // Elegant emerald & gold border
  doc.setDrawColor(8, 122, 80);
  doc.setLineWidth(2);
  doc.rect(10, 10, 277, 190);
  doc.setDrawColor(198, 164, 92);
  doc.setLineWidth(0.8);
  doc.rect(14, 14, 269, 182);

  doc.setTextColor(8, 122, 80);
  doc.setFontSize(14);
  doc.text('IBRAHIM MASJID', 148.5, 36, { align: 'center' });

  doc.setTextColor(198, 164, 92);
  doc.setFontSize(26);
  doc.text('CERTIFICATE OF ACHIEVEMENT', 148.5, 56, { align: 'center' });

  doc.setTextColor(107, 124, 114);
  doc.setFontSize(12);
  doc.text('This certificate is respectfully awarded to', 148.5, 76, { align: 'center' });

  doc.setTextColor(23, 43, 36);
  doc.setFontSize(24);
  doc.text(achievement.studentName, 148.5, 96, { align: 'center' });

  doc.setTextColor(7, 91, 66);
  doc.setFontSize(16);
  doc.text(achievement.title, 148.5, 118, { align: 'center' });

  if (achievement.description) {
    doc.setTextColor(107, 124, 114);
    doc.setFontSize(11);
    doc.text(achievement.description.slice(0, 120), 148.5, 132, { align: 'center' });
  }

  doc.setTextColor(23, 43, 36);
  doc.setFontSize(10);
  doc.text(`Date Approved: ${achievement.date}`, 50, 168);
  doc.text(`Verified By: ${achievement.teacherEmail}`, 247, 168, { align: 'right' });

  doc.save(`Ibrahim-Masjid-Certificate-${achievement.studentName.replace(/\s+/g, '-')}.pdf`);
}
