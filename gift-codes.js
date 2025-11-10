/**
 * 🎁 نظام أكواد الهدايا - GiftCodesSystem
 * النظام رقم 17 في متجر الألعاب المتكامل
 * @version 1.0.0
 */

const GiftCodesSystem = {
    config: {
        systemName: "GiftCodesSystem",
        version: "1.0.0",
        codeFormats: {
            PROMO: "PROMO-XXXX-XXXX-XXXX",
            GIFT: "GIFT-XXXX-XXXX",
            SPECIAL: "SPECIAL-XXX-XXX",
            EVENT: "EVENT-XXXX-XXXX-XXXX"
        },
        maxUsagePerUser: 5,
        defaultExpiry: 30 * 24 * 60 * 60 * 1000, // 30 يوم
        maxCodesPerBatch: 100,
        codeLength: 12
    },
    
    isInitialized: false,
    giftCodes: new Map(),
    codeUsage: new Map(),
    userUsage: new Map(),
    
    // 🔄 التهيئة الرئيسية للنظام
    init: function() {
        try {
            // 1. التحقق من التهيئة المسبقة
            if (this.isInitialized) {
                console.log("ℹ️ نظام أكواد الهدايا مفعل مسبقاً");
                return true;
            }
            
            console.log("🔄 تهيئة نظام أكواد الهدايا...");
            
            // 2. التكامل مع الأنظمة الأخرى
            this._integrateWithOtherSystems();
            
            // 3. تحميل البيانات الأولية
            this._loadInitialData();
            
            // 4. إعداد Event Listeners
            this._setupEventListeners();
            
            // 5. تحديث حالة النظام
            this.isInitialized = true;
            
            console.log("✅ نظام أكواد الهدايا مفعل بنجاح");
            this._sendSystemNotification("تم تفعيل نظام أكواد الهدايا بنجاح", "success");
            return true;
            
        } catch (error) {
            console.error("❌ فشل في تهيئة نظام أكواد الهدايا:", error);
            this._handleError(error);
            return false;
        }
    },
    
    // 🔗 التكامل مع الأنظمة الأخرى
    _integrateWithOtherSystems: function() {
        // التكامل مع نظام المصادقة
        if (window.AuthSystem) {
            window.AuthSystem.onLogin((userData) => {
                this._loadUserUsageData(userData.id);
            });
            
            window.AuthSystem.onLogout(() => {
                this.userUsage.clear();
            });
        }
        
        // التكامل مع نظام المكافآت
        if (window.RewardsSystem) {
            this.rewardsSystem = window.RewardsSystem;
        }
        
        // التكامل مع نظام الإشعارات
        if (window.NotificationSystem) {
            this.notificationSystem = window.NotificationSystem;
        }
        
        // التكامل مع نظام الأمان
        if (window.SecuritySystem) {
            this.securitySystem = window.SecuritySystem;
        }
        
        // التكامل مع نظام الإدارة
        if (window.AdminRoles) {
            this.adminSystem = window.AdminRoles;
        }
    },
    
    // 💾 تحميل البيانات الأولية
    _loadInitialData: function() {
        try {
            const savedCodes = localStorage.getItem('giftCodesSystem_data');
            const savedUsage = localStorage.getItem('giftCodesSystem_usage');
            
            if (savedCodes) {
                const parsedCodes = JSON.parse(savedCodes);
                this.giftCodes = new Map(parsedCodes);
            }
            
            if (savedUsage) {
                const parsedUsage = JSON.parse(savedUsage);
                this.codeUsage = new Map(parsedUsage);
            }
            
            console.log(`📊 تم تحميل ${this.giftCodes.size} كود هدايا و ${this.codeUsage.size} سجل استخدام`);
        } catch (error) {
            console.error("❌ خطأ في تحميل البيانات المحفوظة:", error);
        }
    },
    
    // 🎯 إعداد مستمعي الأحداث
    _setupEventListeners: function() {
        // استماع لأحداث إنشاء الأكواد من الإدارة
        document.addEventListener('giftCodeCreate', (event) => {
            this.createGiftCode(event.detail);
        });
        
        // استماع لأحداث استبدال الأكواد
        document.addEventListener('giftCodeRedeem', (event) => {
            this.redeemCode(event.detail.userId, event.detail.code);
        });
    },
    
    // 🆕 إنشاء كود هدايا جديد
    createGiftCode: function(codeData) {
        try {
            // التحقق من الصلاحيات
            if (!this._checkAdminPermissions()) {
                throw new Error("غير مصرح لك بإنشاء أكواد هدايا");
            }
            
            const {
                type = "GIFT",
                reward,
                maxUses = 1,
                expiryDate = Date.now() + this.config.defaultExpiry,
                createdBy,
                description = ""
            } = codeData;
            
            // إنشاء الكود
            const code = this._generateCode(type);
            
            // بيانات الكود
            const giftCode = {
                code: code,
                type: type,
                reward: reward,
                maxUses: maxUses,
                currentUses: 0,
                expiryDate: expiryDate,
                createdBy: createdBy,
                createdAt: Date.now(),
                description: description,
                isActive: true
            };
            
            // حفظ الكود
            this.giftCodes.set(code, giftCode);
            this._saveData();
            
            // تسجيل النشاط الأمني
            if (this.securitySystem) {
                this.securitySystem.logActivity(
                    'gift_code_created',
                    { code: code, type: type, createdBy: createdBy },
                    'INFO'
                );
            }
            
            console.log(`🎁 تم إنشاء كود هدايا جديد: ${code}`);
            this._sendSystemNotification(`تم إنشاء كود هدايا جديد: ${code}`, "success");
            
            return {
                success: true,
                code: code,
                data: giftCode
            };
            
        } catch (error) {
            console.error("❌ خطأ في إنشاء كود الهدايا:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🔄 إنشاء مجموعة أكواد
    createBatchCodes: function(batchData) {
        try {
            if (!this._checkAdminPermissions()) {
                throw new Error("غير مصرح لك بإنشاء أكواد هدايا");
            }
            
            const { count, ...codeData } = batchData;
            
            if (count > this.config.maxCodesPerBatch) {
                throw new Error(`لا يمكن إنشاء أكثر من ${this.config.maxCodesPerBatch} كود في الدفعة الواحدة`);
            }
            
            const results = [];
            for (let i = 0; i < count; i++) {
                const result = this.createGiftCode(codeData);
                if (result.success) {
                    results.push(result);
                }
            }
            
            return {
                success: true,
                created: results.length,
                failed: count - results.length,
                codes: results
            };
            
        } catch (error) {
            console.error("❌ خطأ في إنشاء مجموعة الأكواد:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🎯 استبدال كود الهدايا
    redeemCode: function(userId, code) {
        try {
            // التحقق من بيانات المستخدم
            if (!userId || !code) {
                throw new Error("بيانات غير كافية لاستبدال الكود");
            }
            
            // تنظيف الكود من المسافات
            const cleanCode = code.trim().toUpperCase();
            
            // التحقق من وجود الكود
            const giftCode = this.giftCodes.get(cleanCode);
            if (!giftCode) {
                throw new Error("كود الهدايا غير صحيح");
            }
            
            // التحقق من نشاط الكود
            if (!giftCode.isActive) {
                throw new Error("كود الهدايا غير فعال");
            }
            
            // التحقق من تاريخ الصلاحية
            if (Date.now() > giftCode.expiryDate) {
                throw new Error("كود الهدايا منتهي الصلاحية");
            }
            
            // التحقق من عدد مرات الاستخدام
            if (giftCode.currentUses >= giftCode.maxUses) {
                throw new Error("تم استخدام كود الهدايا لأقصى عدد مرات");
            }
            
            // التحقق من استخدام المستخدم للكود مسبقاً
            if (this._hasUserUsedCode(userId, cleanCode)) {
                throw new Error("لقد قمت باستخدام هذا الكود مسبقاً");
            }
            
            // التحقق من الحد الأقصى لاستخدام المستخدم للأكواد
            if (this._hasUserReachedUsageLimit(userId)) {
                throw new Error("وصلت للحد الأقصى لاستخدام أكواد الهدايا");
            }
            
            // تطبيق المكافأة
            const rewardResult = this._applyReward(userId, giftCode.reward);
            if (!rewardResult.success) {
                throw new Error(`فشل في تطبيق المكافأة: ${rewardResult.error}`);
            }
            
            // تحديث استخدام الكود
            giftCode.currentUses++;
            if (giftCode.currentUses >= giftCode.maxUses) {
                giftCode.isActive = false;
            }
            
            // تسجيل استخدام المستخدم
            this._recordCodeUsage(userId, cleanCode);
            
            // حفظ البيانات
            this._saveData();
            
            // تسجيل النشاط الأمني
            if (this.securitySystem) {
                this.securitySystem.logActivity(
                    'gift_code_redeemed',
                    { 
                        userId: userId, 
                        code: cleanCode, 
                        reward: giftCode.reward 
                    },
                    'INFO'
                );
            }
            
            // التحقق من الغش
            if (window.AntiFraudSystem) {
                window.AntiFraudSystem.monitorActivity({
                    type: 'gift_code_redemption',
                    userId: userId,
                    code: cleanCode,
                    timestamp: Date.now()
                });
            }
            
            console.log(`✅ تم استبدال الكود ${cleanCode} بنجاح للمستخدم ${userId}`);
            
            // إرسال إشعار للمستخدم
            this._sendUserNotification(
                userId,
                "🎉 تم استبدال كود الهدايا بنجاح!",
                `لقد حصلت على ${this._getRewardDescription(giftCode.reward)}`,
                "success"
            );
            
            return {
                success: true,
                reward: giftCode.reward,
                message: "تم استبدال الكود بنجاح"
            };
            
        } catch (error) {
            console.error("❌ خطأ في استبدال كود الهدايا:", error);
            
            // تسجيل محاولة فاشلة
            if (this.securitySystem) {
                this.securitySystem.logActivity(
                    'gift_code_redeem_failed',
                    { userId: userId, code: code, error: error.message },
                    'WARNING'
                );
            }
            
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 📊 الحصول على معلومات الكود
    getCodeInfo: function(code) {
        try {
            const cleanCode = code.trim().toUpperCase();
            const giftCode = this.giftCodes.get(cleanCode);
            
            if (!giftCode) {
                throw new Error("كود الهدايا غير موجود");
            }
            
            return {
                success: true,
                code: giftCode,
                isValid: this._isCodeValid(giftCode),
                remainingUses: giftCode.maxUses - giftCode.currentUses
            };
            
        } catch (error) {
            console.error("❌ خطأ في الحصول على معلومات الكود:", error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🗑️ إلغاء كود الهدايا
    deactivateCode: function(code, reason = "") {
        try {
            if (!this._checkAdminPermissions()) {
                throw new Error("غير مصرح لك بإلغاء أكواد الهدايا");
            }
            
            const cleanCode = code.trim().toUpperCase();
            const giftCode = this.giftCodes.get(cleanCode);
            
            if (!giftCode) {
                throw new Error("كود الهدايا غير موجود");
            }
            
            giftCode.isActive = false;
            giftCode.deactivatedAt = Date.now();
            giftCode.deactivationReason = reason;
            
            this._saveData();
            
            // تسجيل النشاط الأمني
            if (this.securitySystem) {
                this.securitySystem.logActivity(
                    'gift_code_deactivated',
                    { code: cleanCode, reason: reason },
                    'WARNING'
                );
            }
            
            console.log(`🗑️ تم إلغاء كود الهدايا: ${cleanCode}`);
            this._sendSystemNotification(`تم إلغاء كود الهدايا: ${cleanCode}`, "warning");
            
            return {
                success: true,
                message: "تم إلغاء الكود بنجاح"
            };
            
        } catch (error) {
            console.error("❌ خطأ في إلغاء كود الهدايا:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 📈 إحصائيات النظام
    getStatistics: function() {
        const totalCodes = this.giftCodes.size;
        const activeCodes = Array.from(this.giftCodes.values()).filter(code => code.isActive).length;
        const expiredCodes = Array.from(this.giftCodes.values()).filter(code => 
            Date.now() > code.expiryDate
        ).length;
        const totalRedemptions = Array.from(this.giftCodes.values())
            .reduce((sum, code) => sum + code.currentUses, 0);
        
        return {
            totalCodes,
            activeCodes,
            expiredCodes,
            totalRedemptions,
            usageRate: totalCodes > 0 ? (totalRedemptions / totalCodes) : 0
        };
    },
    
    // 🔧 الوظائف المساعدة
    
    // إنشاء كود عشوائي
    _generateCode: function(type) {
        const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        
        for (let i = 0; i < this.config.codeLength; i++) {
            code += characters.charAt(Math.floor(Math.random() * characters.length));
        }
        
        // إضافة البادئة حسب النوع
        switch(type) {
            case 'PROMO':
                code = 'PROMO-' + code;
                break;
            case 'SPECIAL':
                code = 'SPECIAL-' + code;
                break;
            case 'EVENT':
                code = 'EVENT-' + code;
                break;
            default:
                code = 'GIFT-' + code;
        }
        
        // التأكد من عدم تكرار الكود
        if (this.giftCodes.has(code)) {
            return this._generateCode(type);
        }
        
        return code;
    },
    
    // التحقق من صلاحية الكود
    _isCodeValid: function(giftCode) {
        return giftCode.isActive && 
               Date.now() <= giftCode.expiryDate && 
               giftCode.currentUses < giftCode.maxUses;
    },
    
    // التحقق من استخدام المستخدم للكود
    _hasUserUsedCode: function(userId, code) {
        const userCodes = this.userUsage.get(userId) || new Set();
        return userCodes.has(code);
    },
    
    // التحقق من وصول المستخدم للحد الأقصى
    _hasUserReachedUsageLimit: function(userId) {
        const userCodes = this.userUsage.get(userId);
        return userCodes && userCodes.size >= this.config.maxUsagePerUser;
    },
    
    // تسجيل استخدام الكود
    _recordCodeUsage: function(userId, code) {
        if (!this.userUsage.has(userId)) {
            this.userUsage.set(userId, new Set());
        }
        this.userUsage.get(userId).add(code);
        
        // تحديث سجل الاستخدام العام
        const usageKey = `${userId}_${code}`;
        this.codeUsage.set(usageKey, {
            userId: userId,
            code: code,
            redeemedAt: Date.now()
        });
    },
    
    // تطبيق المكافأة
    _applyReward: function(userId, reward) {
        if (!this.rewardsSystem) {
            // نظام بدائي إذا لم يكن نظام المكافآت متاحاً
            console.log(`🎁 تطبيق مكافأة للمستخدم ${userId}:`, reward);
            return { success: true };
        }
        
        return this.rewardsSystem.giveReward(userId, reward);
    },
    
    // وصف المكافأة
    _getRewardDescription: function(reward) {
        if (typeof reward === 'string') {
            return reward;
        }
        
        if (reward.type === 'coins') {
            return `${reward.amount} عملة`;
        } else if (reward.type === 'package') {
            return `باقة ${reward.packageName}`;
        }
        
        return "مكافأة خاصة";
    },
    
    // التحقق من صلاحيات المشرف
    _checkAdminPermissions: function() {
        if (!this.adminSystem) return true; // للاختبار فقط
        
        return this.adminSystem.hasPermission('manage_gift_codes');
    },
    
    // إرسال إشعار للنظام
    _sendSystemNotification: function(message, type = 'info') {
        if (this.notificationSystem) {
            this.notificationSystem.create({
                title: "نظام أكواد الهدايا",
                message: message,
                type: type
            });
        }
    },
    
    // إرسال إشعار للمستخدم
    _sendUserNotification: function(userId, title, message, type) {
        if (this.notificationSystem) {
            this.notificationSystem.create({
                title: title,
                message: message,
                type: type,
                userId: userId
            });
        }
    },
    
    // تحميل بيانات استخدام المستخدم
    _loadUserUsageData: function(userId) {
        try {
            const userData = localStorage.getItem(`giftCodesSystem_user_${userId}`);
            if (userData) {
                const parsedData = JSON.parse(userData);
                this.userUsage.set(userId, new Set(parsedData.usedCodes || []));
            }
        } catch (error) {
            console.error("❌ خطأ في تحميل بيانات استخدام المستخدم:", error);
        }
    },
    
    // حفظ البيانات
    _saveData: function() {
        try {
            // حفظ الأكواد
            const codesArray = Array.from(this.giftCodes.entries());
            localStorage.setItem('giftCodesSystem_data', JSON.stringify(codesArray));
            
            // حفظ سجل الاستخدام
            const usageArray = Array.from(this.codeUsage.entries());
            localStorage.setItem('giftCodesSystem_usage', JSON.stringify(usageArray));
            
            // حفظ بيانات استخدام المستخدم الحالي
            const currentUser = window.AuthSystem?.getCurrentUser();
            if (currentUser) {
                const userCodes = this.userUsage.get(currentUser.id);
                if (userCodes) {
                    const userData = {
                        usedCodes: Array.from(userCodes),
                        lastUpdated: Date.now()
                    };
                    localStorage.setItem(`giftCodesSystem_user_${currentUser.id}`, JSON.stringify(userData));
                }
            }
        } catch (error) {
            console.error("❌ خطأ في حفظ البيانات:", error);
        }
    },
    
    // 🛡️ معالجة الأخطاء
    _handleError: function(error) {
        console.error(`❌ خطأ في ${this.config.systemName}:`, error);
        
        if (this.notificationSystem) {
            this.notificationSystem.create({
                title: `خطأ في ${this.config.systemName}`,
                message: error.message,
                type: 'error'
            });
        }
        
        if (this.securitySystem) {
            this.securitySystem.logActivity(
                'system_error',
                { 
                    system: this.config.systemName, 
                    error: error.message,
                    stack: error.stack 
                },
                'ERROR'
            );
        }
    },
    
    // 🧹 تنظيف البيانات المنتهية
    cleanupExpiredCodes: function() {
        let cleanedCount = 0;
        
        for (const [code, codeData] of this.giftCodes.entries()) {
            if (Date.now() > codeData.expiryDate && codeData.isActive) {
                codeData.isActive = false;
                cleanedCount++;
            }
        }
        
        if (cleanedCount > 0) {
            this._saveData();
            console.log(`🧹 تم تنظيف ${cleanedCount} كود منتهي الصلاحية`);
        }
        
        return cleanedCount;
    },
    
    // 🔄 إعادة التعيين (للتطوير)
    reset: function() {
        if (!this._checkAdminPermissions()) {
            return { success: false, error: "غير مصرح" };
        }
        
        this.giftCodes.clear();
        this.codeUsage.clear();
        this.userUsage.clear();
        
        localStorage.removeItem('giftCodesSystem_data');
        localStorage.removeItem('giftCodesSystem_usage');
        
        console.log("🔄 تم إعادة تعيين نظام أكواد الهدايا");
        return { success: true, message: "تم إعادة التعيين بنجاح" };
    }
};

// 🚀 تصدير النظام إلى النطاق العام
window.GiftCodesSystem = GiftCodesSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.AuthSystem && window.AuthSystem.isInitialized) {
            GiftCodesSystem.init();
        } else {
            // الانتظار حتى يتم تهيئة نظام المصادقة
            const checkAuth = setInterval(() => {
                if (window.AuthSystem && window.AuthSystem.isInitialized) {
                    clearInterval(checkAuth);
                    GiftCodesSystem.init();
                }
            }, 100);
        }
    }, 1000);
});

console.log("🎁 نظام أكواد الهدايا محمل وجاهز للتهيئة");