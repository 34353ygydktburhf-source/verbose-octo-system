/**
 * 🎮 نظام متجر الألعاب الرئيسي
 * النظام الأساسي الذي يدير كل العمليات والتكامل بين الأنظمة
 */

class GameStoreSystem {
    constructor() {
        this.currentUser = null;
        this.userLevel = 1;
        this.userPoints = 0;
        this.isAdmin = false;
        this.theme = 'default';
        this.isInitialized = false;
        
        this.init();
    }
    
    /**
     * تهيئة النظام الأساسي
     */
    init() {
        console.log('🎮 تهيئة نظام متجر الألعاب...');
        
        // تحميل البيانات المحفوظة
        this.loadUserData();
        
        // إعداد مستمعي الأحداث
        this.setupEventListeners();
        
        // تهيئة الأنظمة الفرعية
        this.initializeSubSystems();
        
        // التحقق من جولة الترحيب
        this.checkWelcomeTour();
        
        this.isInitialized = true;
        console.log('✅ نظام متجر الألعاب جاهز للعمل!');
    }
    
    /**
     * تحميل بيانات المستخدم من التخزين المحلي
     */
    loadUserData() {
        try {
            const savedUser = localStorage.getItem('gameStoreUser');
            const savedTheme = localStorage.getItem('gameStoreTheme');
            const savedPoints = localStorage.getItem('userPoints');
            const savedLevel = localStorage.getItem('userLevel');
            
            if (savedUser) {
                this.currentUser = JSON.parse(savedUser);
                this.isAdmin = this.currentUser.role === 'admin' || this.currentUser.role === 'superadmin';
            }
            
            if (savedTheme) {
                this.theme = savedTheme;
                this.applyTheme(this.theme);
            }
            
            if (savedPoints) {
                this.userPoints = parseInt(savedPoints);
            }
            
            if (savedLevel) {
                this.userLevel = parseInt(savedLevel);
            }
            
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات المستخدم:', error);
            this.resetToDefaults();
        }
    }
    
    /**
     * حفظ بيانات المستخدم في التخزين المحلي
     */
    saveUserData() {
        try {
            if (this.currentUser) {
                localStorage.setItem('gameStoreUser', JSON.stringify(this.currentUser));
            }
            localStorage.setItem('gameStoreTheme', this.theme);
            localStorage.setItem('userPoints', this.userPoints.toString());
            localStorage.setItem('userLevel', this.userLevel.toString());
        } catch (error) {
            console.error('❌ خطأ في حفظ بيانات المستخدم:', error);
        }
    }
    
    /**
     * إعداد مستمعي الأحداث الأساسية
     */
    setupEventListeners() {
        // مستمع لتغيير الثيم
        document.addEventListener('themeChanged', (event) => {
            this.theme = event.detail.theme;
            this.applyTheme(this.theme);
            this.saveUserData();
        });
        
        // مستمع لتحديث النقاط
        document.addEventListener('pointsUpdated', (event) => {
            this.userPoints = event.detail.points;
            this.updateUI();
            this.saveUserData();
        });
        
        // مستمع لتحديث المستوى
        document.addEventListener('levelUp', (event) => {
            this.userLevel = event.detail.level;
            this.updateUI();
            this.saveUserData();
        });
        
        // مستمع لتسجيل الدخول
        document.addEventListener('userLoggedIn', (event) => {
            this.currentUser = event.detail.user;
            this.isAdmin = this.currentUser.role === 'admin' || this.currentUser.role === 'superadmin';
            this.updateUI();
            this.saveUserData();
        });
        
        // مستمع لتسجيل الخروج
        document.addEventListener('userLoggedOut', () => {
            this.currentUser = null;
            this.isAdmin = false;
            this.updateUI();
            this.saveUserData();
        });
    }
    
    /**
     * تهيئة الأنظمة الفرعية
     */
    initializeSubSystems() {
        // تهيئة نظام المصادقة
        if (typeof AuthSystem !== 'undefined') {
            AuthSystem.init();
        }
        
        // تهيئة شخصية اللورد
        if (typeof LordCharacter !== 'undefined') {
            LordCharacter.init();
        }
        
        // تهيئة نظام الأمان
        if (typeof SecuritySystem !== 'undefined') {
            SecuritySystem.init();
        }
        
        // تهيئة نظام المهام
        if (typeof TaskSystem !== 'undefined') {
            TaskSystem.init();
        }
    }
    
