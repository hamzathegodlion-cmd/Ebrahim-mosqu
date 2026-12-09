import type {
  AssessmentRecord,
  AssessmentScores,
  AttendanceRecord,
  GradeWeights,
  LearningLevel,
  LetterGrade,
} from '../types/domain';

export const DEFAULT_GRADE_WEIGHTS: GradeWeights = {
  memorization: 30,
  tajweed: 25,
  pronunciation: 15,
  revision: 15,
  fluency: 15,
};

/**
 * Calculates a weighted percentage score across provided categories.
 * Missing/null categories are excluded from the denominator so they
 * never count automatically as zero.
 */
export function calculateWeightedScore(
  scores: AssessmentScores,
  weights: GradeWeights = DEFAULT_GRADE_WEIGHTS
): number {
  const keys: (keyof AssessmentScores)[] = [
    'memorization',
    'tajweed',
    'pronunciation',
    'revision',
    'fluency',
  ];

  let weightedSum = 0;
  let activeWeightSum = 0;

  for (const key of keys) {
    const val = scores[key];
    const weight = weights[key] ?? 0;
    if (typeof val === 'number' && !Number.isNaN(val) && val >= 0 && val <= 100 && weight > 0) {
      weightedSum += val * weight;
      activeWeightSum += weight;
    }
  }

  if (activeWeightSum === 0) return 0;
  return Math.round((weightedSum / activeWeightSum) * 10) / 10;
}

export function scoreToLetterGrade(score: number): LetterGrade {
  if (score >= 97) return 'A+';
  if (score >= 93) return 'A';
  if (score >= 90) return 'A-';
  if (score >= 87) return 'B+';
  if (score >= 83) return 'B';
  if (score >= 80) return 'B-';
  if (score >= 77) return 'C+';
  if (score >= 73) return 'C';
  if (score >= 70) return 'C-';
  if (score >= 60) return 'D';
  return 'F';
}

export function suggestLearningLevel(params: {
  averageScore: number;
  attendanceRate: number;
  confirmedLessonsCount: number;
}): LearningLevel {
  const { averageScore, attendanceRate, confirmedLessonsCount } = params;
  if (averageScore >= 93 && attendanceRate >= 90 && confirmedLessonsCount >= 10) {
    return 'excellent';
  }
  if (averageScore >= 85 && attendanceRate >= 80 && confirmedLessonsCount >= 5) {
    return 'advanced';
  }
  if (averageScore >= 75 && confirmedLessonsCount >= 2) {
    return 'intermediate';
  }
  if (averageScore >= 60 || confirmedLessonsCount >= 1) {
    return 'elementary';
  }
  return 'beginner';
}

export function attendanceDocId(studentId: string, date: string, classId: string): string {
  const sanitize = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 36);
  return `${sanitize(studentId)}_${sanitize(date)}_${sanitize(classId)}`;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  rate: number;
}

export function summarizeAttendance(
  records: AttendanceRecord[],
  fromDate?: string,
  toDate?: string
): AttendanceSummary {
  const filtered = records.filter((r) => {
    if (fromDate && r.date < fromDate) return false;
    if (toDate && r.date > toDate) return false;
    return true;
  });

  const summary: AttendanceSummary = {
    total: filtered.length,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    rate: 0,
  };

  for (const r of filtered) {
    if (r.status === 'present') summary.present++;
    else if (r.status === 'absent') summary.absent++;
    else if (r.status === 'late') summary.late++;
    else if (r.status === 'excused') summary.excused++;
  }

  if (summary.total > 0) {
    summary.rate = Math.round(((summary.present + summary.late * 0.5) / summary.total) * 100);
  }
  return summary;
}

/**
 * Computes an anonymous aggregate class average strictly from approved assessments.
 * Returns null if class average visibility is disabled or there are fewer than 2 records.
 */
export function computeSafeClassAverage(
  assessments: AssessmentRecord[],
  classId: string,
  enabled: boolean
): number | null {
  if (!enabled) return null;
  const approvedInClass = assessments.filter(
    (a) => a.classId === classId && a.isApproved === true
  );
  if (approvedInClass.length < 2) return null;
  const sum = approvedInClass.reduce((acc, a) => acc + a.calculatedScore, 0);
  return Math.round((sum / approvedInClass.length) * 10) / 10;
}
