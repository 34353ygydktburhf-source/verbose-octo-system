/**
 * 🔍 نظام التحقق - Verification System
 * نظام تحقق من الأكواد وقيود الاستخدام ومنع الازدواجية
 * @version 1.0.0
 */

const VerificationSystem = {
    config: {
        systemName: "VerificationSystem",
        version: "1.0.0",
        codeLength: 6,
        maxAttempts: 3,
        codeExpiry: 10 * 60 * 1000, // 10 دقائق
        resendCooldown: 60 * 1000, // 60 ثانية
        allowedCharacters: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    },

    isInitialized: false,
    activeCodes: new Map(),
    usedCodes: new Map(),
    attemptCounts: new Map(),
    codeHistory: new Map(),

    /**
     * تهيئة نظام التحقق
     */
    init: function() {
        if (this.isInitialized) {
            console.warn('🔍 نظام التحقق مفعل بالفعل');
            return true;
        }

        try {
            console.log('🚀 تهيئة نظام التحقق...');

            // التكامل مع نظام الأمان
            if (window.SecuritySystem) {
                this._integrateWithSecurity();
            }

            // التكامل مع نظام الإشعارات
            if (window.NotificationSystem) {
                this._integrateWithNotifications();
            }

            // التكامل مع نظام منع الغش
            if (window.AntiFraudSystem) {
                this._integrateWithAntiFraud();
            }

            // تنظيف الرموز المنتهية دورياً
            this._startCleanupInterval();

            this.isInitialized = true;
            console.log('✅ نظام التحقق مفعل بنجاح');
            
            return true;

        } catch (error) {
            console.error('❌ فشل في تهيئة نظام التحقق:', error);
            this._handleError(error);
            return false;
        }
    },

    /**
     * التكامل مع نظام الأمان
     */
    _integrateWithSecurity: function() {
        const security = window.SecuritySystem;
        
        // الإبلاغ عن محاولات التحقق المشبوهة
        security.reportVerificationAttempt = (data) => {
            this._logSuspiciousAttempt(data);
        };

        console.log('✅ تم التكامل مع نظام الأمان');
    },

    /**
     * التكامل مع نظام الإشعارات
     */
    _integrateWithNotifications: function() {
        const notifications = window.NotificationSystem;
        
        this.sendVerificationNotification = (userId, message, type = 'info') => {
            notifications.create({
                title: '🔍 تحقق',
                message: message,
                type: type,
                userId: userId
            });
        };

        console.log('✅ تم التكامل مع نظام الإشعارات');
    },

    /**
     * التكامل مع نظام منع الغش
     */
    _integrateWithAntiFraud: function() {
        const antiFraud = window.AntiFraudSystem;
        
        this._reportFraudulentVerification = (userId, reason) => {
            antiFraud.increaseFraudScore(userId, 15, reason);
        };

        console.log('✅ تم التكامل مع نظام منع الغش');
    },

    /**
     * بدء التنظيف الدوري
     */
    _startCleanupInterval: function() {
        setInterval(() => {
            this._cleanupExpiredCodes();
        }, 60000); // كل دقيقة
    },

    /**
     * تنظيف الرموز المنتهية
     */
    _cleanupExpiredCodes: function() {
        const now = Date.now();
        let cleanedCount = 0;

        this.activeCodes.forEach((codeData, identifier) => {
            if (now > codeData.expiresAt) {
                this.activeCodes.delete(identifier);
                cleanedCount++;
            }
        });

        if (cleanedCount > 0) {
            console.log(`🧹 تم تنظيف ${cleanedCount} رمز منتهي`);
        }
    },

    /**
     * إنشاء رمز تحقق
     */
    generateVerificationCode: function(identifier, purpose = 'general') {
        if (!this.isInitialized) {
            throw new Error('نظام التحقق غير مهيء');
        }

        // التحقق من عدم وجود رمز نشط
        const existingCode = this.activeCodes.get(identifier);
        if (existingCode && Date.now() < existingCode.expiresAt) {
            throw new Error('يوجد رمز تحقق نشط بالفعل');
        }

        // إنشاء رمز فريد
        const code = this._generateUniqueCode();
        const codeData = {
            code: code,
            identifier: identifier,
            purpose: purpose,
            createdAt: Date.now(),
            expiresAt: Date.now() + this.config.codeExpiry,
            attempts: 0,
            verified: false
        };

        // حفظ الرمز
        this.activeCodes.set(identifier, codeData);
        
        // إعادة تعيين عداد المحاولات
        this.attemptCounts.set(identifier, 0);

        console.log(`🔍 تم إنشاء رمز تحقق: ${code} للغرض: ${purpose}`);

        return {
            code: code,
            expiresIn: this.config.codeExpiry,
            purpose: purpose
        };
    },

    /**
     * توليد رمز فريد
     */
    _generateUniqueCode: function() {
        let code;
        let attempts = 0;
        
        do {
            code = '';
            for (let i = 0; i < this.config.codeLength; i++) {
                const randomIndex = Math.floor(Math.random() * this.config.allowedCharacters.length);
                code += this.config.allowedCharacters[randomIndex];
            }
            attempts++;
        } while (this._isCodeUsedRecently(code) && attempts < 10);

        return code;
    },

    /**
     * التحقق إذا كان الرمز مستخدم مؤخراً
     */
    _isCodeUsedRecently: function(code) {
        const oneHourAgo = Date.now() - (60 * 60 * 1000);
        
        for (let [_, history] of this.codeHistory) {
            if (history.code === code && history.usedAt > oneHourAgo) {
                return true;
            }
        }
        
        return false;
    },

    /**
     * التحقق من صحة الرمز
     */
    verifyCode: function(identifier, code, purpose = 'general') {
        if (!this.isInitialized) {
            throw new Error('نظام التحقق غير مهيء');
        }

        // الحصول على عداد المحاولات
        const attempts = this.attemptCounts.get(identifier) || 0;
        
        // التحقق من تجاوز الحد الأقصى للمحاولات
        if (attempts >= this.config.maxAttempts) {
            this._handleMaxAttemptsReached(identifier);
            return {
                success: false,
                error: 'تم تجاوز الحد الأقصى لمحاولات التحقق',
                locked: true
            };
        }

        // الحصول على الرمز النشط
        const codeData = this.activeCodes.get(identifier);
        if (!codeData) {
            this._incrementAttempts(identifier);
            return {
                success: false,
                error: 'لا يوجد رمز تحقق نشط',
                attemptsLeft: this.config.maxAttempts - (attempts + 1)
            };
        }

        // التحقق من انتهاء الصلاحية
        if (Date.now() > codeData.expiresAt) {
            this.activeCodes.delete(identifier);
            this._incrementAttempts(identifier);
            return {
                success: false,
                error: 'انتهت صلاحية رمز التحقق',
                attemptsLeft: this.config.maxAttempts - (attempts + 1)
            };
        }

        // التحقق من تطابق الرمز
        if (codeData.code !== code.toUpperCase()) {
            this._incrementAttempts(identifier);
            return {
                success: false,
                error: 'رمز التحقق غير صحيح',
                attemptsLeft: this.config.maxAttempts - (attempts + 1)
            };
        }

        // التحقق من تطابق الغرض
        if (codeData.purpose !== purpose) {
            this._incrementAttempts(identifier);
            return {
                success: false,
                error: 'رمز التحقق غير صالح لهذا الغرض',
                attemptsLeft: this.config.maxAttempts - (attempts + 1)
            };
        }

        // التحقق الناجح
        return this._handleSuccessfulVerification(identifier, codeData);
    },

    /**
     * زيادة عداد المحاولات
     */
    _incrementAttempts: function(identifier) {
        const attempts = (this.attemptCounts.get(identifier) || 0) + 1;
        this.attemptCounts.set(identifier, attempts);

        // تسجيل المحاولة الفاشلة
        this._logFailedAttempt(identifier, attempts);
    },

    /**
     * معالجة التحقق الناجح
     */
    _handleSuccessfulVerification: function(identifier, codeData) {
        // تحديث حالة الرمز
        codeData.verified = true;
        codeData.verifiedAt = Date.now();

        // نقل الرمز إلى المستخدمة
        this.usedCodes.set(identifier, codeData);
        this.activeCodes.delete(identifier);

        // إعادة تعيين عداد المحاولات
        this.attemptCounts.delete(identifier);

        // تسجيل في السجل
        this._logSuccessfulVerification(identifier, codeData);

        console.log(`✅ تحقق ناجح للمعرف: ${identifier}`);

        return {
            success: true,
            message: 'تم التحقق بنجاح',
            purpose: codeData.purpose,
            verifiedAt: codeData.verifiedAt
        };
    },

    /**
     * معالجة تجاوز الحد الأقصى للمحاولات
     */
    _handleMaxAttemptsReached: function(identifier) {
        // حذف الرمز النشط
        this.activeCodes.delete(identifier);

        // الإبلاغ عن نشاط مشبوه
        this._reportFraudulentVerification(
            identifier, 
            `تجاوز الحد الأقصى لمحاولات التحقق (${this.config.maxAttempts} محاولات)`
        );

        // إرسال إشعار
        this.sendVerificationNotification(
            identifier,
            'تم اكتشاف نشاط غير عادي. تم تعليق التحقق مؤقتاً.',
            'warning'
        );

        console.warn(`🚨 تجاوز الحد الأقصى للمحاولات للمعرف: ${identifier}`);
    },

    /**
     * تسجيل محاولة فاشلة
     */
    _logFailedAttempt: function(identifier, attemptNumber) {
        const logEntry = {
            identifier: identifier,
            attemptNumber: attemptNumber,
            timestamp: Date.now(),
            type: 'failed_attempt'
        };

        this.codeHistory.set(Date.now() + '_' + identifier, logEntry);

        // الإبلاغ عن المحاولات المتعددة
        if (attemptNumber >= 2) {
            this._logSuspiciousAttempt({
                identifier: identifier,
                attemptNumber: attemptNumber,
                reason: 'محاولات متعددة فاشلة'
            });
        }
    },

    /**
     * تسجيل تحقق ناجح
     */
    _logSuccessfulVerification: function(identifier, codeData) {
        const logEntry = {
            identifier: identifier,
            code: codeData.code,
            purpose: codeData.purpose,
            timestamp: Date.now(),
            type: 'successful_verification'
        };

        this.codeHistory.set(Date.now() + '_' + identifier, logEntry);
    },

    /**
     * تسجيل محاولة مشبوهة
     */
    _logSuspiciousAttempt: function(data) {
        const logEntry = {
            ...data,
            timestamp: Date.now(),
            type: 'suspicious_attempt'
        };

        this.codeHistory.set(Date.now() + '_suspicious', logEntry);

        console.warn(`🚨 محاولة تحقق مشبوهة:`, data);
    },

    /**
     * إعادة إرسال رمز التحقق
     */
    resendCode: function(identifier) {
        if (!this.isInitialized) {
            throw new Error('نظام التحقق غير مهيء');
        }

        const existingCode = this.activeCodes.get(identifier);
        
        // التحقق من فترة التبريد
        if (existingCode) {
            const timeSinceCreation = Date.now() - existingCode.createdAt;
            if (timeSinceCreation < this.config.resendCooldown) {
                const remainingTime = Math.ceil((this.config.resendCooldown - timeSinceCreation) / 1000);
                throw new Error(`يمكنك إعادة الإرسال بعد ${remainingTime} ثانية`);
            }
        }

        // إنشاء رمز جديد
        const purpose = existingCode ? existingCode.purpose : 'general';
        this.activeCodes.delete(identifier); // حذف الرمز القديم

        return this.generateVerificationCode(identifier, purpose);
    },

    /**
     * التحقق من حالة الرمز
     */
    getCodeStatus: function(identifier) {
        const codeData = this.activeCodes.get(identifier);
        const attempts = this.attemptCounts.get(identifier) || 0;

        if (!codeData) {
            return {
                exists: false,
                attempts: attempts,
                maxAttempts: this.config.maxAttempts
            };
        }

        const expiresIn = codeData.expiresAt - Date.now();
        const isValid = expiresIn > 0 && attempts < this.config.maxAttempts;

        return {
            exists: true,
            code: codeData.code,
            purpose: codeData.purpose,
            createdAt: codeData.createdAt,
            expiresAt: codeData.expiresAt,
            expiresIn: expiresIn,
            attempts: attempts,
            maxAttempts: this.config.maxAttempts,
            isValid: isValid,
            verified: codeData.verified || false
        };
    },

    /**
     * إلغاء رمز التحقق
     */
    cancelVerification: function(identifier) {
        const existed = this.activeCodes.has(identifier);
        
        this.activeCodes.delete(identifier);
        this.attemptCounts.delete(identifier);

        if (existed) {
            console.log(`❌ تم إلغاء رمز التحقق للمعرف: ${identifier}`);
            return true;
        }

        return false;
    },

    /**
     * تنظيف جميع رموز المستخدم
     */
    clearUserVerifications: function(identifier) {
        const activeRemoved = this.activeCodes.delete(identifier);
        const attemptsRemoved = this.attemptCounts.delete(identifier);

        return activeRemoved || attemptsRemoved;
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        const now = Date.now();
        const activeCodes = Array.from(this.activeCodes.values());
        const validCodes = activeCodes.filter(code => now < code.expiresAt);
        const expiredCodes = activeCodes.filter(code => now >= code.expiresAt);

        return {
            totalActiveCodes: activeCodes.length,
            validCodes: validCodes.length,
            expiredCodes: expiredCodes.length,
            totalUsedCodes: this.usedCodes.size,
            totalAttempts: this.attemptCounts.size,
            systemUptime: this.isInitialized ? 'نشط' : 'غير نشط'
        };
    },

    /**
     * الحصول على سجل التحقق
     */
    getVerificationHistory: function(identifier, limit = 20) {
        const userHistory = Array.from(this.codeHistory.entries())
            .filter(([key, entry]) => entry.identifier === identifier)
            .sort((a, b) => b[1].timestamp - a[1].timestamp)
            .slice(0, limit)
            .map(([key, entry]) => entry);

        return userHistory;
    },

    /**
     * معالجة الأخطاء
     */
    _handleError: function(error) {
        console.error('❌ خطأ في نظام التحقق:', error);
        
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'خطأ في نظام التحقق',
                message: error.message,
                type: 'error'
            });
        }
    }
};

// تصدير النظام إلى النطاق العام
window.VerificationSystem = VerificationSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        VerificationSystem.init();
    }, 1000);
});

console.log('🔍 نظام التحقق تم تحميله بنجاح');