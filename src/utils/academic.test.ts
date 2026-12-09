import test from 'node:test';
import assert from 'node:assert/strict';
import { QURAN_SURAHS, validateAyahRange } from '../data/surahs';
import {
  attendanceDocId,
  calculateWeightedScore,
  computeSafeClassAverage,
  scoreToLetterGrade,
  suggestLearningLevel,
  summarizeAttendance,
} from './academic';
import type { AssessmentRecord, AttendanceRecord } from '../types/domain';

test('QURAN_SURAHS contains all 114 surahs totaling 6,236 ayahs', () => {
  assert.equal(QURAN_SURAHS.length, 114);
  const totalAyahs = QURAN_SURAHS.reduce((sum, s) => sum + s.ayahCount, 0);
  assert.equal(totalAyahs, 6236);
});

test('validateAyahRange validates bounds accurately', () => {
  assert.equal(validateAyahRange(1, 1, 7).valid, true);
  assert.equal(validateAyahRange(1, 1, 8).valid, false);
  assert.equal(validateAyahRange(2, 10, 5).valid, false);
  assert.equal(validateAyahRange(115, 1, 3).valid, false);
  assert.equal(validateAyahRange(108, 1, 3).valid, true);
});

test('calculateWeightedScore ignores missing assessments instead of treating them as zero', () => {
  // Only memorization (90, weight 30) and tajweed (80, weight 25) provided -> (90*30 + 80*25) / 55 = 85.45 -> 85.5
  const score = calculateWeightedScore({ memorization: 90, tajweed: 80, revision: null });
  assert.equal(score, 85.5);
  assert.equal(scoreToLetterGrade(score), 'B');
});

test('scoreToLetterGrade covers full scale A+ through F', () => {
  assert.equal(scoreToLetterGrade(98), 'A+');
  assert.equal(scoreToLetterGrade(94), 'A');
  assert.equal(scoreToLetterGrade(90), 'A-');
  assert.equal(scoreToLetterGrade(75), 'C');
  assert.equal(scoreToLetterGrade(55), 'F');
});

test('suggestLearningLevel respects confirmed memorization milestones', () => {
  assert.equal(
    suggestLearningLevel({ averageScore: 95, attendanceRate: 95, confirmedLessonsCount: 12 }),
    'excellent'
  );
  assert.equal(
    suggestLearningLevel({ averageScore: 95, attendanceRate: 95, confirmedLessonsCount: 0 }),
    'elementary'
  );
});

test('attendanceDocId creates deterministic duplicate-preventing IDs', () => {
  const id1 = attendanceDocId('stu-1', '2026-12-05', 'cls-1');
  const id2 = attendanceDocId('stu-1', '2026-12-05', 'cls-1');
  const id3 = attendanceDocId('stu-2', '2026-12-05', 'cls-1');
  assert.equal(id1, id2);
  assert.notEqual(id1, id3);
});

test('summarizeAttendance filters date ranges and computes attendance rate', () => {
  const records: AttendanceRecord[] = [
    {
      id: '1',
      studentId: 's1',
      studentName: 'A',
      classId: 'c1',
      teacherId: 't1',
      teacherEmail: 't@x.com',
      familyEmail: 'f@x.com',
      date: '2026-12-01',
      status: 'present',
    },
    {
      id: '2',
      studentId: 's1',
      studentName: 'A',
      classId: 'c1',
      teacherId: 't1',
      teacherEmail: 't@x.com',
      familyEmail: 'f@x.com',
      date: '2026-12-02',
      status: 'absent',
    },
  ];
  const summary = summarizeAttendance(records, '2026-12-01', '2026-12-31');
  assert.equal(summary.total, 2);
  assert.equal(summary.present, 1);
  assert.equal(summary.absent, 1);
  assert.equal(summary.rate, 50);
});

test('computeSafeClassAverage excludes unapproved grades and respects setting', () => {
  const items: AssessmentRecord[] = [
    {
      id: 'a1',
      studentId: 's1',
      studentName: 'S1',
      classId: 'c1',
      teacherId: 't1',
      teacherEmail: 't@x.com',
      familyEmail: 'f@x.com',
      periodType: 'monthly',
      date: '2026-12-01',
      scores: { memorization: 90 },
      calculatedScore: 90,
      calculatedLetter: 'A-',
      isApproved: true,
    },
    {
      id: 'a2',
      studentId: 's2',
      studentName: 'S2',
      classId: 'c1',
      teacherId: 't1',
      teacherEmail: 't@x.com',
      familyEmail: 'f@x.com',
      periodType: 'monthly',
      date: '2026-12-01',
      scores: { memorization: 80 },
      calculatedScore: 80,
      calculatedLetter: 'B-',
      isApproved: true,
    },
    {
      id: 'a3',
      studentId: 's3',
      studentName: 'S3',
      classId: 'c1',
      teacherId: 't1',
      teacherEmail: 't@x.com',
      familyEmail: 'f@x.com',
      periodType: 'monthly',
      date: '2026-12-01',
      scores: { memorization: 40 },
      calculatedScore: 40,
      calculatedLetter: 'F',
      isApproved: false,
    },
  ];
  assert.equal(computeSafeClassAverage(items, 'c1', false), null);
  assert.equal(computeSafeClassAverage(items, 'c1', true), 85);
});

test('zero-data inputs produce zero attendance summary and null class average', () => {
  assert.deepEqual(summarizeAttendance([]), {
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    rate: 0,
  });
  assert.equal(computeSafeClassAverage([], 'c1', true), null);
});
