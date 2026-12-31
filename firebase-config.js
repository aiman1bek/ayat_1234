/**
 * ============================================================================
 * ملف إعدادات الربط مع Firebase (Firebase Configuration)
 * ============================================================================
 *
 * خطوات الحصول على بيانات مشروعك من Firebase Console:
 * 1. افتح الرابط: https://console.firebase.google.com/
 * 2. أنشئ مشروعاً جديداً (Add Project) أو اختر مشروعك الحالي.
 * 3. من الصفحة الرئيسية للمشروع، اضغط على أيقونة الويب </> لإضافة تطبيق ويب (Web App).
 * 4. أدخل اسماً للتطبيق واضغط "Register app".
 * 5. ستظهر لك كائن الإعدادات (firebaseConfig) — انسخ القيم واستبدل النصوص أدناه بها.
 *
 * لا تنسَ تفعيل الخدمات التالية من القائمة الجانبية في Firebase Console:
 * - Firestore Database: اضغط "Create database" واختر "Production mode" ثم أضف قواعد الأمان.
 * - Authentication: اضغط "Get started" ثم فعّل خيار "Email/Password"،
 *   وأضف حساب المدير من تبويب "Users" -> "Add user".
 * ============================================================================
 */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

const firebaseConfig = {
  // الصق مفتاح API الخاص بمشروعك هنا
  apiKey: "YOUR_API_KEY",

  // الصق نطاق المصادقة (مثال: my-gift-store.firebaseapp.com)
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",

  // الصق معرف المشروع (Project ID) هنا
  projectId: "YOUR_PROJECT_ID",

  // الصق رابط التخزين (مثال: my-gift-store.appspot.com أو .firebasestorage.app)
  storageBucket: "YOUR_PROJECT_ID.appspot.com",

  // الصق معرف المرسل (Messaging Sender ID) هنا
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",

  // الصق معرف التطبيق (App ID) هنا
  appId: "YOUR_APP_ID"
};

/**
 * التحقق مما إذا تم استبدال القيم الافتراضية بإعدادات مشروع حقيقي
 */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.startsWith("YOUR_") &&
  firebaseConfig.projectId &&
  !firebaseConfig.projectId.startsWith("YOUR_")
);

// تهيئة تطبيق Firebase وتصدير خدمات قاعدة البيانات والمصادقة
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
