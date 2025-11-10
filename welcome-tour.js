/**
 * 🌟 جولة الترحيب - WelcomeTourSystem
 * النظام رقم 19 في متجر الألعاب المتكامل
 * @version 1.0.0
 */

const WelcomeTourSystem = {
    config: {
        systemName: "WelcomeTourSystem",
        version: "1.0.0",
        tourSteps: [
            {
                id: "welcome",
                title: "مرحباً بك! 🎉",
                content: "أنت على وشك اكتشاف عالم الألعاب الرائع. دعنا نأخذك في جولة سريعة.",
                target: ".header",
                position: "bottom"
            },
            {
                id: "games",
                title: "🎮 مكتبة الألعاب",
                content: "هنا يمكنك استكشاف جميع الألعاب المتاحة وشراء ما يعجبك.",
                target: ".games-section",
                position: "right"
            },
            {
                id: "profile",
                title: "👤 حسابك الشخصي",
                content: "إدارة حسابك، متابعة مشترياتك، وتعديل إعداداتك من هنا.",
                target: ".user-profile",
                position: "left"
            },
            {
                id: "rewards",
                title: "🎁 نظام المكافآت",
                content: "احصل على مكافآت رائعة عند إكمال المهام والتحديات.",
                target: ".rewards-section",
                position: "top"
            },
            {
                id: "support",
                title: "💬 الدعم الفني",
                content: "فريق الدعم جاهز لمساعدتك في أي وقت على مدار الساعة.",
                target: ".support-section",
                position: "left"
            }
        ],
        autoStartDelay: 2000,
        completionReward: {
            type: "coins",
            amount: 100
        },
        showProgress: true,
        allowSkip: true,
        maxTourDuration: 300000 // 5 دقائق
    },
    
    isInitialized: false,
    currentStep: 0,
    isActive: false,
    tourTimer: null,
    userProgress: new Map(),
    
    // 🔄 التهيئة الرئيسية للنظام
    init: function() {
        try {
            if (this.isInitialized) {
                console.log("ℹ️ نظام جولة الترحيب مفعل مسبقاً");
                return true;
            }
            
            console.log("🔄 تهيئة نظام جولة الترحيب...");
            
            this._integrateWithOtherSystems();
            this._loadProgressData();
            this._setupEventListeners();
            this._checkAutoStart();
            
            this.isInitialized = true;
            
            console.log("✅ نظام جولة الترحيب مفعل بنجاح");
            return true;
            
        } catch (error) {
            console.error("❌ فشل في تهيئة نظام جولة الترحيب:", error);
            this._handleError(error);
            return false;
        }
    },
    
    // 🔗 التكامل مع الأنظمة الأخرى
    _integrateWithOtherSystems: function() {
        // التكامل مع نظام المصادقة
        if (window.AuthSystem) {
            window.AuthSystem.onLogin((userData) => {
                this._handleUserLogin(userData);
            });
            
            window.AuthSystem.onRegister((userData) => {
                this._handleNewUser(userData);
            });
        }
        
        // التكامل مع شخصية اللورد
        if (window.LordCharacter) {
            this.lordCharacter = window.LordCharacter;
        }
        
        // التكامل مع نظام المكافآت
        if (window.RewardsSystem) {
            this.rewardsSystem = window.RewardsSystem;
        }
        
        // التكامل مع نظام الإشعارات
        if (window.NotificationSystem) {
            this.notificationSystem = window.NotificationSystem;
        }
        
        // التكامل مع نظام المهام
        if (window.TaskSystem) {
            this.taskSystem = window.TaskSystem;
        }
    },
    
    // 🎯 معالجة تسجيل الدخول
    _handleUserLogin: function(userData) {
        this._loadUserProgress(userData.id);
        
        // عرض الجولة للمستخدمين الجدد
        if (!this._hasCompletedTour(userData.id)) {
            setTimeout(() => {
                this._showWelcomeNotification(userData);
            }, 3000);
        }
    },
    
    // 🆕 معالجة المستخدمين الجدد
    _handleNewUser: function(userData) {
        // بدء الجولة تلقائياً للمستخدمين الجدد
        setTimeout(() => {
            this.startTour(userData.id);
        }, this.config.autoStartDelay);
    },
    
    // 🎯 التحقق من البدء التلقائي
    _checkAutoStart: function() {
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('startTour') === 'true') {
            this.startTour();
        }
    },
    
    // 🎬 بدء جولة الترحيب
    startTour: function(userId = null) {
        try {
            if (this.isActive) {
                console.log("ℹ️ الجولة نشطة بالفعل");
                return { success: false, error: "الجولة نشطة بالفعل" };
            }
            
            const currentUser = window.AuthSystem?.getCurrentUser();
            const targetUserId = userId || currentUser?.id;
            
            if (!targetUserId) {
                throw new Error("يجب تسجيل الدخول لبدء جولة الترحيب");
            }
            
            // التحقق من إكمال الجولة مسبقاً
            if (this._hasCompletedTour(targetUserId)) {
                return { 
                    success: false, 
                    error: "لقد أكملت جولة الترحيب مسبقاً",
                    completed: true 
                };
            }
            
            this.isActive = true;
            this.currentStep = 0;
            this.currentUserId = targetUserId;
            
            // إعداد واجهة الجولة
            this._createTourInterface();
            
            // بدء المؤقت
            this._startTourTimer();
            
            // عرض الخطوة الأولى
            this._showCurrentStep();
            
            // تفاعل شخصية اللورد
            if (this.lordCharacter) {
                this.lordCharacter.speak("مرحباً بك! سأكون مرشدك في هذه الجولة. دعنا نبدأ! 🎮");
            }
            
            // تسجيل النشاط
            this._logTourActivity('started');
            
            console.log("🎬 بدء جولة الترحيب للمستخدم:", targetUserId);
            
            return {
                success: true,
                message: "بدأت جولة الترحيب بنجاح"
            };
            
        } catch (error) {
            console.error("❌ خطأ في بدء جولة الترحيب:", error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },
    
    // 🎯 الانتقال للخطوة التالية
    nextStep: function() {
        if (!this.isActive) return;
        
        this.currentStep++;
        
        if (this.currentStep >= this.config.tourSteps.length) {
            this._completeTour();
        } else {
            this._showCurrentStep();
        }
    },
    
    // 🔙 الانتقال للخطوة السابقة
    prevStep: function() {
        if (!this.isActive || this.currentStep <= 0) return;
        
        this.currentStep--;
        this._showCurrentStep();
    },
    
    // ⏹️ إنهاء الجولة
    endTour: function(skipped = false) {
        if (!this.isActive) return;
        
        this.isActive = false;
        this._removeTourInterface();
        this._stopTourTimer();
        
        if (skipped) {
            this._logTourActivity('skipped');
            
            if (this.lordCharacter) {
                this.lordCharacter.speak("لا مشكلة! يمكنك العودة للجولة في أي وقت من خلال قائمة المساعدة. 😊");
            }
        }
        
        console.log("⏹️ إنهاء جولة الترحيب");
    },
    
    // 🎯 إكمال الجولة
    _completeTour: function() {
        this.isActive = false;
        this._removeTourInterface();
        this._stopTourTimer();
        
        // منح مكافأة الإكمال
        this._giveCompletionReward();
        
        // تحديث تقدم المستخدم
        this._markTourCompleted();
        
        // تفاعل شخصية اللورد
        if (this.lordCharacter) {
            this.lordCharacter.speak("مبروك! لقد أكملت جولة الترحيب بنجاح. استمتع بتجربتك في متجرنا! 🎉");
        }
        
        // إشعار النجاح
        this._showCompletionNotification();
        
        // تسجيل النشاط
        this._logTourActivity('completed');
        
        console.log("🎉 إكمال جولة الترحيب للمستخدم:", this.currentUserId);
    },
    
    // 🎨 إنشاء واجهة الجولة
    _createTourInterface: function() {
        // منع التمرير أثناء الجولة
        document.body.style.overflow = 'hidden';
        
        // إنشاء overlay
        this.tourOverlay = document.createElement('div');
        this.tourOverlay.className = 'welcome-tour-overlay';
        this.tourOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 10000;
            transition: all 0.3s ease;
        `;
        
        // إنضاء popup الجولة
        this.tourPopup = document.createElement('div');
        this.tourPopup.className = 'welcome-tour-popup';
        this.tourPopup.style.cssText = `
            position: absolute;
            background: white;
            border-radius: 12px;
            padding: 20px;
            max-width: 400px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            z-index: 10001;
            transition: all 0.3s ease;
        `;
        
        // إضافة العناصر للصفحة
        document.body.appendChild(this.tourOverlay);
        document.body.appendChild(this.tourPopup);
        
        // إضافة event listeners
        this.tourOverlay.addEventListener('click', (e) => {
            if (e.target === this.tourOverlay && this.config.allowSkip) {
                this._showSkipConfirmation();
            }
        });
    },
    
    // 🎯 عرض الخطوة الحالية
    _showCurrentStep: function() {
        if (!this.isActive) return;
        
        const step = this.config.tourSteps[this.currentStep];
        
        // البحث عن العنصر المستهدف
        const targetElement = document.querySelector(step.target);
        
        if (!targetElement) {
            console.warn(`⚠️ العنصر المستهدف غير موجود: ${step.target}`);
            this.nextStep();
            return;
        }
        
        // تحديث محتوى الpopup
        this._updatePopupContent(step, targetElement);
        
        // تحديد موقع الpopup
        this._positionPopup(step.position, targetElement);
        
        // إضافة تأثير highlight للعنصر المستهدف
        this._highlightTargetElement(targetElement);
        
        // تحديث شريط التقدم
        this._updateProgressBar();
    },
    
    // 📝 تحديث محتوى الpopup
    _updatePopupContent: function(step, targetElement) {
        const progressHtml = this.config.showProgress ? 
            `<div class="tour-progress">${this.currentStep + 1}/${this.config.tourSteps.length}</div>` : '';
        
        const skipButton = this.config.allowSkip ?
            `<button class="tour-skip-btn" onclick="WelcomeTourSystem._showSkipConfirmation()">تخطي الجولة</button>` : '';
        
        const navigationButtons = `
            <div class="tour-navigation">
                ${this.currentStep > 0 ? `<button class="tour-prev-btn" onclick="WelcomeTourSystem.prevStep()">السابق</button>` : ''}
                <button class="tour-next-btn" onclick="WelcomeTourSystem.nextStep()">
                    ${this.currentStep === this.config.tourSteps.length - 1 ? 'إنهاء الجولة' : 'التالي'}
                </button>
            </div>
        `;
        
        this.tourPopup.innerHTML = `
            ${progressHtml}
            <div class="tour-header">
                <h3 class="tour-title">${step.title}</h3>
            </div>
            <div class="tour-content">
                <p>${step.content}</p>
            </div>
            ${navigationButtons}
            ${skipButton}
        `;
        
        // إضافة الأنماط
        this._addPopupStyles();
    },
    
    // 🎨 إضافة أنماط الpopup
    _addPopupStyles: function() {
        if (document.getElementById('tour-styles')) return;
        
        const styles = `
            .welcome-tour-popup .tour-progress {
                text-align: center;
                margin-bottom: 10px;
                font-weight: bold;
                color: #666;
            }
            
            .welcome-tour-popup .tour-title {
                margin: 0 0 10px 0;
                color: #2563eb;
                font-size: 1.2em;
            }
            
            .welcome-tour-popup .tour-content {
                margin-bottom: 20px;
                line-height: 1.5;
            }
            
            .welcome-tour-popup .tour-navigation {
                display: flex;
                gap: 10px;
                justify-content: space-between;
                margin-bottom: 10px;
            }
            
            .welcome-tour-popup .tour-prev-btn,
            .welcome-tour-popup .tour-next-btn,
            .welcome-tour-popup .tour-skip-btn {
                padding: 8px 16px;
                border: none;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .welcome-tour-popup .tour-next-btn {
                background: #2563eb;
                color: white;
            }
            
            .welcome-tour-popup .tour-prev-btn {
                background: #6b7280;
                color: white;
            }
            
            .welcome-tour-popup .tour-skip-btn {
                background: transparent;
                color: #dc2626;
                border: 1px solid #dc2626;
            }
            
            .tour-highlight {
                position: relative;
                z-index: 9999 !important;
                box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.5) !important;
                border-radius: 8px !important;
                transition: all 0.3s ease !important;
            }
        `;
        
        const styleElement = document.createElement('style');
        styleElement.id = 'tour-styles';
        styleElement.textContent = styles;
        document.head.appendChild(styleElement);
    },
    
    // 📍 تحديد موقع الpopup
    _positionPopup: function(position, targetElement) {
        const targetRect = targetElement.getBoundingClientRect();
        const popupRect = this.tourPopup.getBoundingClientRect();
        
        let top, left;
        
        switch (position) {
            case 'top':
                top = targetRect.top - popupRect.height - 20;
                left = targetRect.left + (targetRect.width - popupRect.width) / 2;
                break;
            case 'bottom':
                top = targetRect.bottom + 20;
                left = targetRect.left + (targetRect.width - popupRect.width) / 2;
                break;
            case 'left':
                top = targetRect.top + (targetRect.height - popupRect.height) / 2;
                left = targetRect.left - popupRect.width - 20;
                break;
            case 'right':
                top = targetRect.top + (targetRect.height - popupRect.height) / 2;
                left = targetRect.right + 20;
                break;
            default:
                top = targetRect.bottom + 20;
                left = targetRect.left;
        }
        
        // التأكد من بقاء الpopup داخل الشاشة
        top = Math.max(20, Math.min(top, window.innerHeight - popupRect.height - 20));
        left = Math.max(20, Math.min(left, window.innerWidth - popupRect.width - 20));
        
        this.tourPopup.style.top = `${top}px`;
        this.tourPopup.style.left = `${left}px`;
    },
    
    // ✨ إبراز العنصر المستهدف
    _highlightTargetElement: function(targetElement) {
        // إزالة الhighlight السابق
        const previousHighlight = document.querySelector('.tour-highlight');
        if (previousHighlight) {
            previousHighlight.classList.remove('tour-highlight');
        }
        
        // إضافة الhighlight الجديد
        targetElement.classList.add('tour-highlight');
        
        // التمرير للعنصر
        targetElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    },
    
    // 📊 تحديث شريط التقدم
    _updateProgressBar: function() {
        const progressElement = this.tourPopup.querySelector('.tour-progress');
        if (progressElement) {
            progressElement.textContent = `${this.currentStep + 1}/${this.config.tourSteps.length}`;
        }
    },
    
    // ❓ عرض تأكيد التخطي
    _showSkipConfirmation: function() {
        if (confirm('هل أنت متأكد أنك تريد تخطي جولة الترحيب؟ يمكنك العودة لها لاحقاً من خلال قائمة المساعدة.')) {
            this.endTour(true);
        }
    },
    
    // 🗑️ إزالة واجهة الجولة
    _removeTourInterface: function() {
        if (this.tourOverlay) {
            this.tourOverlay.remove();
            this.tourOverlay = null;
        }
        
        if (this.tourPopup) {
            this.tourPopup.remove();
            this.tourPopup = null;
        }
        
        // إزالة الhighlight
        const highlightedElement = document.querySelector('.tour-highlight');
        if (highlightedElement) {
            highlightedElement.classList.remove('tour-highlight');
        }
        
        // إعادة التمرير
        document.body.style.overflow = '';
    },
    
    // ⏱️ بدء مؤقت الجولة
    _startTourTimer: function() {
        this.tourTimer = setTimeout(() => {
            console.log("⏰ انتهى وقت الجولة تلقائياً");
            this.endTour(true);
        }, this.config.maxTourDuration);
    },
    
    // ⏱️ إيقاف مؤقت الجولة
    _stopTourTimer: function() {
        if (this.tourTimer) {
            clearTimeout(this.tourTimer);
            this.tourTimer = null;
        }
    },
    
    // 🎁 منح مكافأة الإكمال
    _giveCompletionReward: function() {
        if (this.rewardsSystem && this.config.completionReward) {
            this.rewardsSystem.giveReward(this.currentUserId, this.config.completionReward);
        }
        
        // إضافة مهمة إكمال الجولة
        if (this.taskSystem) {
            this.taskSystem.completeTask(this.currentUserId, 'complete_welcome_tour');
        }
    },
    
    // ✅ تحديد إكمال الجولة
    _markTourCompleted: function() {
        if (!this.currentUserId) return;
        
        if (!this.userProgress.has(this.currentUserId)) {
            this.userProgress.set(this.currentUserId, {});
        }
        
        const userProgress = this.userProgress.get(this.currentUserId);
        userProgress.tourCompleted = true;
        userProgress.completedAt = Date.now();
        
        this._saveProgressData();
    },
    
    // 🔍 التحقق من إكمال الجولة
    _hasCompletedTour: function(userId) {
        const userProgress = this.userProgress.get(userId);
        return userProgress?.tourCompleted || false;
    },
    
    // 💾 تحميل بيانات التقدم
    _loadProgressData: function() {
        try {
            const savedProgress = localStorage.getItem('welcomeTour_progress');
            if (savedProgress) {
                const parsedProgress = JSON.parse(savedProgress);
                this.userProgress = new Map(parsedProgress);
            }
        } catch (error) {
            console.error("❌ خطأ في تحميل بيانات التقدم:", error);
        }
    },
    
    // 💾 حفظ بيانات التقدم
    _saveProgressData: function() {
        try {
            const progressArray = Array.from(this.userProgress.entries());
            localStorage.setItem('welcomeTour_progress', JSON.stringify(progressArray));
        } catch (error) {
            console.error("❌ خطأ في حفظ بيانات التقدم:", error);
        }
    },
    
    // 📧 تحميل تقدم المستخدم
    _loadUserProgress: function(userId) {
        try {
            const userData = localStorage.getItem(`welcomeTour_user_${userId}`);
            if (userData) {
                const parsedData = JSON.parse(userData);
                this.userProgress.set(userId, parsedData);
            }
        } catch (error) {
            console.error("❌ خطأ في تحميل تقدم المستخدم:", error);
        }
    },
    
    // 🔔 عرض إشعار الترحيب
    _showWelcomeNotification: function(userData) {
        if (this.notificationSystem && !this._hasCompletedTour(userData.id)) {
            this.notificationSystem.create({
                title: "مرحباً بك! 🎉",
                message: "هل تريد أخذ جولة تعريفية بمنصتنا؟",
                type: "info",
                actions: [
                    {
                        text: "ابدأ الجولة",
                        onClick: () => this.startTour(userData.id)
                    },
                    {
                        text: "لاحقاً",
                        onClick: () => console.log("تم تأجيل الجولة")
                    }
                ]
            });
        }
    },
    
    // 🎉 عرض إشعار الإكمال
    _showCompletionNotification: function() {
        if (this.notificationSystem) {
            this.notificationSystem.create({
                title: "مبروك! 🎊",
                message: `لقد أكملت جولة الترحيب وحصلت على ${this.config.completionReward.amount} عملة مكافأة!`,
                type: "success",
                duration: 5000
            });
        }
    },
    
    // 📝 تسجيل نشاط الجولة
    _logTourActivity: function(action) {
        if (window.SecuritySystem) {
            window.SecuritySystem.logActivity(
                `tour_${action}`,
                { 
                    userId: this.currentUserId,
                    step: this.currentStep,
                    action: action 
                },
                'INFO'
            );
        }
    },
    
    // 🎯 إعداد مستمعي الأحداث
    _setupEventListeners: function() {
        // استماع لأحداث البدء من الأنظمة الأخرى
        document.addEventListener('startWelcomeTour', (event) => {
            this.startTour(event.detail.userId);
        });
        
        // إعادة تعيين الجولة للمستخدم
        document.addEventListener('resetUserTour', (event) => {
            this._resetUserTour(event.detail.userId);
        });
    },
    
    // 🔄 إعادة تعيين جولة المستخدم
    _resetUserTour: function(userId) {
        if (this.userProgress.has(userId)) {
            const userProgress = this.userProgress.get(userId);
            userProgress.tourCompleted = false;
            delete userProgress.completedAt;
            
            this._saveProgressData();
            console.log("🔄 تم إعادة تعيين جولة المستخدم:", userId);
        }
    },
    
    // 📊 الحصول على إحصائيات النظام
    getStatistics: function() {
        const totalUsers = this.userProgress.size;
        const completedUsers = Array.from(this.userProgress.values())
            .filter(progress => progress.tourCompleted).length;
        
        return {
            totalUsers,
            completedUsers,
            completionRate: totalUsers > 0 ? (completedUsers / totalUsers) * 100 : 0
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
    }
};

// 🚀 تصدير النظام إلى النطاق العام
window.WelcomeTourSystem = WelcomeTourSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        WelcomeTourSystem.init();
    }, 1000);
});

console.log("🌟 نظام جولة الترحيب محمل وجاهز للتهيئة");