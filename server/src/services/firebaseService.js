import admin from 'firebase-admin';
import { AdminPushToken } from '../models/AdminPushToken.js';
import { env } from '../utils/env.js';

let initialized = false;
let warnedMissing = false;

function getFirebaseMessaging() {
  if (initialized) {
    return admin.apps.length > 0 ? admin.messaging() : null;
  }

  let credentialConfig = null;
  if (env.firebase.serviceAccountJson) {
    try {
      credentialConfig = JSON.parse(env.firebase.serviceAccountJson);
    } catch (err) {
      console.error('[Firebase] Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', err.message);
      initialized = true;
      return null;
    }
  } else if (
    env.firebase.projectId &&
    env.firebase.clientEmail &&
    env.firebase.privateKey
  ) {
    credentialConfig = {
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey: env.firebase.privateKey
    };
  }

  initialized = true;

  if (!credentialConfig) {
    if (!warnedMissing) {
      warnedMissing = true;
      console.log(
        '[Firebase] Push notifications disabled (set FIREBASE_* env vars to enable FCM).'
      );
    }
    return null;
  }

  if (admin.apps.length === 0) {
    admin.initializeApp({
      credential: admin.credential.cert(credentialConfig)
    });
  }

  return admin.messaging();
}

export async function sendEnquiryPushNotification(enquiry) {
  const messaging = getFirebaseMessaging();
  if (!messaging) {
    return { sent: 0, skipped: true };
  }

  const tokenDocs = await AdminPushToken.find().lean();
  if (tokenDocs.length === 0) {
    return { sent: 0, skipped: false };
  }

  const tokens = tokenDocs.map((doc) => doc.token);
  const projectLabel = enquiry.projectType ? ` (${enquiry.projectType})` : '';

  const response = await messaging.sendEachForMulticast({
    tokens,
    notification: {
      title: `New Enquiry: ${enquiry.name}`,
      body: `${enquiry.name}${projectLabel} — ${enquiry.message.slice(0, 90)}`
    },
    data: {
      type: 'enquiry:new',
      enquiryId: enquiry._id.toString(),
      url: '/admin/enquiries'
    },
    webpush: {
      fcmOptions: {
        link: '/admin/enquiries'
      }
    }
  });

  const invalidTokens = [];
  response.responses.forEach((resp, idx) => {
    if (!resp.success) {
      const code = resp.error?.code;
      if (
        code === 'messaging/registration-token-not-registered' ||
        code === 'messaging/invalid-registration-token'
      ) {
        invalidTokens.push(tokens[idx]);
      }
    }
  });

  if (invalidTokens.length > 0) {
    await AdminPushToken.deleteMany({ token: { $in: invalidTokens } });
  }

  return {
    sent: response.successCount,
    failed: response.failureCount,
    cleaned: invalidTokens.length
  };
}
