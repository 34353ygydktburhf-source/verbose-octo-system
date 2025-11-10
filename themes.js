/**
 * 🎨 نظام الثيمات - ThemesSystem
 * النظام رقم 18 في متجر الألعاب المتكامل
 * @version 1.0.0
 */

const ThemesSystem = {
    config: {
        systemName: "ThemesSystem",
        version: "1.0.0",
        defaultTheme: "light",
        availableThemes: ["light", "dark", "blue", "green", "purple", "gold"],
        colorVariables: {
            primary: "--primary-color",
            secondary: "--secondary-color",
            background: "--background-color",
            surface: "--surface-color",
            text: "--text-color",
            textSecondary: "--text-secondary-color",
            accent: "--accent-color",
            error: "--error-color",
            success: "--success-color",
            warning: "--warning-color"
        },
        transitionDuration: "0.3s"
    },
    
    isInitialized: false,
    currentTheme: null,
    userPreferences: new Map(),
    customThemes: new Map(),
    
    // 🔄 التهيئة الرئيسية للنظام
    init: function() {
        try {
            if (this.isInitialized) {
                console.log("ℹ️ نظام الثيمات مفعل مسبقاً");
                return true;
            }
            
            console.log("🔄 تهيئة نظام الثيمات...");
            
            this._integrateWithOtherSystems();
            this._loadThemesData();
            this._setupEventListeners();
            this._applyStoredTheme();
            
            this.isInitialized = true;
            
            console.log("✅ نظام الثيمات مفعل بنجاح");
            this._sendSystemNotification("تم تفعيل نظام الثيمات بنجاح", "success");
            return true;
            
        } catch (error) {
            console.error("❌ فشل في تهيئة نظام الثيمات:", error);
            this._handleError(error);
            return false;
        }
    },
    
    // 🔗 التكامل مع الأنظمة الأخرى
    _integrateWithOtherSystems: function() {
        if (window.AuthSystem) {
            window.AuthSystem.onLogin((userData) => {
                this._loadUserThemePreferences(userData.id);
            });
            
            window.AuthSystem.onLogout(() => {
                this._resetToDefaultTheme();
            });
        }
        
        if (window.NotificationSystem) {
            this.notificationSystem = window.NotificationSystem;
        }
        
        if (window.SecuritySystem) {
            this.securitySystem = window.SecuritySystem;
        }
        
        if (window.AdminRoles) {
            this.adminSystem = window.AdminRoles;
        }
    },
    
    // 💾 تحميل بيانات الثيمات
    _loadThemesData: function() {
        try {
            const savedThemes = localStorage.getItem('themesSystem_customThemes');
            const savedPreferences = localStorage.getItem('themesSystem_preferences');
            
            if (savedThemes) {
                const parsedThemes = JSON.parse(savedThemes);
                this.customThemes = new Map(parsedThemes);
            }
            
            if (savedPreferences) {
                const parsedPrefs = JSON.parse(savedPreferences);
                this.userPreferences = new Map(parsedPrefs);
            }
            
            console.log(`📊 تم تحميل ${this.customThemes.size} ثيم مخصص`);
        } catch (error) {
            console.error("❌ خطأ في تحميل بيانات الثيمات:", error);
        }
    },
    
    // 🎯 إعداد مستمعي الأحداث
    _setupEventListeners: function() {
        // استماع لأحداث تغيير الثيم
        document.addEventListener('themeChange', (event) => {
            this.applyTheme(event.detail.themeName, event.detail.userId);
        });
        
        // استماع لأحداث إنشاء ثيم مخصص
        document.addEventListener('customThemeCreate', (event) => {
            this.createCustomTheme(event.detail);
        });
        
        // استماع لتغير نظام التشغيل (وضع الظلام/الفاتح)
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', (e) => {
                this._handleSystemThemeChange(e.matches);
            });
        }
        
        // استماع لأحداث التمرير لتغيير الثيم ديناميكياً
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                this._handleScrollThemeChange();
            }, 100);
        });
    },
    
    // 🎨 تطبيق ثيم معين
    applyTheme: function(themeName, userId = null) {
        try {
            let themeData;
            
            // البحث في الثيمات المخصصة أولاً
            if (this.customThemes.has(themeName)) {
                themeData = this.customThemes.get(themeName);
            } 
            // ثم البحث في الثيمات الأساسية
            else if (this.config.availableThemes.includes(themeName)) {
                themeData = this._getBuiltInTheme(themeName);
            } else {
                throw new Error(`الثيم '${themeName}' غير موجود`);
            }
            
            // تطبيق الألوان على CSS Variables
            this._applyCSSVariables(themeData.colors);
            
            // تطبيق الإضافات الإضافية
            this._applyThemeExtras(themeData);
            
            // تحديث الثيم الحالي
            this.currentTheme = themeName;
            
            // حفظ تفضيل المستخدم إذا كان مسجلاً
            if (userId && window.AuthSystem?.getCurrentUser()?.id === userId) {
                this._saveUserThemePreference(userId, themeName);
            }
            
            // إطلاق حدث تغيير الثيم
            this._dispatchThemeChangeEvent(themeName, themeData);
            
            // تسجيل النشاط
            if (this.securitySystem) {
                this.securitySystem.logActivity(
                    'theme_changed',
                    { userId: userId, theme: themeName },
                    'INFO'
                );
            }
            
            console.log(`🎨 تم تطبيق الثيم: ${themeName}`);
            
            return {
                success: true,
                theme: themeName,
                data: themeData
            };
            
        } catch (error) {
            console.error("❌ خطأ في تطبيق الثيم:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🆕 إنشاء ثيم مخصص
    createCustomTheme: function(themeData) {
        try {
            const {
                name,
                colors,
                basedOn = "light",
                createdBy,
                isPublic = false,
                description = ""
            } = themeData;
            
            if (!name || !colors) {
                throw new Error("بيانات الثيم غير كافية");
            }
            
            // التحقق من عدم وجود ثيم بنفس الاسم
            if (this.customThemes.has(name) || this.config.availableThemes.includes(name)) {
                throw new Error(`يوجد ثيم مسبقاً بالاسم '${name}'`);
            }
            
            const customTheme = {
                name: name,
                colors: this._validateColors(colors),
                basedOn: basedOn,
                createdBy: createdBy,
                createdAt: Date.now(),
                isPublic: isPublic,
                description: description,
                isActive: true
            };
            
            // حفظ الثيم المخصص
            this.customThemes.set(name, customTheme);
            this._saveThemesData();
            
            console.log(`🆕 تم إنشاء ثيم مخصص: ${name}`);
            this._sendSystemNotification(`تم إنشاء ثيم مخصص جديد: ${name}`, "success");
            
            return {
                success: true,
                theme: customTheme
            };
            
        } catch (error) {
            console.error("❌ خطأ في إنشاء الثيم المخصص:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🎛️ تخصيص الثيم الحالي
    customizeCurrentTheme: function(customizations) {
        try {
            if (!this.currentTheme) {
                throw new Error("لا يوجد ثيم مفعل حالياً");
            }
            
            const currentThemeData = this._getThemeData(this.currentTheme);
            const customizedColors = { ...currentThemeData.colors, ...customizations };
            
            // تطبيق التخصيص فوراً
            this._applyCSSVariables(customizedColors);
            
            // حفظ التخصيصات المؤقتة
            const tempThemeName = `temp_${Date.now()}`;
            this._saveTemporaryTheme(tempThemeName, customizedColors);
            
            console.log("🎛️ تم تخصيص الثيم الحالي");
            
            return {
                success: true,
                temporaryTheme: tempThemeName,
                colors: customizedColors
            };
            
        } catch (error) {
            console.error("❌ خطأ في تخصيص الثيم:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🔄 تبديل الثيم (Toggle)
    toggleTheme: function() {
        try {
            const currentUser = window.AuthSystem?.getCurrentUser();
            const userPrefs = currentUser ? this.userPreferences.get(currentUser.id) : null;
            
            let nextTheme;
            
            if (this.currentTheme === 'light') {
                nextTheme = 'dark';
            } else if (this.currentTheme === 'dark') {
                nextTheme = userPrefs?.preferredTheme || this.config.defaultTheme;
            } else {
                nextTheme = 'light';
            }
            
            return this.applyTheme(nextTheme, currentUser?.id);
            
        } catch (error) {
            console.error("❌ خطأ في تبديل الثيم:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 📱 كشف ثيم نظام التشغيل
    _handleSystemThemeChange: function(isDark) {
        const autoThemePref = this._getAutoThemePreference();
        
        if (autoThemePref === 'auto') {
            const systemTheme = isDark ? 'dark' : 'light';
            this.applyTheme(systemTheme);
            
            console.log(`📱 تم تطبيق ثيم النظام: ${systemTheme}`);
        }
    },
    
    // 🎯 تغيير الثيم بناءً على التمرير
    _handleScrollThemeChange: function() {
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const scrollPercentage = scrollY / (document.body.scrollHeight - windowHeight);
        
        // تغيير الثيم عند وصول المستخدم لنقاط معينة
        if (scrollPercentage > 0.8) {
            this._applyScrollTheme('special');
        } else if (scrollPercentage > 0.6) {
            this._applyScrollTheme('gold');
        } else if (scrollPercentage > 0.3) {
            this._applyScrollTheme('purple');
        }
    },
    
    // 🎨 تطبيق ثيم التمرير
    _applyScrollTheme: function(themeType) {
        if (this.currentTheme.includes('scroll')) return;
        
        const baseTheme = this.currentTheme;
        const scrollTheme = {
            ...this._getThemeData(baseTheme),
            colors: {
                ...this._getThemeData(baseTheme).colors,
                accent: this._getScrollAccentColor(themeType)
            }
        };
        
        this._applyCSSVariables(scrollTheme.colors);
    },
    
    // 🎨 الحصول على ألوان الثيم المدمج
    _getBuiltInTheme: function(themeName) {
        const themes = {
            light: {
                name: "light",
                colors: {
                    "primary-color": "#2563eb",
                    "secondary-color": "#64748b",
                    "background-color": "#ffffff",
                    "surface-color": "#f8fafc",
                    "text-color": "#1e293b",
                    "text-secondary-color": "#64748b",
                    "accent-color": "#06b6d4",
                    "error-color": "#dc2626",
                    "success-color": "#16a34a",
                    "warning-color": "#d97706"
                },
                type: "light"
            },
            dark: {
                name: "dark",
                colors: {
                    "primary-color": "#3b82f6",
                    "secondary-color": "#94a3b8",
                    "background-color": "#0f172a",
                    "surface-color": "#1e293b",
                    "text-color": "#f1f5f9",
                    "text-secondary-color": "#94a3b8",
                    "accent-color": "#06b6d4",
                    "error-color": "#ef4444",
                    "success-color": "#22c55e",
                    "warning-color": "#f59e0b"
                },
                type: "dark"
            },
            blue: {
                name: "blue",
                colors: {
                    "primary-color": "#1d4ed8",
                    "secondary-color": "#60a5fa",
                    "background-color": "#dbeafe",
                    "surface-color": "#eff6ff",
                    "text-color": "#1e3a8a",
                    "text-secondary-color": "#3b82f6",
                    "accent-color": "#0369a1",
                    "error-color": "#dc2626",
                    "success-color": "#16a34a",
                    "warning-color": "#d97706"
                },
                type: "light"
            },
            green: {
                name: "green",
                colors: {
                    "primary-color": "#059669",
                    "secondary-color": "#34d399",
                    "background-color": "#ecfdf5",
                    "surface-color": "#d1fae5",
                    "text-color": "#064e3b",
                    "text-secondary-color": "#047857",
                    "accent-color": "#10b981",
                    "error-color": "#dc2626",
                    "success-color": "#16a34a",
                    "warning-color": "#d97706"
                },
                type: "light"
            },
            purple: {
                name: "purple",
                colors: {
                    "primary-color": "#7c3aed",
                    "secondary-color": "#a78bfa",
                    "background-color": "#faf5ff",
                    "surface-color": "#ede9fe",
                    "text-color": "#4c1d95",
                    "text-secondary-color": "#7c3aed",
                    "accent-color": "#8b5cf6",
                    "error-color": "#dc2626",
                    "success-color": "#16a34a",
                    "warning-color": "#d97706"
                },
                type: "light"
            },
            gold: {
                name: "gold",
                colors: {
                    "primary-color": "#d97706",
                    "secondary-color": "#f59e0b",
                    "background-color": "#fffbeb",
                    "surface-color": "#fef3c7",
                    "text-color": "#78350f",
                    "text-secondary-color": "#b45309",
                    "accent-color": "#f59e0b",
                    "error-color": "#dc2626",
                    "success-color": "#16a34a",
                    "warning-color": "#d97706"
                },
                type: "light"
            }
        };
        
        return themes[themeName] || themes[this.config.defaultTheme];
    },
    
    // 🎨 تطبيق متغيرات CSS
    _applyCSSVariables: function(colors) {
        const root = document.documentElement;
        
        // إضافة انتقال سلس
        root.style.transition = `all ${this.config.transitionDuration} ease-in-out`;
        
        // تطبيق كل لون
        Object.entries(colors).forEach(([variable, value]) => {
            root.style.setProperty(`--${variable}`, value);
        });
        
        // إزالة الانتقال بعد التطبيق
        setTimeout(() => {
            root.style.transition = '';
        }, 300);
    },
    
    // ✨ تطبيق إضافات الثيم
    _applyThemeExtras: function(themeData) {
        // إضافة كلاس للbody للإشارة للثيم الحالي
        document.body.className = document.body.className.replace(/\btheme-\w+/g, '');
        document.body.classList.add(`theme-${themeData.name}`);
        
        // تحديث meta theme-color للجوال
        this._updateThemeColorMeta(themeData.colors["primary-color"]);
    },
    
    // 📱 تحديث لون الثيم للجوال
    _updateThemeColorMeta: function(color) {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = "theme-color";
            document.head.appendChild(metaThemeColor);
        }
        
        metaThemeColor.content = color;
    },
    
    // 💾 حفظ تفضيلات المستخدم
    _saveUserThemePreference: function(userId, themeName) {
        if (!this.userPreferences.has(userId)) {
            this.userPreferences.set(userId, {});
        }
        
        const userPrefs = this.userPreferences.get(userId);
        userPrefs.preferredTheme = themeName;
        userPrefs.lastUpdated = Date.now();
        
        this._saveThemesData();
        
        // حفظ في localStorage للمستخدم الحالي
        localStorage.setItem(`theme_preference_${userId}`, themeName);
    },
    
    // 💾 تحميل تفضيلات المستخدم
    _loadUserThemePreferences: function(userId) {
        try {
            const savedPreference = localStorage.getItem(`theme_preference_${userId}`);
            if (savedPreference) {
                this.applyTheme(savedPreference, userId);
            }
        } catch (error) {
            console.error("❌ خطأ في تحميل تفضيلات المستخدم:", error);
        }
    },
    
    // 🎯 تطبيق الثيم المحفوظ
    _applyStoredTheme: function() {
        const currentUser = window.AuthSystem?.getCurrentUser();
        
        if (currentUser) {
            this._loadUserThemePreferences(currentUser.id);
        } else {
            // تطبيق الثيم الافتراضي للزوار
            this.applyTheme(this.config.defaultTheme);
        }
    },
    
    // 🔄 إعادة التعيين للثيم الافتراضي
    _resetToDefaultTheme: function() {
        this.applyTheme(this.config.defaultTheme);
    },
    
    // 🎯 الحصول على تفضيل الثيم التلقائي
    _getAutoThemePreference: function() {
        const currentUser = window.AuthSystem?.getCurrentUser();
        
        if (currentUser) {
            const userPrefs = this.userPreferences.get(currentUser.id);
            return userPrefs?.autoTheme || 'auto';
        }
        
        return 'auto';
    },
    
    // 🎨 الحصول على لون التمرير
    _getScrollAccentColor: function(themeType) {
        const colors = {
            special: "#ec4899",
            gold: "#f59e0b",
            purple: "#8b5cf6"
        };
        
        return colors[themeType] || colors.special;
    },
    
    // 🔍 الحصول على بيانات الثيم
    _getThemeData: function(themeName) {
        if (this.customThemes.has(themeName)) {
            return this.customThemes.get(themeName);
        } else {
            return this._getBuiltInTheme(themeName);
        }
    },
    
    // ✅ التحقق من صحة الألوان
    _validateColors: function(colors) {
        const requiredColors = Object.values(this.config.colorVariables);
        const validatedColors = {};
        
        requiredColors.forEach(colorVar => {
            const varName = colorVar.replace('--', '');
            if (colors[varName]) {
                validatedColors[varName] = colors[varName];
            } else {
                throw new Error(`اللون ${varName} مطلوب`);
            }
        });
        
        return validatedColors;
    },
    
    // 💾 حفظ الثيم المؤقت
    _saveTemporaryTheme: function(name, colors) {
        setTimeout(() => {
            // إزالة الثيم المؤقت بعد 5 دقائق
            if (this.customThemes.has(name)) {
                this.customThemes.delete(name);
            }
        }, 5 * 60 * 1000);
    },
    
    // 🎯 إطلاق حدث تغيير الثيم
    _dispatchThemeChangeEvent: function(themeName, themeData) {
        const event = new CustomEvent('themeChanged', {
            detail: {
                theme: themeName,
                data: themeData,
                timestamp: Date.now()
            }
        });
        
        document.dispatchEvent(event);
    },
    
    // 💾 حفظ بيانات الثيمات
    _saveThemesData: function() {
        try {
            const themesArray = Array.from(this.customThemes.entries());
            localStorage.setItem('themesSystem_customThemes', JSON.stringify(themesArray));
            
            const prefsArray = Array.from(this.userPreferences.entries());
            localStorage.setItem('themesSystem_preferences', JSON.stringify(prefsArray));
        } catch (error) {
            console.error("❌ خطأ في حفظ بيانات الثيمات:", error);
        }
    },
    
    // 📊 الحصول على إحصائيات النظام
    getStatistics: function() {
        return {
            totalCustomThemes: this.customThemes.size,
            availableThemes: this.config.availableThemes.length,
            currentTheme: this.currentTheme,
            userPreferences: this.userPreferences.size
        };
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
    },
    
    // 📢 إرسال إشعار للنظام
    _sendSystemNotification: function(message, type = 'info') {
        if (this.notificationSystem) {
            this.notificationSystem.create({
                title: "نظام الثيمات",
                message: message,
                type: type
            });
        }
    }
};

// 🚀 تصدير النظام إلى النطاق العام
window.ThemesSystem = ThemesSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        ThemesSystem.init();
    }, 500);
});

console.log("🎨 نظام الثيمات محمل وجاهز للتهيئة");