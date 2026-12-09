import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentReference,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  AchievementRecord,
  AssessmentRecord,
  AssessmentScores,
  AttendanceRecord,
  AttendanceStatus,
  AuditLogEntry,
  BankAccount,
  ClassGroup,
  ContributionRecord,
  FamilyProfile,
  GradeWeights,
  InstitutionSettings,
  LearningLevel,
  LetterGrade,
  MessageRecord,
  NotificationItem,
  ProgramItem,
  PublicSuggestion,
  QuranLesson,
  SiteContent,
  StudentProfile,
  SuggestionCategory,
  SuggestionStatus,
  TeacherProfile,
} from '../types/domain';
import {
  attendanceDocId,
  calculateWeightedScore,
  scoreToLetterGrade,
} from '../utils/academic';
import { DEFAULT_PROGRAMS, DEFAULT_SETTINGS, DEFAULT_SITE_CONTENT } from '../data/defaultContent';

function cleanId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function logAudit(params: {
  action: string;
  category: AuditLogEntry['category'];
  targetId?: string;
  summary: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const path = 'auditLogs';
  try {
    await addDoc(collection(db, path), {
      actorUid: user.uid,
      actorEmail: user.email,
      action: params.action,
      category: params.category,
      ...(params.targetId ? { targetId: params.targetId } : {}),
      summary: params.summary.slice(0, 490),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function createNotification(params: {
  recipientEmail: string;
  type: NotificationItem['type'];
  titleAm: string;
  titleEn: string;
  titleAr: string;
  bodyAm?: string;
  bodyEn?: string;
  bodyAr?: string;
}): Promise<void> {
  const path = 'notifications';
  try {
    await addDoc(collection(db, path), {
      recipientEmail: normalizeEmail(params.recipientEmail),
      type: params.type,
      titleAm: params.titleAm.slice(0, 190),
      titleEn: params.titleEn.slice(0, 190),
      titleAr: params.titleAr.slice(0, 190),
      ...(params.bodyAm ? { bodyAm: params.bodyAm.slice(0, 490) } : {}),
      ...(params.bodyEn ? { bodyEn: params.bodyEn.slice(0, 490) } : {}),
      ...(params.bodyAr ? { bodyAr: params.bodyAr.slice(0, 490) } : {}),
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  const path = `notifications/${id}`;
  try {
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const path = 'siteContent/main';
  try {
    const payload = {
      ...content,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'siteContent', 'main'), payload);
    await logAudit({
      action: 'UPDATE_SITE_CONTENT',
      category: 'content',
      targetId: 'main',
      summary: 'Updated public masjid website content and announcements.',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveProgram(program: Omit<ProgramItem, 'id'> & { id?: string }): Promise<string> {
  const id = program.id || cleanId('prog');
  const path = `programs/${id}`;
  try {
    const ref = doc(db, 'programs', id);
    if (program.id) {
      await updateDoc(ref, {
        slug: program.slug,
        titleAm: program.titleAm,
        titleEn: program.titleEn,
        titleAr: program.titleAr,
        descriptionAm: program.descriptionAm,
        descriptionEn: program.descriptionEn,
        descriptionAr: program.descriptionAr,
        scheduleNote: program.scheduleNote || '',
        isPublished: program.isPublished,
        sortOrder: Number(program.sortOrder) || 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        slug: program.slug,
        titleAm: program.titleAm,
        titleEn: program.titleEn,
        titleAr: program.titleAr,
        descriptionAm: program.descriptionAm,
        descriptionEn: program.descriptionEn,
        descriptionAr: program.descriptionAr,
        scheduleNote: program.scheduleNote || '',
        isPublished: program.isPublished,
        sortOrder: Number(program.sortOrder) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAudit({
      action: program.id ? 'UPDATE_PROGRAM' : 'CREATE_PROGRAM',
      category: 'content',
      targetId: id,
      summary: `Saved program ${program.titleEn} (published=${program.isPublished}).`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProgram(id: string): Promise<void> {
  const path = `programs/${id}`;
  try {
    await deleteDoc(doc(db, 'programs', id));
    await logAudit({
      action: 'DELETE_PROGRAM',
      category: 'content',
      targetId: id,
      summary: `Deleted program ${id}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function saveBankAccount(account: Omit<BankAccount, 'id'> & { id?: string }): Promise<string> {
  const id = account.id || cleanId('bank');
  const path = `bankAccounts/${id}`;
  try {
    const ref = doc(db, 'bankAccounts', id);
    const body = {
      accountHolder: account.accountHolder,
      bankName: account.bankName,
      accountNumber: account.accountNumber,
      currency: account.currency,
      branchInfo: account.branchInfo || '',
      purposeAm: account.purposeAm || '',
      purposeEn: account.purposeEn || '',
      purposeAr: account.purposeAr || '',
      isActive: account.isActive,
      isPublic: account.isPublic,
      sortOrder: Number(account.sortOrder) || 1,
      updatedAt: serverTimestamp(),
    };
    if (account.id) {
      await updateDoc(ref, body);
    } else {
      await setDoc(ref, { ...body, createdAt: serverTimestamp() });
    }
    await logAudit({
      action: account.id ? 'UPDATE_BANK_ACCOUNT' : 'CREATE_BANK_ACCOUNT',
      category: 'finance',
      targetId: id,
      summary: `Saved bank account ${account.bankName} (${account.currency}).`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function submitVisitorTransferClaim(params: {
  amount: number;
  currency: string;
  dateReceived: string;
  purpose: string;
  paymentMethod: string;
  referenceNumber?: string;
  donorNote?: string;
}): Promise<void> {
  const id = cleanId('claim');
  const path = `contributionClaims/${id}`;
  try {
    await setDoc(doc(db, 'contributionClaims', id), {
      amount: Number(params.amount),
      currency: params.currency.trim() || 'ETB',
      dateReceived: params.dateReceived,
      purpose: params.purpose.trim(),
      paymentMethod: params.paymentMethod.trim(),
      ...(params.referenceNumber ? { referenceNumber: params.referenceNumber.trim() } : {}),
      ...(params.donorNote ? { donorNote: params.donorNote.trim() } : {}),
      verificationStatus: 'reported_by_visitor',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function addVerifiedContribution(params: {
  amount: number;
  currency: string;
  dateReceived: string;
  purpose: string;
  paymentMethod: string;
  referenceNumber?: string;
  notes?: string;
}): Promise<void> {
  const id = cleanId('contrib');
  const path = `contributions/${id}`;
  try {
    await setDoc(doc(db, 'contributions', id), {
      amount: Number(params.amount),
      currency: params.currency.trim() || 'ETB',
      dateReceived: params.dateReceived,
      purpose: params.purpose.trim(),
      paymentMethod: params.paymentMethod.trim(),
      ...(params.referenceNumber ? { referenceNumber: params.referenceNumber.trim() } : {}),
      ...(params.notes ? { notes: params.notes.trim() } : {}),
      verificationStatus: 'verified_received',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAudit({
      action: 'RECORD_VERIFIED_CONTRIBUTION',
      category: 'finance',
      targetId: id,
      summary: `Recorded verified contribution ${params.amount} ${params.currency} for ${params.purpose}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function verifyTransferClaim(claim: ContributionRecord): Promise<void> {
  const contribId = cleanId('contrib');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'contributions', contribId), {
      amount: claim.amount,
      currency: claim.currency,
      dateReceived: claim.dateReceived,
      purpose: claim.purpose,
      paymentMethod: claim.paymentMethod,
      ...(claim.referenceNumber ? { referenceNumber: claim.referenceNumber } : {}),
      ...(claim.donorNote ? { donorNote: claim.donorNote } : {}),
      notes: 'Verified by Admin from visitor transfer notice',
      verificationStatus: 'verified_received',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'contributionClaims', claim.id), {
      verificationStatus: 'verified_received',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await logAudit({
      action: 'VERIFY_VISITOR_CLAIM',
      category: 'finance',
      targetId: claim.id,
      summary: `Verified visitor transfer claim ${claim.amount} ${claim.currency} into contributions/${contribId}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `contributionClaims/${claim.id}`);
  }
}

export async function submitPublicSuggestion(params: {
  senderName?: string;
  senderContact?: string;
  category: SuggestionCategory;
  message: string;
}): Promise<void> {
  const id = cleanId('sugg');
  const path = `publicSuggestions/${id}`;
  try {
    await setDoc(doc(db, 'publicSuggestions', id), {
      ...(params.senderName?.trim() ? { senderName: params.senderName.trim() } : {}),
      ...(params.senderContact?.trim() ? { senderContact: params.senderContact.trim() } : {}),
      category: params.category,
      message: params.message.trim(),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateSuggestionStatus(params: {
  id: string;
  status: SuggestionStatus;
  adminNotes: string;
}): Promise<void> {
  const path = `publicSuggestions/${params.id}`;
  try {
    await updateDoc(doc(db, 'publicSuggestions', params.id), {
      status: params.status,
      adminNotes: params.adminNotes,
      updatedAt: serverTimestamp(),
    });
    await logAudit({
      action: 'UPDATE_SUGGESTION',
      category: 'content',
      targetId: params.id,
      summary: `Updated suggestion ${params.id} status to ${params.status}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveTeacher(teacher: Omit<TeacherProfile, 'id'> & { id?: string }): Promise<string> {
  const id = teacher.id || cleanId('tch');
  const email = normalizeEmail(teacher.email);
  const path = `teachers/${id}`;
  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'teachers', id);
    const body = {
      fullName: teacher.fullName.trim(),
      email,
      phone: teacher.phone?.trim() || '',
      specialization: teacher.specialization?.trim() || '',
      isActive: teacher.isActive,
      updatedAt: serverTimestamp(),
    };
    if (teacher.id) {
      batch.update(ref, body);
    } else {
      batch.set(ref, { ...body, createdAt: serverTimestamp() });
    }
    batch.set(doc(db, 'emailDirectory', email), {
      email,
      role: 'ustaz',
      entityId: id,
      displayName: teacher.fullName.trim(),
      isActive: teacher.isActive,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await logAudit({
      action: teacher.id ? 'UPDATE_USTAZ' : 'CREATE_USTAZ',
      category: 'people',
      targetId: id,
      summary: `Saved Ustaz ${teacher.fullName} (${email}, active=${teacher.isActive}).`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveFamily(family: Omit<FamilyProfile, 'id'> & { id?: string }): Promise<string> {
  const id = family.id || cleanId('fam');
  const email = normalizeEmail(family.email);
  const path = `families/${id}`;
  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'families', id);
    const body = {
      guardianName: family.guardianName.trim(),
      email,
      phone: family.phone?.trim() || '',
      address: family.address?.trim() || '',
      isActive: family.isActive,
      updatedAt: serverTimestamp(),
    };
    if (family.id) {
      batch.update(ref, body);
    } else {
      batch.set(ref, { ...body, createdAt: serverTimestamp() });
    }
    batch.set(doc(db, 'emailDirectory', email), {
      email,
      role: 'family',
      entityId: id,
      displayName: family.guardianName.trim(),
      isActive: family.isActive,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    await logAudit({
      action: family.id ? 'UPDATE_FAMILY' : 'CREATE_FAMILY',
      category: 'people',
      targetId: id,
      summary: `Saved Family ${family.guardianName} (${email}, active=${family.isActive}).`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveClassGroup(cls: Omit<ClassGroup, 'id'> & { id?: string }): Promise<string> {
  const id = cls.id || cleanId('cls');
  const path = `classes/${id}`;
  try {
    const ref = doc(db, 'classes', id);
    const body = {
      name: cls.name.trim(),
      programSlug: cls.programSlug.trim(),
      teacherId: cls.teacherId,
      teacherName: cls.teacherName.trim(),
      teacherEmail: normalizeEmail(cls.teacherEmail),
      schedule: cls.schedule?.trim() || '',
      isActive: cls.isActive,
      updatedAt: serverTimestamp(),
    };
    if (cls.id) {
      await updateDoc(ref, body);
    } else {
      await setDoc(ref, { ...body, createdAt: serverTimestamp() });
    }
    await logAudit({
      action: cls.id ? 'UPDATE_CLASS' : 'CREATE_CLASS',
      category: 'academic',
      targetId: id,
      summary: `Saved class ${cls.name} assigned to ${cls.teacherName}.`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveStudent(student: Omit<StudentProfile, 'id'> & { id?: string }): Promise<string> {
  const id = student.id || cleanId('stu');
  const path = `students/${id}`;
  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'students', id);
    const studentEmail = student.studentEmail ? normalizeEmail(student.studentEmail) : '';
    const body = {
      studentCode: student.studentCode.trim(),
      fullName: student.fullName.trim(),
      dateOfBirth: student.dateOfBirth || '',
      gender: student.gender || '',
      familyId: student.familyId,
      familyName: student.familyName || '',
      familyEmail: normalizeEmail(student.familyEmail),
      teacherId: student.teacherId,
      teacherName: student.teacherName || '',
      teacherEmail: normalizeEmail(student.teacherEmail),
      classId: student.classId,
      className: student.className || '',
      studentEmail,
      portalEnabled: Boolean(student.portalEnabled && studentEmail),
      currentLevel: student.currentLevel,
      ...(student.suggestedLevel ? { suggestedLevel: student.suggestedLevel } : {}),
      enrollmentDate: student.enrollmentDate,
      isActive: student.isActive,
      updatedAt: serverTimestamp(),
    };
    if (student.id) {
      batch.update(ref, body);
    } else {
      batch.set(ref, { ...body, createdAt: serverTimestamp() });
    }
    if (studentEmail) {
      batch.set(doc(db, 'emailDirectory', studentEmail), {
        email: studentEmail,
        role: 'student',
        entityId: id,
        displayName: student.fullName.trim(),
        isActive: Boolean(student.isActive && student.portalEnabled),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    await logAudit({
      action: student.id ? 'UPDATE_STUDENT' : 'CREATE_STUDENT',
      category: 'people',
      targetId: id,
      summary: `Saved student ${student.fullName} (${student.studentCode}).`,
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function markStudentAttendance(params: {
  student: StudentProfile;
  date: string;
  status: AttendanceStatus;
  notes?: string;
}): Promise<void> {
  const id = attendanceDocId(params.student.id, params.date, params.student.classId);
  const path = `attendanceRecords/${id}`;
  try {
    const existingSnap = await getDocs(
      query(
        collection(db, 'attendanceRecords'),
        where('studentId', '==', params.student.id),
        where('date', '==', params.date),
        where('classId', '==', params.student.classId)
      )
    );
    const ref = doc(db, 'attendanceRecords', id);
    if (!existingSnap.empty) {
      await updateDoc(ref, {
        status: params.status,
        notes: params.notes || '',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        studentId: params.student.id,
        studentName: params.student.fullName,
        classId: params.student.classId,
        className: params.student.className || '',
        teacherId: params.student.teacherId,
        teacherEmail: params.student.teacherEmail,
        familyEmail: params.student.familyEmail,
        ...(params.student.studentEmail ? { studentEmail: params.student.studentEmail } : {}),
        date: params.date,
        status: params.status,
        notes: params.notes || '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    if (params.status === 'absent') {
      await createNotification({
        recipientEmail: params.student.familyEmail,
        type: 'absence',
        titleAm: `የክትትል ማሳወቂያ — ${params.student.fullName}`,
        titleEn: `Attendance Notice — ${params.student.fullName}`,
        titleAr: `إشعار غياب — ${params.student.fullName}`,
        bodyAm: `${params.date} ላይ ከክፍል ቀርቷል።`,
        bodyEn: `Marked absent on ${params.date}.`,
        bodyAr: `تم تسجيل غياب بتاريخ ${params.date}.`,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function recordQuranLesson(params: {
  student: StudentProfile;
  date: string;
  surahNumber: number;
  surahName: string;
  startAyah: number;
  endAyah: number;
  lessonType: QuranLesson['lessonType'];
  evaluation?: string;
  comments?: string;
  tajweedNotes?: string;
  revisionStatus?: QuranLesson['revisionStatus'];
  nextTarget?: string;
  memorizationConfirmed: boolean;
  additionalSurahNote?: string;
}): Promise<void> {
  const id = cleanId('les');
  const path = `quranLessons/${id}`;
  try {
    await setDoc(doc(db, 'quranLessons', id), {
      studentId: params.student.id,
      studentName: params.student.fullName,
      classId: params.student.classId,
      teacherId: params.student.teacherId,
      teacherName: params.student.teacherName || '',
      teacherEmail: params.student.teacherEmail,
      familyEmail: params.student.familyEmail,
      ...(params.student.studentEmail ? { studentEmail: params.student.studentEmail } : {}),
      date: params.date,
      surahNumber: params.surahNumber,
      surahName: params.surahName,
      startAyah: params.startAyah,
      endAyah: params.endAyah,
      ...(params.additionalSurahNote ? { additionalSurahNote: params.additionalSurahNote } : {}),
      lessonType: params.lessonType,
      evaluation: params.evaluation || '',
      comments: params.comments || '',
      tajweedNotes: params.tajweedNotes || '',
      revisionStatus: params.revisionStatus || 'satisfactory',
      nextTarget: params.nextTarget || '',
      memorizationConfirmed: params.memorizationConfirmed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      recipientEmail: params.student.familyEmail,
      type: 'lesson',
      titleAm: `አዲስ የቁርኣን ትምህርት — ${params.student.fullName}`,
      titleEn: `New Qur'an Lesson — ${params.student.fullName}`,
      titleAr: `درس قرآن جديد — ${params.student.fullName}`,
      bodyAm: `ሱራ ${params.surahName} (አያት ${params.startAyah}-${params.endAyah})`,
      bodyEn: `Surah ${params.surahName} (Ayah ${params.startAyah}-${params.endAyah})`,
      bodyAr: `سورة ${params.surahName} (الآيات ${params.startAyah}-${params.endAyah})`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveAssessment(params: {
  id?: string;
  student: StudentProfile;
  periodType: AssessmentRecord['periodType'];
  semesterName?: string;
  date: string;
  scores: AssessmentScores;
  weights: GradeWeights;
  finalLetterOverride?: LetterGrade;
  isApproved: boolean;
  teacherComments?: string;
  suggestedLevel?: LearningLevel;
  approveLevel?: LearningLevel;
}): Promise<void> {
  const id = params.id || cleanId('asmt');
  const path = `assessments/${id}`;
  const calculatedScore = calculateWeightedScore(params.scores, params.weights);
  const calculatedLetter = scoreToLetterGrade(calculatedScore);
  const userEmail = auth.currentUser?.email?.toLowerCase() || params.student.teacherEmail;

  try {
    const batch = writeBatch(db);
    const ref = doc(db, 'assessments', id);
    const body = {
      studentId: params.student.id,
      studentName: params.student.fullName,
      classId: params.student.classId,
      teacherId: params.student.teacherId,
      teacherEmail: params.student.teacherEmail,
      familyEmail: params.student.familyEmail,
      ...(params.student.studentEmail ? { studentEmail: params.student.studentEmail } : {}),
      periodType: params.periodType,
      semesterName: params.semesterName || '',
      date: params.date,
      scores: params.scores,
      calculatedScore,
      calculatedLetter,
      finalLetter: params.finalLetterOverride || calculatedLetter,
      isApproved: params.isApproved,
      ...(params.isApproved ? { approvedAt: serverTimestamp(), approvedByEmail: userEmail } : {}),
      teacherComments: params.teacherComments || '',
      ...(params.suggestedLevel ? { suggestedLevel: params.suggestedLevel } : {}),
      ...(params.approveLevel ? { approvedLevel: params.approveLevel, levelApproved: true } : { levelApproved: false }),
      changeLog: [`${new Date().toISOString().slice(0, 10)}: ${calculatedLetter} (${calculatedScore}%) by ${userEmail}`],
      updatedAt: serverTimestamp(),
    };
    if (params.id) {
      batch.update(ref, body);
    } else {
      batch.set(ref, { ...body, createdAt: serverTimestamp() });
    }
    if (params.approveLevel) {
      batch.update(doc(db, 'students', params.student.id), {
        currentLevel: params.approveLevel,
        suggestedLevel: params.approveLevel,
        updatedAt: serverTimestamp(),
      });
    } else if (params.suggestedLevel) {
      batch.update(doc(db, 'students', params.student.id), {
        suggestedLevel: params.suggestedLevel,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();

    if (params.isApproved) {
      await createNotification({
        recipientEmail: params.student.familyEmail,
        type: 'grade',
        titleAm: `የተረጋገጠ ውጤት — ${params.student.fullName}`,
        titleEn: `Approved Assessment — ${params.student.fullName}`,
        titleAr: `تقييم معتمد — ${params.student.fullName}`,
        bodyAm: `ውጤት: ${params.finalLetterOverride || calculatedLetter} (${calculatedScore}%)`,
        bodyEn: `Grade: ${params.finalLetterOverride || calculatedLetter} (${calculatedScore}%)`,
        bodyAr: `الدرجة: ${params.finalLetterOverride || calculatedLetter} (${calculatedScore}%)`,
      });
    }
    await logAudit({
      action: params.isApproved ? 'APPROVE_ASSESSMENT' : 'SAVE_ASSESSMENT',
      category: 'academic',
      targetId: id,
      summary: `Saved assessment for ${params.student.fullName}: ${calculatedLetter} (${calculatedScore}%), approved=${params.isApproved}.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveAchievement(params: {
  student: StudentProfile;
  category: AchievementRecord['category'];
  title: string;
  description?: string;
  date: string;
  isApproved: boolean;
  certificateIssued: boolean;
}): Promise<void> {
  const id = cleanId('ach');
  const path = `achievements/${id}`;
  try {
    await setDoc(doc(db, 'achievements', id), {
      studentId: params.student.id,
      studentName: params.student.fullName,
      teacherId: params.student.teacherId,
      teacherEmail: params.student.teacherEmail,
      familyEmail: params.student.familyEmail,
      ...(params.student.studentEmail ? { studentEmail: params.student.studentEmail } : {}),
      category: params.category,
      title: params.title.trim(),
      description: params.description?.trim() || '',
      date: params.date,
      isApproved: params.isApproved,
      certificateIssued: params.certificateIssued,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    if (params.isApproved) {
      await createNotification({
        recipientEmail: params.student.familyEmail,
        type: 'report',
        titleAm: `አዲስ ሽልማት — ${params.student.fullName}`,
        titleEn: `New Achievement — ${params.student.fullName}`,
        titleAr: `إنجاز جديد — ${params.student.fullName}`,
        bodyAm: params.title,
        bodyEn: params.title,
        bodyAr: params.title,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function sendMessage(params: {
  senderName: string;
  senderRole: MessageRecord['senderRole'];
  recipientType: MessageRecord['recipientType'];
  familyEmail?: string;
  studentEmail?: string;
  teacherEmail?: string;
  studentId?: string;
  classId?: string;
  subject: string;
  body: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const id = cleanId('msg');
  const path = `messages/${id}`;
  try {
    await setDoc(doc(db, 'messages', id), {
      senderUid: user.uid,
      senderEmail: user.email.toLowerCase(),
      senderName: params.senderName,
      senderRole: params.senderRole,
      recipientType: params.recipientType,
      ...(params.familyEmail ? { familyEmail: normalizeEmail(params.familyEmail) } : {}),
      ...(params.studentEmail ? { studentEmail: normalizeEmail(params.studentEmail) } : {}),
      ...(params.teacherEmail ? { teacherEmail: normalizeEmail(params.teacherEmail) } : {}),
      ...(params.studentId ? { studentId: params.studentId } : {}),
      ...(params.classId ? { classId: params.classId } : {}),
      subject: params.subject.trim(),
      body: params.body.trim(),
      isRead: false,
      createdAt: serverTimestamp(),
    });
    const targetEmail =
      params.recipientType === 'family'
        ? params.familyEmail
        : params.recipientType === 'ustaz'
          ? params.teacherEmail
          : params.studentEmail;
    if (targetEmail && (params.senderRole === 'admin' || params.senderRole === 'ustaz')) {
      await createNotification({
        recipientEmail: targetEmail,
        type: 'message',
        titleAm: `አዲስ መልዕክት: ${params.subject}`,
        titleEn: `New Message: ${params.subject}`,
        titleAr: `رسالة جديدة: ${params.subject}`,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markMessageRead(id: string): Promise<void> {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), { isRead: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function saveSettings(settings: InstitutionSettings): Promise<void> {
  const path = 'settings/institution';
  try {
    await setDoc(doc(db, 'settings', 'institution'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
    await logAudit({
      action: 'UPDATE_SETTINGS',
      category: 'settings',
      targetId: 'institution',
      summary: `Updated grading weights and institution preferences (${settings.activeSemester}).`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function seedDevelopmentData(): Promise<void> {
  try {
    const batch = writeBatch(db);
    // 1. Site content with sample announcement
    batch.set(doc(db, 'siteContent', 'main'), {
      ...DEFAULT_SITE_CONTENT,
      announcements: [
        {
          id: 'ann_sample_1',
          titleAm: 'አዲስ የሴሚስተር የቁርኣን ክፍሎች ተጀምረዋል',
          titleEn: 'New Semester Qur’an Circles Open',
          titleAr: 'بدء حلقات القرآن الكريم للفصل الجديد',
          bodyAm: 'ወላጆች የተማሪዎችን ምዝገባ ከመስጂዱ አስተዳደር ጋር ማረጋገጥ ይችላሉ።',
          bodyEn: 'Families may confirm their children’s class schedules with the Masjid Admin.',
          bodyAr: 'يمكن لأولياء الأمور تأكيد جداول الطلاب مع إدارة المسجد.',
          date: '2026-12-05',
        },
      ],
      updatedAt: serverTimestamp(),
    });

    // 2. Programs
    DEFAULT_PROGRAMS.forEach((p, idx) => {
      batch.set(doc(db, 'programs', `prog_sample_${idx + 1}`), {
        ...p,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    // 3. Settings
    batch.set(doc(db, 'settings', 'institution'), {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    // 4. Sample Teachers (clearly labeled as sample)
    const t1 = {
      fullName: 'Ustaz Bilal Ahmed (Sample)',
      email: 'ustaz.bilal.sample@ibrahimmasjid.example',
      phone: '0911000001',
      specialization: 'Hifz & Tajweed',
      isActive: true,
    };
    const t2 = {
      fullName: 'Ustaz Yunus Ibrahim (Sample)',
      email: 'ustaz.yunus.sample@ibrahimmasjid.example',
      phone: '0911000002',
      specialization: "Tilawah & Muraja'ah",
      isActive: true,
    };
    batch.set(doc(db, 'teachers', 'tch_sample_1'), {
      ...t1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'teachers', 'tch_sample_2'), {
      ...t2,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'emailDirectory', t1.email), {
      email: t1.email,
      role: 'ustaz',
      entityId: 'tch_sample_1',
      displayName: t1.fullName,
      isActive: true,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'emailDirectory', t2.email), {
      email: t2.email,
      role: 'ustaz',
      entityId: 'tch_sample_2',
      displayName: t2.fullName,
      isActive: true,
      updatedAt: serverTimestamp(),
    });

    // 5. Sample Family
    const fam = {
      guardianName: 'Abdurrahman Musa Family (Sample)',
      email: 'family.musa.sample@ibrahimmasjid.example',
      phone: '0911000003',
      address: 'Masjid Neighborhood',
      isActive: true,
    };
    batch.set(doc(db, 'families', 'fam_sample_1'), {
      ...fam,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'emailDirectory', fam.email), {
      email: fam.email,
      role: 'family',
      entityId: 'fam_sample_1',
      displayName: fam.guardianName,
      isActive: true,
      updatedAt: serverTimestamp(),
    });

    // 6. Sample Class
    batch.set(doc(db, 'classes', 'cls_sample_1'), {
      name: 'Hifz Morning Circle A (Sample)',
      programSlug: 'hifz',
      teacherId: 'tch_sample_1',
      teacherName: t1.fullName,
      teacherEmail: t1.email,
      schedule: 'Mon-Thu 07:30 - 09:00',
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 7. Sample Students
    batch.set(doc(db, 'students', 'stu_sample_1'), {
      studentCode: 'IM-101',
      fullName: 'Zayd Abdurrahman (Sample)',
      dateOfBirth: '2014-05-12',
      gender: 'Male',
      familyId: 'fam_sample_1',
      familyName: fam.guardianName,
      familyEmail: fam.email,
      teacherId: 'tch_sample_1',
      teacherName: t1.fullName,
      teacherEmail: t1.email,
      classId: 'cls_sample_1',
      className: 'Hifz Morning Circle A (Sample)',
      studentEmail: '',
      portalEnabled: false,
      currentLevel: 'intermediate',
      enrollmentDate: '2026-09-01',
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'students', 'stu_sample_2'), {
      studentCode: 'IM-102',
      fullName: 'Maryam Abdurrahman (Sample)',
      dateOfBirth: '2016-08-20',
      gender: 'Female',
      familyId: 'fam_sample_1',
      familyName: fam.guardianName,
      familyEmail: fam.email,
      teacherId: 'tch_sample_1',
      teacherName: t1.fullName,
      teacherEmail: t1.email,
      classId: 'cls_sample_1',
      className: 'Hifz Morning Circle A (Sample)',
      studentEmail: '',
      portalEnabled: false,
      currentLevel: 'elementary',
      enrollmentDate: '2026-09-01',
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // 8. Sample Bank Account (flagged clearly as sample placeholder)
    batch.set(doc(db, 'bankAccounts', 'bank_sample_1'), {
      accountHolder: 'Ibrahim Masjid (Sample Account — Replace Before Launch)',
      bankName: 'Sample Bank',
      accountNumber: '1000-0000-0000-SAMPLE',
      currency: 'ETB',
      branchInfo: 'Main Branch',
      purposeAm: 'ለሙከራ ብቻ — እውነተኛ የመስጂድ ሂሳብ በአስተዳደሩ ይተካ',
      purposeEn: 'Sample placeholder only — replace with verified masjid account',
      purposeAr: 'حساب تجريبي للتطوير — يُستبدل بالحساب المعتمد',
      isActive: false,
      isPublic: false,
      sortOrder: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    await logAudit({
      action: 'SEED_SAMPLE_DATA',
      category: 'settings',
      summary: 'Admin loaded labeled sample development data into Firestore.',
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seedDevelopmentData');
  }
}

export function sortProgramsByOrder(list: ProgramItem[]): ProgramItem[] {
  return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function hasZeroResetMarker(markerId: string): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, 'auditLogs', markerId));
    return snap.exists();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `auditLogs/${markerId}`);
  }
}

const DELETABLE_COLLECTIONS = [
  'students',
  'teachers',
  'families',
  'classes',
  'attendanceRecords',
  'quranLessons',
  'assessments',
  'achievements',
  'messages',
  'notifications',
  'bankAccounts',
  'contributions',
  'contributionClaims',
  'publicSuggestions',
  'programs',
  'emailDirectory',
] as const;

export async function resetAllDataToZero(markerId?: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) {
    throw new Error('Admin authentication required.');
  }

  try {
    if (markerId) {
      const markerSnap = await getDoc(doc(db, 'auditLogs', markerId));
      if (markerSnap.exists()) return;
    }

    const refsToDelete: DocumentReference[] = [];

    for (const colName of DELETABLE_COLLECTIONS) {
      const snap = await getDocs(collection(db, colName));
      snap.docs.forEach((d) => refsToDelete.push(d.ref));
    }

    const usersSnap = await getDocs(collection(db, 'users'));
    usersSnap.docs.forEach((d) => {
      const docEmail = String(d.data().email || '').trim().toLowerCase();
      if (d.id !== user.uid && docEmail !== 'ng5669623@gmail.com') {
        refsToDelete.push(d.ref);
      }
    });

    const BATCH_LIMIT = 400;
    for (let i = 0; i < refsToDelete.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      refsToDelete.slice(i, i + BATCH_LIMIT).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }

    const resetBatch = writeBatch(db);
    resetBatch.set(doc(db, 'siteContent', 'main'), {
      ...DEFAULT_SITE_CONTENT,
      contactPhone: '',
      contactEmail: '',
      socialLinks: {},
      announcements: [],
      updatedAt: serverTimestamp(),
    });
    resetBatch.set(doc(db, 'settings', 'institution'), {
      ...DEFAULT_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    await resetBatch.commit();

    if (markerId) {
      await setDoc(doc(db, 'auditLogs', markerId), {
        actorUid: user.uid,
        actorEmail: user.email,
        action: 'RESET_ALL_DATA_ZERO',
        category: 'settings',
        targetId: markerId,
        summary: `Reset all application data to zero (${refsToDelete.length} records cleared).`,
        createdAt: serverTimestamp(),
      });
    } else {
      await logAudit({
        action: 'RESET_ALL_DATA_ZERO',
        category: 'settings',
        summary: `Admin reset all application data to zero (${refsToDelete.length} records cleared).`,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, 'resetAllDataToZero');
  }
}

export async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  try {
    const snap = await getDocs(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogEntry, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'auditLogs');
  }
}
