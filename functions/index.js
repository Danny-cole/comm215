const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();

const allowedRoles = new Set(["admin", "teacher", "student", "parent", "bursar", "librarian"]);

function requireAdmin(request) {
  if (!request.auth || request.auth.token.role !== "admin") {
    throw new HttpsError("permission-denied", "Administrator access required.");
  }
}

async function audit(request, action, target, details = {}) {
  const db = getFirestore();
  await db.collection("auditLogs").add({
    action,
    target,
    details,
    actorUid: request.auth ? request.auth.uid : "anonymous",
    actorRole: request.auth ? request.auth.token.role || null : null,
    createdAt: FieldValue.serverTimestamp()
  });
}

exports.provisionUser = onCall({ enforceAppCheck: true }, async (request) => {
  requireAdmin(request);
  const { email, password, displayName, phoneNumber, role } = request.data;
  if (!email || !password || !displayName || !allowedRoles.has(role) || role === "admin") {
    throw new HttpsError("invalid-argument", "Valid account details and a non-admin role are required.");
  }
  const auth = getAuth();
  const user = await auth.createUser({ email, password, displayName, phoneNumber });
  await auth.setCustomUserClaims(user.uid, { role });
  await getFirestore().collection("users").doc(user.uid).set({
    email,
    displayName,
    phoneNumber: phoneNumber || null,
    role,
    active: true,
    createdAt: FieldValue.serverTimestamp()
  });
  await audit(request, "provision-user", user.uid, { role, email });
  return { uid: user.uid, role };
});

exports.assignAdminRole = onCall({ enforceAppCheck: true }, async (request) => {
  requireAdmin(request);
  const { uid } = request.data;
  if (!uid) throw new HttpsError("invalid-argument", "uid is required.");
  await getAuth().setCustomUserClaims(uid, { role: "admin" });
  await getFirestore().collection("users").doc(uid).set({ role: "admin" }, { merge: true });
  await audit(request, "assign-admin-role", uid);
  return { ok: true };
});

exports.publishResults = onCall({ enforceAppCheck: true }, async (request) => {
  requireAdmin(request);
  const { assessmentId, published } = request.data;
  if (!assessmentId || typeof published !== "boolean") {
    throw new HttpsError("invalid-argument", "assessmentId and published are required.");
  }
  await getFirestore().collection("examinations").doc(assessmentId).update({
    status: published ? "Published" : "Draft",
    publishedAt: published ? FieldValue.serverTimestamp() : null,
    publishedBy: request.auth.uid
  });
  await audit(request, "publish-results", assessmentId, { published });
  return { ok: true };
});

exports.updateAccountStatus = onCall({ enforceAppCheck: true }, async (request) => {
  requireAdmin(request);
  const { uid, disabled } = request.data;
  if (!uid || typeof disabled !== "boolean") {
    throw new HttpsError("invalid-argument", "uid and disabled are required.");
  }
  await getAuth().updateUser(uid, { disabled });
  await getFirestore().collection("users").doc(uid).set({ active: !disabled }, { merge: true });
  await audit(request, "update-account-status", uid, { disabled });
  return { ok: true };
});
