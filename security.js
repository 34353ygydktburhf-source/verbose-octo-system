/**
 * 🛡️ نظام الأمان والحماية
 * حماية النظام من الهجمات والتحقق من صحة البيانات
 */

const SecuritySystem = {
    // إعدادات الأمان
    config: {
        encryptionKey: "game-store-2024-secure",
        sessionTimeout: 30 * 60 * 1000, // 30 دقيقة
        maxLoginAttempts: 5,
        passwordMinLength: 6,
        apiRateLimit: 100, // طلب في الدقيقة
        enableXSSProtection: true,
        enableCSRFProtection: true
    },
    
    // حالة النظام
    isInitialized: false,
    securityLogs: [],
    
    // أنماط التحقق
    validationPatterns: {
        username: /^[a-zA-Z0-9_-]{3,20}$/,
        password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^01[0-2,5]{1}[0-9]{8}$/,
        gameCode: /^[A-Z0-9]{4,16}$/,
        giftCode: /^[A-Z0-9]{6,20}$/,
        adminCode: /^[A-Z0-9]{8,24}$/
    },
    
    /**
     * تهيئة نظام الأمان
     */
    init: function() {
        console.log('🛡️ تهيئة نظام الأمان...');
        
        this.loadSecurityLogs();
        this.setupSecurityMonitoring();
        this.generateCSRFToken();
        
        this.isInitialized = true;
        console.log('✅ نظام الأمان جاهز!');
    },
    
    /**
     * التحقق من صحة المدخلات
     */
    validateInput: function(input, type, options = {}) {
        if (input === null || input === undefined) {
            this.logSecurityEvent('validation', 'null_input', { type, input });
            return false;
        }
        
        // التحقق من النوع الأساسي
        if (typeof input !== 'string') {
            input = String(input);
        }
        
        // الحماية من XSS
        if (this.config.enableXSSProtection) {
            input = this.sanitizeInput(input);
        }
        
        // التحقق من الطول إذا محدد
        if (options.minLength && input.length < options.minLength) {
            this.logSecurityEvent('validation', 'min_length', { type, input, minLength: options.minLength });
            return false;
        }
        
        if (options.maxLength && input.length > options.maxLength) {
            this.logSecurityEvent('validation', 'max_length', { type, input, maxLength: options.maxLength });
            return false;
        }
        
        // التحقق باستخدام الأنماط
        const pattern = this.validationPatterns[type];
        if (pattern && !pattern.test(input)) {
            this.logSecurityEvent('validation', 'pattern_mismatch', { type, input, pattern: pattern.toString() });
            return false;
        }
        
        // تحقق إضافي حسب النوع
        switch (type) {
            case 'username':
                return this.validateUsername(input);
            case 'password':
                return this.validatePassword(input);
            case 'email':
                return this.validateEmail(input);
            case 'phone':
                return this.validatePhone(input);
            case 'gameCode':
                return this.validateGameCode(input);
            case 'giftCode':
                return this.validateGiftCode(input);
            default:
                return true;
        }
    },
    
    /**
     * التحقق من اسم المستخدم
     */
    validateUsername: function(username) {
        // منع أسماء مستخدمين محجوزة
        const reservedNames = ['admin', 'superadmin', 'system', 'lord', 'moderator', 'support'];
        if (reservedNames.includes(username.toLowerCase())) {
            this.logSecurityEvent('validation', 'reserved_username', { username });
            return false;
        }
        
        return true;
    },
    
    /**
     * التحقق من كلمة المرور
     */
    validatePassword: function(password) {
        if (password.length < this.config.passwordMinLength) {
            return false;
        }
        
        // التحقق من قوة كلمة المرور
        const strength = this.calculatePasswordStrength(password);
        if (strength < 2) { // ضعيف
            this.logSecurityEvent('validation', 'weak_password', { strength });
            return false;
        }
        
        return true;
    },
    
    /**
     * التحقق من البريد الإلكتروني
     */
    validateEmail: function(email) {
        // تحقق إضافي من صيغة البريد
        const parts = email.split('@');
        if (parts.length !== 2) return false;
        
        const domain = parts[1];
        const validDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com'];
        
        // في بيئة حقيقية، قد نتحقق من صحة الدومين
        return validDomains.some(valid => domain.includes(valid));
    },
    
    /**
     * التحقق من رقم الهاتف
     */
    validatePhone: function(phone) {
        // تحقق من صحة رقم الهاتف المصري
        return this.validationPatterns.phone.test(phone);
    },
    
    /**
     * التحقق من كود اللعبة
     */
    validateGameCode: function(code) {
        // تحقق إضافي من تنسيق كود اللعبة
        return code.length >= 4 && code.length <= 16 && /^[A-Z0-9]+$/.test(code);
    },
    
    /**
     * التحقق من كود الهدية
     */
    validateGiftCode: function(code) {
        // تحقق إضافي من تنسيق كود الهدية
        return code.length >= 6 && code.length <= 20 && /^[A-Z0-9]+$/.test(code);
    },
    
    /**
     * تنظيف المدخلات من هجمات XSS
     */
    sanitizeInput: function(input) {
        if (typeof input !== 'string') return input;
        
        // إزالة tags الخطيرة
        const sanitized = input
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
            .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
            .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
            .replace(/<link\b[^<]*(?:(?!<\/link>)<[^<]*)*<\/link>/gi, '')
            .replace(/on\w+="[^"]*"/gi, '')
            .replace(/on\w+='[^']*'/gi, '')
            .replace(/on\w+=\w+/gi, '')
            .replace(/javascript:/gi, '')
            .replace(/vbscript:/gi, '')
            .replace(/data:/gi, '');
        
        return sanitized;
    },
    
    /**
     * تشفير البيانات
     */
    encryptData: function(data) {
        try {
            if (typeof data === 'object') {
                data = JSON.stringify(data);
            }
            
            // في بيئة حقيقية، استخدم مكتبة تشفير قوية مثل CryptoJS
            const encrypted = btoa(unescape(encodeURIComponent(data)));
            return this.addChecksum(encrypted);
        } catch (error) {
            console.error('❌ خطأ في تشفير البيانات:', error);
            this.logSecurityEvent('encryption', 'encryption_failed', { error: error.message });
            return null;
        }
    },
    
    /**
     * فك تشفير البيانات
     */
    decryptData: function(encryptedData) {
        try {
            if (!this.validateChecksum(encryptedData)) {
                this.logSecurityEvent('encryption', 'invalid_checksum', { data: encryptedData });
                return null;
            }
            
            const dataWithoutChecksum = encryptedData.slice(0, -8);
            const decoded = decodeURIComponent(escape(atob(dataWithoutChecksum)));
            
            // محاولة تحويل إلى object إذا كان JSON
            try {
                return JSON.parse(decoded);
            } catch {
                return decoded;
            }
        } catch (error) {
            console.error('❌ خطأ في فك تشفير البيانات:', error);
            this.logSecurityEvent('encryption', 'decryption_failed', { error: error.message });
            return null;
        }
    },
    
    /**
     * إضافة checksum للبيانات المشفرة
     */
    addChecksum: function(data) {
        let checksum = 0;
        for (let i = 0; i < data.length; i++) {
            checksum = (checksum + data.charCodeAt(i)) % 256;
        }
        return data + checksum.toString(16).padStart(2, '0').padStart(8, '0');
    },
    
    /**
     * التحقق من checksum البيانات
     */
    validateChecksum: function(data) {
        if (data.length < 8) return false;
        
        const dataWithoutChecksum = data.slice(0, -8);
        const expectedChecksum = data.slice(-8);
        
        let checksum = 0;
        for (let i = 0; i < dataWithoutChecksum.length; i++) {
            checksum = (checksum + dataWithoutChecksum.charCodeAt(i)) % 256;
        }
        
        const actualChecksum = checksum.toString(16).padStart(2, '0').padStart(8, '0');
        return actualChecksum === expectedChecksum;
    },
    
    /**
     * إنشاء توكن CSRF
     */
    generateCSRFToken: function() {
        if (!this.config.enableCSRFProtection) return;
        
        const token = this.generateRandomString(32);
        localStorage.setItem('csrfToken', token);
        document.querySelectorAll('form').forEach(form => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = 'csrf_token';
            input.value = token;
            form.appendChild(input);
        });
        
        return token;
    },
    
    /**
     * التحقق من توكن CSRF
     */
    verifyCSRFToken: function(token) {
        if (!this.config.enableCSRFProtection) return true;
        
        const savedToken = localStorage.getItem('csrfToken');
        return token === savedToken;
    },
    
    /**
     * إنشاء سلسلة عشوائية
     */
    generateRandomString: function(length) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },
    
    /**
     * حساب قوة كلمة المرور
     */
    calculatePasswordStrength: function(password) {
        let strength = 0;
        
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[^a-zA-Z0-9]/.test(password)) strength++;
        
        return strength;
    },
    
    /**
     * إعداد مراقبة الأمان
     */
    setupSecurityMonitoring: function() {
        // مراقبة طلبات API
        this.monitorAPIRequests();
        
        // مراقبة الأخطاء
        window.addEventListener('error', (event) => {
            this.logSecurityEvent('system', 'javascript_error', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno
            });
        });
        
        // مراقبة محاولات الوصول غير المصرح به
        window.addEventListener('unhandledrejection', (event) => {
            this.logSecurityEvent('system', 'unhandled_promise', {
                reason: event.reason?.toString()
            });
        });
    },
    
    /**
     * مراقبة طلبات API
     */
    monitorAPIRequests: function() {
        const originalFetch = window.fetch;
        let requestCount = 0;
        let lastReset = Date.now();
        
        window.fetch = function(...args) {
            const currentTime = Date.now();
            
            // إعادة تعيين العداد كل دقيقة
            if (currentTime - lastReset > 60000) {
                requestCount = 0;
                lastReset = currentTime;
            }
            
            // التحقق من معدل الطلبات
            requestCount++;
            if (requestCount > SecuritySystem.config.apiRateLimit) {
                SecuritySystem.logSecurityEvent('rate_limit', 'api_rate_exceeded', {
                    count: requestCount,
                    limit: SecuritySystem.config.apiRateLimit
                });
                
                throw new Error('تم تجاوز معدل الطلبات المسموح به');
            }
            
            return originalFetch.apply(this, args);
        };
    },
    
    /**
     * تسجيل حدث أمان
     */
    logSecurityEvent: function(category, type, details = {}) {
        const event = {
            id: this.generateRandomString(8),
            category,
            type,
            details,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            ip: 'local' // في بيئة حقيقية، سيتم الحصول على IP حقيقي
        };
        
        this.securityLogs.push(event);
        
        // حفظ آخر 1000 حدث فقط
        if (this.securityLogs.length > 1000) {
            this.securityLogs = this.securityLogs.slice(-1000);
        }
        
        this.saveSecurityLogs();
        
        // إرسال إشعار للمشرف إذا كان الحدث خطيراً
        if (this.isCriticalEvent(category, type)) {
            this.notifyAdmin(event);
        }
        
        return event;
    },
    
    /**
     * التحقق إذا كان الحدث خطيراً
     */
    isCriticalEvent: function(category, type) {
        const criticalEvents = {
            'authentication': ['multiple_failures', 'brute_force_attempt'],
            'validation': ['xss_attempt', 'sql_injection_attempt'],
            'system': ['security_breach', 'unauthorized_access']
        };
        
        return criticalEvents[category]?.includes(type) || false;
    },
    
    /**
     * إشعار المشرف بحدث أمان
     */
    notifyAdmin: function(event) {
        if (window.NotificationSystem) {
            NotificationSystem.sendNotification('security_alert', {
                title: 'تنبيه أمان',
                message: `حدث أمان: ${event.type}`,
                event: event
            });
        }
        
        // إشعار اللورد
        if (window.LordCharacter) {
            LordCharacter.showSystemMessage('تنبيه أمان', `تم اكتشاف نشاط غير عادي: ${event.type}`);
        }
    },
    
    /**
     * حفظ سجلات الأمان
     */
    saveSecurityLogs: function() {
        try {
            localStorage.setItem('securityLogs', JSON.stringify(this.securityLogs));
        } catch (error) {
            console.error('❌ خطأ في حفظ سجلات الأمان:', error);
        }
    },
    
    /**
     * تحميل سجلات الأمان
     */
    loadSecurityLogs: function() {
        try {
            const savedLogs = localStorage.getItem('securityLogs');
            if (savedLogs) {
                this.securityLogs = JSON.parse(savedLogs);
            }
        } catch (error) {
            console.error('❌ خطأ في تحميل سجلات الأمان:', error);
            this.securityLogs = [];
        }
    },
    
    /**
     * الحصول على تقرير الأمان
     */
    getSecurityReport: function() {
        const recentEvents = this.securityLogs.slice(-100);
        const eventsByCategory = this.groupEventsByCategory(recentEvents);
        const eventsByType = this.groupEventsByType(recentEvents);
        
        return {
            totalEvents: this.securityLogs.length,
            recentEvents: recentEvents.length,
            eventsByCategory,
            eventsByType,
            criticalEvents: this.securityLogs.filter(event => 
                this.isCriticalEvent(event.category, event.type)
            ).length,
            systemStatus: this.isInitialized ? 'active' : 'inactive'
        };
    },
    
    /**
     * تجميع الأحداث حسب الفئة
     */
    groupEventsByCategory: function(events) {
        const groups = {};
        events.forEach(event => {
            groups[event.category] = (groups[event.category] || 0) + 1;
        });
        return groups;
    },
    
    /**
     * تجميع الأحداث حسب النوع
     */
    groupEventsByType: function(events) {
        const groups = {};
        events.forEach(event => {
            groups[event.type] = (groups[event.type] || 0) + 1;
        });
        return groups;
    },
    
    /**
     * فحص أمان شامل
     */
    runSecurityScan: function() {
        const scanResults = {
            timestamp: new Date().toISOString(),
            checks: {}
        };
        
        // فحص التخزين المحلي
        scanResults.checks.localStorage = this.checkLocalStorageSecurity();
        
        // فحص الجلسة
        scanResults.checks.session = this.checkSessionSecurity();
        
        // فحص CSRF
        scanResults.checks.csrf = this.checkCSRFSecurity();
        
        // فحص XSS
        scanResults.checks.xss = this.checkXSSSecurity();
        
        // حساب درجة الأمان
        scanResults.securityScore = this.calculateSecurityScore(scanResults.checks);
        
        return scanResults;
    },
    
    /**
     * فحص أمان التخزين المحلي
     */
    checkLocalStorageSecurity: function() {
        try {
            const testData = 'security_test';
            localStorage.setItem('security_test', testData);
            const retrieved = localStorage.getItem('security_test');
            localStorage.removeItem('security_test');
            
            return {
                status: retrieved === testData ? 'secure' : 'insecure',
                details: 'التخزين المحلي يعمل بشكل صحيح'
            };
        } catch (error) {
            return {
                status: 'insecure',
                details: `خطأ في التخزين المحلي: ${error.message}`
            };
        }
    },
    
    /**
     * فحص أمان الجلسة
     */
    checkSessionSecurity: function() {
        const session = AuthSystem.getAuthStatus();
        return {
            status: session.isLoggedIn ? 'active' : 'inactive',
            details: session.isLoggedIn ? 
                `جلسة نشطة للمستخدم: ${session.currentUser.username}` :
                'لا توجد جلسة نشطة'
        };
    },
    
    /**
     * فحص أمان CSRF
     */
    checkCSRFSecurity: function() {
        return {
            status: this.config.enableCSRFProtection ? 'enabled' : 'disabled',
            details: this.config.enableCSRFProtection ? 
                'حماية CSRF مفعلة' :
                'حماية CSRF غير مفعلة'
        };
    },
    
    /**
     * فحص أمان XSS
     */
    checkXSSSecurity: function() {
        return {
            status: this.config.enableXSSProtection ? 'enabled' : 'disabled',
            details: this.config.enableXSSProtection ? 
                'حماية XSS مفعلة' :
                'حماية XSS غير مفعلة'
        };
    },
    
    /**
     * حساب درجة الأمان
     */
    calculateSecurityScore: function(checks) {
        let score = 0;
        let total = 0;
        
        Object.values(checks).forEach(check => {
            total++;
            if (check.status === 'secure' || check.status === 'enabled' || check.status === 'active') {
                score++;
            }
        });
        
        return total > 0 ? Math.round((score / total) * 100) : 0;
    }
};