# Security Specification — Ibrahim Masjid Platform

## 1. Data Invariants
1. **No Self-Assigned Roles**: A user cannot assign themselves `'admin'`, `'ustaz'`, `'family'`, or `'student'` when creating or updating `users/{uid}`. Only the bootstrapped admin email (with `email_verified == true`) or a matching Admin-created `emailDirectory/{email}` entry grants a non-guest role.
   - **Bootstrap admin (email)**: `ng5669623@gmail.com` — granted the `admin` role on first sign-in (`isBootstrappedAdmin()` in `firestore.rules`). This email is intentionally the single hardcoded bootstrap admin and is shared by `src/lib/admin.ts` (`BOOTSTRAP_ADMIN_EMAIL`), the auth flow in `src/contexts/AppContext.tsx`, the reset logic in `src/lib/firestoreService.ts`, and `firestore.rules` itself.
2. **Email Verification Gate**: All authenticated privileged reads/writes require `request.auth.token.email_verified == true`.
3. **Strict Teacher Scoping**: An Ustaz can only read/write students, attendance, lessons, assessments, and achievements where `teacherEmail == request.auth.token.email`.
4. **Strict Family Scoping**: A Family account can only read students, attendance, lessons, approved assessments, approved achievements, and messages linked to `familyEmail == request.auth.token.email`.
5. **Strict Student Scoping**: A Student can only read their own record when `portalEnabled == true`, and can never modify academic records, grades, attendance, or assignments.
6. **Approval Gate for Grades & Achievements**: Families and Students can only read assessments (`isApproved == true`) and achievements (`isApproved == true`). Unapproved drafts stay invisible to non-staff.
7. **Public Isolation**: Public visitors can only read `siteContent/main`, published `programs` (`isPublished == true`), and active public `bankAccounts` (`isActive == true && isPublic == true`).
8. **Financial Integrity**: Public visitors can never read `contributions`, `contributionClaims`, or inactive/private `bankAccounts`. Visitor-submitted claims are forced to `verificationStatus == 'reported_by_visitor'` and cannot claim verified receipt.
9. **Immutable Audit Trail**: `auditLogs` can never be updated or deleted once written.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Privilege Escalation on Signup**: User creates `users/{uid}` with `role: 'admin'` while email is not bootstrapped admin or listed in `emailDirectory`.
2. **Shadow Field Injection on Profile Update**: User updates `users/{uid}` adding `role: 'admin'` or `isActive: true`.
3. **Unverified Email Spoof**: User attempts Admin/Ustaz write with `email_verified: false`.
4. **Cross-Family Student Enumeration**: Family A attempts `get` or `list` on `students` belonging to Family B.
5. **Cross-Teacher Lesson Tampering**: Ustaz A attempts to create a `quranLessons` doc for a student assigned to Ustaz B.
6. **Unapproved Grade Leak**: Family reads an `assessments` document where `isApproved == false`.
7. **Student Self-Grading**: Student attempts to `create` or `update` `assessments` or `attendanceRecords`.
8. **Public Suggestion Admin Note Spoof**: Unauthenticated visitor creates `publicSuggestions` with `status: 'addressed'` or extra `adminNotes` field.
9. **Public Contribution Fake Verification**: Unauthenticated visitor creates `contributionClaims` with `verificationStatus: 'verified_received'`.
10. **Private Bank Account Scraping**: Public visitor queries `bankAccounts` where `isPublic == false` or `isActive == false`.
11. **Oversized Payload / ID Poisoning**: Attacker writes a 2KB document ID or 50KB message string exceeding `.size()` limits.
12. **Audit Log Tampering**: User or Ustaz attempts to `update` or `delete` an `auditLogs` entry.
