# Security Specification — GameHub Chiến Binh

## 1. Data Invariants
1. **Owner-Only Writes:** All mutations (`create`, `update`, `delete`) across `games`, `custom_questions`, `app_config`, and `admins` are strictly limited to the verified Owner Google account (`bachsuong2712@gmail.com` with `request.auth.token.email_verified == true`) or an entry in `/admins/{uid}` with `email_verified == true`.
2. **Zero PII in Public Catalog Collections:** `games`, `custom_questions`, and `app_config` contain purely educational game configurations and quiz questions (`isPublic == true`), with no student/user emails, phones, or addresses.
3. **Strict Identity & Temporal Integrity:** Every written document must set `updatedBy == request.auth.uid` and `updatedAt == request.time`.
4. **Strict Document ID & Payload Bounds:** All document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string and array field has explicit `.size()` boundaries matching `firebase-blueprint.json`.
5. **Query Enforcer:** Every `allow list` rule explicitly validates `resource.data.isPublic == true || isAdmin()`, never relying on client filtering alone.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Game Edit:** Anonymous visitor attempts `setDoc('/games/g01', { ... })`.
2. **Non-Owner Authenticated Write:** Signed-in Google user `student@gmail.com` attempts to update `/games/g01`.
3. **Email Spoofing (Unverified Email):** Token claims `email: 'bachsuong2712@gmail.com'` but `email_verified: false`.
4. **Self-Privilege Escalation:** Signed-in non-owner tries to create `/admins/{theirUid}` with `{ uid, role: 'admin' }`.
5. **Shadow / Ghost Field Injection on Game:** Admin attempts to write `/games/g01` with extra field `hackedField: true`.
6. **Shadow / Ghost Field Injection on Question:** Admin attempts to write `/custom_questions/q1` with extra field `secret: "x"`.
7. **ID Poisoning:** Admin attempts to create `/custom_questions/../../../bad$id` or an ID > 128 chars.
8. **Value Poisoning (Oversized String):** Admin attempts to write a question with `question` length > 2000 chars.
9. **Array Bombing:** Admin attempts to write `options` with 50 items (> 10 max) or non-string first element.
10. **Forged `updatedBy` Identity:** Admin attempts to set `updatedBy: "someone-else-uid"` instead of `request.auth.uid`.
11. **Forged Client Timestamp:** Admin attempts to set `updatedAt` to a client-chosen past timestamp instead of `request.time`.
12. **Unfiltered / Unauthorized Collection Access:** Non-admin attempts to read `/admins/{uid}` or access an unknown collection `/secret_collection/doc1`.
