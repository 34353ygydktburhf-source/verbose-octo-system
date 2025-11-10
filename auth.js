/**
 * 🔐 نظام المصادقة والجلسات
 * إدارة تسجيل الدخول، التسجيل، والجلسات الآمنة
 */

const AuthSystem = {
    // أنواع المستخدمين
    userTypes: ['user', 'admin', 'superadmin'],
    
    // المستخدم الحالي
    currentUser: null,
    
    // حالة النظام
    isInitialized: false,
    
    // إعدادات الجلسة
    sessionSettings: {
        timeout: 24 * 60 * 60 * 1000, // 24 ساعة
        refreshInterval: 30 * 60 * 1000, // 30 دقيقة
        maxLoginAttempts: 5,
        lockoutTime: 15 * 60 * 1000 // 15 دقيقة
    },
    
    // إحصائيات الأمان
    securityStats: {
        loginAttempts: 0,
        failedAttempts: 0,
        lastLogin: null,
        currentSessionStart: null
    },
    
    /**
     * تهيئة نظام المصادقة
     */
    init: function() {
        console.log('🔐 تهيئة نظام المصادقة...');
        
        this.loadSession();
        this.setupSessionMonitoring();
        this.setupEventListeners();
        
        this.isInitialized = true;
        console.log('✅ نظام المصادقة جاهز!');
    },
    
    /**
     * تحميل الجلسة المحفوظة
     */
    loadSession: function() {
        try {
            const savedSession = localStorage.getItem('authSession');
            const sessionExpiry = localStorage.getItem('sessionExpiry');
            
            if (savedSession && sessionExpiry) {
                const expiryTime = parseInt(sessionExpiry);
                const currentTime = new Date().getTime();
                
                if (currentTime < expiryTime) {
                    this.currentUser = JSON.parse(savedSession);
                    this.securityStats.currentSessionStart = currentTime;
                    this.securityStats.lastLogin = currentTime;
                    
                    console.log('🔄 جلسة مستخدم محملة:', this.currentUser.username);
                    this.emitAuthEvent('sessionRestored', this.currentUser);
                } else {
                    // الجلسة منتهية الصلاحية
                    this.clearSession();
                    console.log('⏰ جلسة منتهية الصلاحية');
                }
            }
        } catch (error) {
            console.error('❌ خطأ في تحميل الجلسة:', error);
            this.clearSession();
        }
    },
    
    /**
     * تسجيل الدخول
     */
    login: function(username, password, userType = 'user') {
        // التحقق من حالة النظام
        if (this.isLockedOut()) {
            this.emitAuthEvent('loginFailed', { reason: 'account_locked' });
            return { success: false, message: 'الحساب مؤقتاً مقفل. حاول مرة أخرى لاحقاً.' };
        }
        
        // زيادة عدد محاولات الدخول
        this.securityStats.loginAttempts++;
        
        // التحقق من صحة المدخلات
        if (!this.validateCredentials(username, password)) {
            this.securityStats.failedAttempts++;
            this.emitAuthEvent('loginFailed', { reason: 'invalid_input' });
            return { success: false, message: 'بيانات الدخول غير صحيحة.' };
        }
        
        // محاكاة التحقق من السيرفر (في الإصدار الحقيقي سيكون اتصال بالسيرفر)
        const loginResult = this.mockServerLogin(username, password, userType);
        
        if (loginResult.success) {
            // تسجيل الدخول الناجح
            this.handleSuccessfulLogin(loginResult.user);
            return { success: true, user: loginResult.user, message: 'تم تسجيل الدخول بنجاح!' };
        } else {
            // فشل تسجيل الدخول
            this.securityStats.failedAttempts++;
            this.emitAuthEvent('loginFailed', { reason: loginResult.reason });
            return { success: false, message: loginResult.message };
        }
    },
    
    /**
     * تسجيل الدخول كمسؤول (باستخدام كود المشرف)
     */
    adminLogin: function(username, password, adminCode) {
        // التحقق من كود المشرف أولاً
        const codeVerification = this.verifyAdminCode(adminCode);
        
        if (!codeVerification.valid) {
            return { 
                success: false, 
                message: codeVerification.message 
            };
        }
        
        // تسجيل الدخول كمسؤول
        return this.login(username, password, 'admin');
    },
    
    /**
     * التحقق من كود المشرف
     */
    verifyAdminCode: function(code) {
        // في الإصدار الحقيقي، سيكون اتصال بالسيرفر للتحقق
        const mockCodes = {
            'ADMIN2024': { valid: true, level: 'admin' },
            'SUPER2024': { valid: true, level: 'superadmin' },
            'MASTER2024': { valid: true, level: 'superadmin' }
        };
        
        const codeInfo = mockCodes[code];
        
        if (codeInfo) {
            return {
                valid: true,
                level: codeInfo.level,
                message: 'كود المشرف صحيح'
            };
        } else {
            return {
                valid: false,
                message: 'كود المشرف غير صحيح أو منتهي الصلاحية'
            };
        }
    },
    
    /**
     * تسجيل الخروج
     */
    logout: function() {
        const previousUser = this.currentUser;
        
        this.clearSession();
        this.emitAuthEvent('userLoggedOut', { user: previousUser });
        
        console.log('👋 تم تسجيل الخروج بنجاح');
        return { success: true, message: 'تم تسجيل الخروج بنجاح' };
    },
    
    /**
     * التعامل مع تسجيل الدخول الناجح
     */
    handleSuccessfulLogin: function(userData) {
        this.currentUser = userData;
        this.securityStats.failedAttempts = 0;
        this.securityStats.lastLogin = new Date().getTime();
        this.securityStats.currentSessionStart = new Date().getTime();
        
        // حفظ الجلسة
        this.saveSession();
        
        // إرسال إشعارات
        this.emitAuthEvent('userLoggedIn', { user: userData });
        
        // إشعار اللورد
        if (window.LordCharacter) {
            LordCharacter.showWelcomeMessage(userData.username);
        }
        
        console.log('✅ تم تسجيل الدخول بنجاح:', userData.username);
    },
    
    /**
     * حفظ الجلسة
     */
    saveSession: function() {
        try {
            const expiryTime = new Date().getTime() + this.sessionSettings.timeout;
            
            localStorage.setItem('authSession', JSON.stringify(this.currentUser));
            localStorage.setItem('sessionExpiry', expiryTime.toString());
            localStorage.setItem('lastActivity', new Date().getTime().toString());
        } catch (error) {
            console.error('❌ خطأ في حفظ الجلسة:', error);
        }
    },
    
    /**
     * مسح الجلسة
     */
    clearSession: function() {
        this.currentUser = null;
        this.securityStats.currentSessionStart = null;
        
        localStorage.removeItem('authSession');
        localStorage.removeItem('sessionExpiry');
        localStorage.removeItem('lastActivity');
    },
    
    /**
     * التحقق من حالة القفل
     */
    isLockedOut: function() {
        if (this.securityStats.failedAttempts >= this.sessionSettings.maxLoginAttempts) {
            const lastAttempt = localStorage.getItem('lastFailedAttempt');
            if (lastAttempt) {
                const lockoutTime = parseInt(lastAttempt) + this.sessionSettings.lockoutTime;
                return new Date().getTime() < lockoutTime;
            }
        }
        return false;
    },
    
    /**
     * التحقق من صحة بيانات الدخول
     */
    validateCredentials: function(username, password) {
        if (!username || !password) return false;
        if (username.length < 3 || password.length < 6) return false;
        if (!SecuritySystem.validateInput(username, 'username')) return false;
        if (!SecuritySystem.validateInput(password, 'password')) return false;
        
        return true;
    },
    
    /**
     * محاكاة تسجيل الدخول في السيرفر
     */
    mockServerLogin: function(username, password, userType) {
        // مستخدمين تجريبيين (في الإصدار الحقيقي سيكون اتصال بالسيرفر)
        const mockUsers = {
            'user': { username: 'user', password: '123456', role: 'user', points: 100 },
            'admin': { username: 'admin', password: 'admin123', role: 'admin', permissions: ['manage_content'] },
            'superadmin': { username: 'superadmin', password: 'super123', role: 'superadmin', permissions: ['all'] }
        };
        
        const user = mockUsers[username];
        
        if (user && user.password === password) {
            if (userType === 'admin' && user.role !== 'admin' && user.role !== 'superadmin') {
                return {
                    success: false,
                    reason: 'not_admin',
                    message: 'هذا الحساب ليس حساب مشرف'
                };
            }
            
            return {
                success: true,
                user: {
                    id: Math.random().toString(36).substr(2, 9),
                    username: user.username,
                    role: user.role,
                    permissions: user.permissions || [],
                    points: user.points || 0,
                    joinDate: new Date().toISOString()
                }
            };
        }
        
        return {
            success: false,
            reason: 'invalid_credentials',
            message: 'اسم المستخدم أو كلمة المرور غير صحيحة'
        };
    },
    
    /**
     * إعداد مراقبة الجلسة
     */
    setupSessionMonitoring: function() {
        // تحديث وقت النشاط
        document.addEventListener('click', this.updateActivityTime.bind(this));
        document.addEventListener('keypress', this.updateActivityTime.bind(this));
        
        // التحقق من انتهاء الجلسة
        setInterval(() => {
            this.checkSessionTimeout();
        }, 60000); // كل دقيقة
    },
    
    /**
     * تحديث وقت النشاط
     */
    updateActivityTime: function() {
        if (this.currentUser) {
            localStorage.setItem('lastActivity', new Date().getTime().toString());
        }
    },
    
    /**
     * التحقق من انتهاء الجلسة
     */
    checkSessionTimeout: function() {
        if (!this.currentUser) return;
        
        const lastActivity = localStorage.getItem('lastActivity');
        const sessionExpiry = localStorage.getItem('sessionExpiry');
        
        if (lastActivity && sessionExpiry) {
            const currentTime = new Date().getTime();
            const inactivityTime = currentTime - parseInt(lastActivity);
            const expiryTime = parseInt(sessionExpiry);
            
            // تسجيل الخروج التلقائي بعد 30 دقيقة من عدم النشاط
            if (inactivityTime > 30 * 60 * 1000) {
                console.log('⏰ جلسة منتهية بسبب عدم النشاط');
                this.logout();
                this.emitAuthEvent('sessionTimeout', { reason: 'inactivity' });
            }
            
            // تسجيل الخروج عند انتهاء الصلاحية
            if (currentTime > expiryTime) {
                console.log('⏰ جلسة منتهية الصلاحية');
                this.logout();
                this.emitAuthEvent('sessionTimeout', { reason: 'expiry' });
            }
        }
    },
    
    /**
     * إعداد مستمعي الأحداث
     */
    setupEventListeners: function() {
        // مستمع لتحديث بيانات المستخدم
        document.addEventListener('userDataUpdated', (event) => {
            if (this.currentUser && this.currentUser.id === event.detail.userId) {
                Object.assign(this.currentUser, event.detail.updates);
                this.saveSession();
            }
        });
    },
    
    /**
     * إرسال أحداث المصادقة
     */
    emitAuthEvent: function(eventName, data) {
        document.dispatchEvent(new CustomEvent(eventName, { detail: data }));
    },
    
    /**
     * الحصول على حالة المصادقة الحالية
     */
    getAuthStatus: function() {
        return {
            isLoggedIn: !!this.currentUser,
            currentUser: this.currentUser,
            securityStats: this.securityStats,
            isLockedOut: this.isLockedOut(),
            timeUntilUnlock: this.getTimeUntilUnlock()
        };
    },
    
    /**
     * الحصول على الوقت المتبقي حتى فتح القفل
     */
    getTimeUntilUnlock: function() {
        if (!this.isLockedOut()) return 0;
        
        const lastAttempt = localStorage.getItem('lastFailedAttempt');
        const unlockTime = parseInt(lastAttempt) + this.sessionSettings.lockoutTime;
        return Math.max(0, unlockTime - new Date().getTime());
    }
};