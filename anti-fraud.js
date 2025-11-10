/**
 * 🛡️ نظام منع الغش - Anti Fraud System
 * نظام متقدم لاكتشاف ومنع الأنشطة المشبوهة في متجر الألعاب
 * @version 1.0.0
 */

const AntiFraudSystem = {
    config: {
        systemName: "AntiFraudSystem",
        version: "1.0.0",
        fraudThreshold: 75, // الحد الأدنى لنقاط الغش للحظر التلقائي
        maxAttempts: 5, // الحد الأقصى للمحاولات المشبوهة
        checkInterval: 30000, // فحص كل 30 ثانية
        dataRetention: 30 // أيام حفظ البيانات
    },

    isInitialized: false,
    fraudScores: new Map(),
    deviceFingerprints: new Map(),
    userBehavior: new Map(),
    suspiciousActivities: new Map(),

    /**
     * تهيئة النظام والتكامل مع الأنظمة الأخرى
     */
    init: function() {
        if (this.isInitialized) {
            console.warn('🛡️ نظام منع الغش مفعل بالفعل');
            return true;
        }

        try {
            console.log('🚀 تهيئة نظام منع الغش...');

            // التكامل مع نظام المصادقة
            if (window.AuthSystem) {
                this._integrateWithAuth();
            }

            // التكامل مع نظام الأمان
            if (window.SecuritySystem) {
                this._integrateWithSecurity();
            }

            // التكامل مع نظام الإشعارات
            if (window.NotificationSystem) {
                this._integrateWithNotifications();
            }

            // التكامل مع نظام المشرفين
            if (window.AdminRoles) {
                this._integrateWithAdmin();
            }

            // بدء المراقبة المستمرة
            this._startMonitoring();

            this.isInitialized = true;
            console.log('✅ نظام منع الغش مفعل بنجاح');
            
            // إرسال إشعار للمشرفين
            this._notifyAdmins('تفعيل النظام', 'تم تفعيل نظام منع الغش بنجاح');
            
            return true;

        } catch (error) {
            console.error('❌ فشل في تهيئة نظام منع الغش:', error);
            this._handleError(error);
            return false;
        }
    },

    /**
     * التكامل مع نظام المصادقة
     */
    _integrateWithAuth: function() {
        const auth = window.AuthSystem;
        
        // مراقبة تسجيل الدخول
        auth.onLogin((userData) => {
            this._analyzeLoginBehavior(userData);
        });

        // مراقبة تسجيل الحسابات الجديدة
        auth.onRegister((userData) => {
            this._analyzeRegistration(userData);
        });

        console.log('✅ تم التكامل مع نظام المصادقة');
    },

    /**
     * التكامل مع نظام الأمان
     */
    _integrateWithSecurity: function() {
        const security = window.SecuritySystem;
        
        // مشاركة البيانات المشبوهة
        security.reportSuspiciousActivity = (activity) => {
            this._processSuspiciousActivity(activity);
        };

        // الحصول على تقارير الأمان
        this.getSecurityReports = () => {
            return security.getActivityReports();
        };

        console.log('✅ تم التكامل مع نظام الأمان');
    },

    /**
     * التكامل مع نظام الإشعارات
     */
    _integrateWithNotifications: function() {
        const notifications = window.NotificationSystem;
        
        this.sendFraudAlert = (userId, message, severity) => {
            notifications.create({
                title: '⚠️ تنبيه غش',
                message: message,
                type: 'alert',
                userId: userId,
                priority: severity === 'high' ? 'urgent' : 'high'
            });
        };

        console.log('✅ تم التكامل مع نظام الإشعارات');
    },

    /**
     * التكامل مع نظام المشرفين
     */
    _integrateWithAdmin: function() {
        const admin = window.AdminRoles;
        
        // إضافة صلاحيات المراقبة للمشرفين
        admin.addPermission('fraud_monitor', {
            name: 'مراقبة الغش',
            description: 'القدرة على مراقبة ومتابعة الأنشطة المشبوهة',
            level: 'moderator'
        });

        console.log('✅ تم التكامل مع نظام المشرفين');
    },

    /**
     * تحليل سلوك تسجيل الدخول
     */
    _analyzeLoginBehavior: function(userData) {
        const fingerprint = this._generateDeviceFingerprint();
        const userId = userData.id;
        
        // التحقق من البصمة الرقمية
        const existingFingerprint = this.deviceFingerprints.get(fingerprint);
        if (existingFingerprint && existingFingerprint.userId !== userId) {
            this._increaseFraudScore(userId, 20, 'تسجيل دخول من جهة معروفة لحساب آخر');
        }

        // تحليل وقت تسجيل الدخول
        this._analyzeLoginTime(userData);

        // تحديث سلوك المستخدم
        this._updateUserBehavior(userId, 'login', {
            timestamp: Date.now(),
            fingerprint: fingerprint,
            ip: userData.ip
        });
    },

    /**
     * تحليل تسجيل الحسابات الجديدة
     */
    _analyzeRegistration: function(userData) {
        const fingerprint = this._generateDeviceFingerprint();
        const userId = userData.id;

        // التحقق من الحسابات المتعددة
        this._checkMultipleAccounts(fingerprint, userId);

        // تحليل بيانات التسجيل
        this._analyzeRegistrationData(userData);
    },

    /**
     * التحقق من الحسابات المتعددة
     */
    _checkMultipleAccounts: function(fingerprint, newUserId) {
        let accounts = this.deviceFingerprints.get(fingerprint) || [];
        
        if (accounts.length >= 2) {
            accounts.forEach(userId => {
                this._increaseFraudScore(userId, 15, 'اشتباه حسابات متعددة');
            });
        }

        accounts.push(newUserId);
        this.deviceFingerprints.set(fingerprint, accounts);
    },

    /**
     * توليد البصمة الرقمية للجهاز
     */
    _generateDeviceFingerprint: function() {
        const components = [
            navigator.userAgent,
            navigator.language,
            screen.colorDepth,
            screen.width + 'x' + screen.height,
            new Date().getTimezoneOffset()
        ].join('|');
        
        return this._hashString(components);
    },

    /**
     * تحليل وقت تسجيل الدخول
     */
    _analyzeLoginTime: function(userData) {
        const now = new Date();
        const hour = now.getHours();
        const userId = userData.id;
        
        // تسجيل الدخول في أوقات غير اعتيادية
        if (hour >= 2 && hour <= 5) {
            this._increaseFraudScore(userId, 5, 'تسجيل دخول في وقت غير اعتيادي');
        }
    },

    /**
     * زيادة نقاط الغش
     */
    _increaseFraudScore: function(userId, points, reason) {
        const currentScore = this.fraudScores.get(userId) || 0;
        const newScore = currentScore + points;
        
        this.fraudScores.set(userId, newScore);
        
        // تسجيل النشاط المشبوه
        this._logSuspiciousActivity(userId, points, reason, newScore);
        
        // التحقق من تجاوز الحد
        if (newScore >= this.config.fraudThreshold) {
            this._autoBanUser(userId, reason);
        }
        
        // إشعار المشرفين إذا كانت النقاط عالية
        if (newScore >= 50) {
            this._notifyAdmins('نقاط غش مرتفعة', 
                `المستخدم ${userId} لديه ${newScore} نقطة غش - السبب: ${reason}`);
        }
        
        return newScore;
    },

    /**
     * حظر تلقائي للمستخدم
     */
    _autoBanUser: function(userId, reason) {
        try {
            // التكامل مع نظام الأمان للحظر
            if (window.SecuritySystem) {
                window.SecuritySystem.banUser(userId, `حظر تلقائي - نظام منع الغش: ${reason}`);
            }
            
            // إشعار المشرفين
            this._notifyAdmins('حظر تلقائي', 
                `تم حظر المستخدم ${userId} تلقائياً - السبب: ${reason}`);
                
            console.log(`🔒 تم حظر المستخدم ${userId} تلقائياً`);
            
        } catch (error) {
            console.error('❌ فشل في الحظر التلقائي:', error);
        }
    },

    /**
     * تسجيل النشاط المشبوه
     */
    _logSuspiciousActivity: function(userId, points, reason, totalScore) {
        const activity = {
            userId: userId,
            timestamp: Date.now(),
            points: points,
            reason: reason,
            totalScore: totalScore,
            fingerprint: this._generateDeviceFingerprint()
        };
        
        this.suspiciousActivities.set(Date.now(), activity);
        
        // حفظ في التخزين المحلي للتحليل اللاحق
        this._saveToLocalStorage(activity);
    },

    /**
     * بدء المراقبة المستمرة
     */
    _startMonitoring: function() {
        setInterval(() => {
            this._performPeriodicChecks();
        }, this.config.checkInterval);
    },

    /**
     * فحوصات دورية
     */
    _performPeriodicChecks: function() {
        this._cleanOldData();
        this._analyzeUserPatterns();
        this._checkForSuspiciousPatterns();
    },

    /**
     * تنظيف البيانات القديمة
     */
    _cleanOldData: function() {
        const retentionTime = this.config.dataRetention * 24 * 60 * 60 * 1000;
        const cutoffTime = Date.now() - retentionTime;
        
        for (let [timestamp, activity] of this.suspiciousActivities) {
            if (timestamp < cutoffTime) {
                this.suspiciousActivities.delete(timestamp);
            }
        }
    },

    /**
     * تحليل أنماط المستخدمين
     */
    _analyzeUserPatterns: function() {
        // تحليل الأنماط غير الاعتيادية في استخدام النظام
        this.userBehavior.forEach((behavior, userId) => {
            if (behavior.actions > 100) { // عدد كبير من الإجراءات في وقت قصير
                this._increaseFraudScore(userId, 10, 'نشاط مكثف غير اعتيادي');
            }
        });
    },

    /**
     * التحقق من الأنماط المشبوهة
     */
    _checkForSuspiciousPatterns: function() {
        // البحث عن أنماط متكررة تشير إلى أنشطة آلية
        const patterns = this._detectAutomatedPatterns();
        patterns.forEach(pattern => {
            this._increaseFraudScore(pattern.userId, 25, 'نشاط آلي مشبوه');
        });
    },

    /**
     * كشف الأنماط الآلية
     */
    _detectAutomatedPatterns: function() {
        const suspiciousPatterns = [];
        // تنفيذ خوارزميات كشف الأنماط الآلية
        return suspiciousPatterns;
    },

    /**
     * تحديث سلوك المستخدم
     */
    _updateUserBehavior: function(userId, action, metadata) {
        let behavior = this.userBehavior.get(userId) || {
            actions: 0,
            lastAction: 0,
            actionsToday: 0
        };
        
        behavior.actions++;
        behavior.lastAction = Date.now();
        
        // إعادة تعيين العد اليومي إذا كان يوم جديد
        const today = new Date().toDateString();
        if (behavior.lastActionDate !== today) {
            behavior.actionsToday = 0;
            behavior.lastActionDate = today;
        }
        
        behavior.actionsToday++;
        
        this.userBehavior.set(userId, behavior);
    },

    /**
     * إشعار المشرفين
     */
    _notifyAdmins: function(title, message) {
        if (window.NotificationSystem && window.AdminRoles) {
            const admins = window.AdminRoles.getUsersWithPermission('fraud_monitor');
            admins.forEach(admin => {
                this.sendFraudAlert(admin.id, `${title}: ${message}`, 'medium');
            });
        }
    },

    /**
     * حفظ في التخزين المحلي
     */
    _saveToLocalStorage: function(activity) {
        try {
            const key = `fraud_activity_${activity.timestamp}`;
            localStorage.setItem(key, JSON.stringify(activity));
        } catch (error) {
            console.warn('⚠️无法保存到本地存储:', error);
        }
    },

    /**
     * دالة التجزئة
     */
    _hashString: function(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(36);
    },

    /**
     * معالجة الأخطاء
     */
    _handleError: function(error) {
        console.error('❌ خطأ في نظام منع الغش:', error);
        
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'خطأ في نظام منع الغش',
                message: error.message,
                type: 'error',
                priority: 'high'
            });
        }
    },

    // ========== الوظائف العامة ==========

    /**
     * الحصول على تقرير الغش للمستخدم
     */
    getUserFraudReport: function(userId) {
        if (!this.isInitialized) {
            throw new Error('النظام غير مهيء');
        }

        const score = this.fraudScores.get(userId) || 0;
        const activities = Array.from(this.suspiciousActivities.values())
            .filter(activity => activity.userId === userId)
            .sort((a, b) => b.timestamp - a.timestamp);

        return {
            userId: userId,
            fraudScore: score,
            riskLevel: this._calculateRiskLevel(score),
            suspiciousActivities: activities,
            deviceFingerprints: this.deviceFingerprints.get(userId) || [],
            lastUpdated: Date.now()
        };
    },

    /**
     * حساب مستوى الخطورة
     */
    _calculateRiskLevel: function(score) {
        if (score >= 75) return 'عالٍ جداً';
        if (score >= 50) return 'عالٍ';
        if (score >= 25) return 'متوسط';
        if (score >= 10) return 'منخفض';
        return 'آمن';
    },

    /**
     * إعادة تعيين نقاط الغش
     */
    resetFraudScore: function(userId, adminId) {
        if (!window.AdminRoles || !window.AdminRoles.hasPermission(adminId, 'fraud_monitor')) {
            throw new Error('غير مصرح به');
        }

        this.fraudScores.delete(userId);
        
        // تسجيل الإجراء
        this._logAdminAction(adminId, `إعادة تعيين نقاط الغش للمستخدم ${userId}`);
        
        return true;
    },

    /**
     * تسجيل إجراء المشرف
     */
    _logAdminAction: function(adminId, action) {
        console.log(`👤 إجراء مشرف: ${adminId} - ${action}`);
        
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'إجراء مشرف - نظام الغش',
                message: action,
                userId: adminId,
                type: 'info'
            });
        }
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            totalMonitoredUsers: this.userBehavior.size,
            highRiskUsers: Array.from(this.fraudScores.entries())
                .filter(([_, score]) => score >= 50).length,
            totalSuspiciousActivities: this.suspiciousActivities.size,
            autoBansToday: this._getTodayAutoBans(),
            systemStatus: this.isInitialized ? 'نشط' : 'غير نشط'
        };
    },

    /**
     * الحصول على عدد الحظور التلقائية اليوم
     */
    _getTodayAutoBans: function() {
        // تنفيذ منطق عد الحظور التلقائية
        return 0;
    }
};

// تصدير النظام إلى النطاق العام
window.AntiFraudSystem = AntiFraudSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.GameStore && window.AuthSystem) {
            AntiFraudSystem.init();
        }
    }, 1000);
});

console.log('🛡️ نظام منع الغش تم تحميله بنجاح');