    /**
     * تطبيق الثيم المحدد
     */
    applyTheme(themeName) {
        const themeSystem = window.ThemeSystem;
        if (themeSystem && typeof themeSystem.switchTheme === 'function') {
            themeSystem.switchTheme(themeName);
        } else {
            // تطبيق أساسي للثيم
            document.documentElement.setAttribute('data-theme', themeName);
        }
    }
    
    /**
     * تحديث واجهة المستخدم بناءً على حالة النظام
     */
    updateUI() {
        // تحديث عرض النقاط
        const pointsElements = document.querySelectorAll('.user-points, #userPoints');
        pointsElements.forEach(element => {
            element.textContent = this.userPoints.toLocaleString();
        });
        
        // تحديث عرض المستوى
        const levelElements = document.querySelectorAll('.user-level, #userLevel');
        levelElements.forEach(element => {
            element.textContent = this.userLevel;
        });
        
        // تحديث حالة المشرف
        const adminElements = document.querySelectorAll('.admin-indicator');
        adminElements.forEach(element => {
            element.style.display = this.isAdmin ? 'inline-block' : 'none';
        });
        
        // تحديث اسم المستخدم
        if (this.currentUser) {
            const nameElements = document.querySelectorAll('.user-name, #userName');
            nameElements.forEach(element => {
                element.textContent = this.currentUser.username;
            });
        }
    }
    
    /**
     * التحقق من جولة الترحيب للمستخدمين الجدد
     */
    checkWelcomeTour() {
        const hasSeenTour = localStorage.getItem('hasSeenWelcomeTour');
        const welcomeTour = window.WelcomeTour;
        
        if (!hasSeenTour && welcomeTour && typeof welcomeTour.startTour === 'function') {
            setTimeout(() => {
                welcomeTour.startTour();
            }, 2000);
        }
    }
    
    /**
     * إعادة التعيين إلى الإعدادات الافتراضية
     */
    resetToDefaults() {
        this.currentUser = null;
        this.userLevel = 1;
        this.userPoints = 0;
        this.isAdmin = false;
        this.theme = 'default';
        localStorage.removeItem('gameStoreUser');
        localStorage.setItem('gameStoreTheme', 'default');
        localStorage.setItem('userPoints', '0');
        localStorage.setItem('userLevel', '1');
        this.applyTheme('default');
    }
    
    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats() {
        return {
            user: this.currentUser,
            level: this.userLevel,
            points: this.userPoints,
            isAdmin: this.isAdmin,
            theme: this.theme,
            initialized: this.isInitialized
        };
    }
    
    /**
     * إضافة نقاط للمستخدم
     */
    addPoints(amount, reason = '') {
        const oldPoints = this.userPoints;
        this.userPoints += amount;
        
        // إرسال حدث تحديث النقاط
        document.dispatchEvent(new CustomEvent('pointsUpdated', {
            detail: {
                points: this.userPoints,
                oldPoints: oldPoints,
                added: amount,
                reason: reason
            }
        }));
        
        // التحقق من ترقية المستوى
        this.checkLevelUp();
        
        return this.userPoints;
    }
    
    /**
     * التحقق من ترقية المستوى
     */
    checkLevelUp() {
        const progressSystem = window.ProgressSystem;
        if (progressSystem && typeof progressSystem.calculateLevel === 'function') {
            const newLevel = progressSystem.calculateLevel(this.userPoints);
            
            if (newLevel > this.userLevel) {
                const oldLevel = this.userLevel;
                this.userLevel = newLevel;
                
                // إرسال حدث ترقية المستوى
                document.dispatchEvent(new CustomEvent('levelUp', {
                    detail: {
                        level: newLevel,
                        oldLevel: oldLevel,
                        points: this.userPoints
                    }
                }));
                
                // إشعار اللورد بترقية المستوى
                if (window.LordCharacter) {
                    LordCharacter.showLevelUpMessage(newLevel, oldLevel);
                }
            }
        }
    }
}

// تهيئة النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    window.GameStore = new GameStoreSystem();
    
    // جعل النظام متاحاً globally
    console.log('🎮 GameStore System Ready!');
});