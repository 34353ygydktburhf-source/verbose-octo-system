// أمثلة استخدام نظام جولة الترحيب:

// بدء الجولة يدوياً
WelcomeTourSystem.startTour();

// التحقق من إكمال الجولة
const hasCompleted = WelcomeTourSystem._hasCompletedTour("user123");

// إعادة تعيين جولة المستخدم
WelcomeTourSystem._resetUserTour("user123");

// الحصول على إحصائيات
const stats = WelcomeTourSystem.getStatistics();