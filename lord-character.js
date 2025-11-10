/**
 * 🎭 شخصية اللورد - المساعد الافتراضي
 * تقديم تجربة مستخدم تفاعلية ومحفزة
 */

const LordCharacter = {
    // إعدادات الشخصية
    config: {
        name: "اللورد",
        title: "قائد عالم الألعاب",
        theme_color: "#8B5CF6",
        avatar: "images/lord-avatar/lord-character.png",
        default_avatar: "👑",
        animation_speed: 300,
        message_timeout: 5000
    },
    
    // شخصية اللورد
    personality: {
        tone: "ودود، محفز، خبير",
        style: "ملهم ومشجع",
        mood: "positive", // positive, neutral, excited, proud
        signature_phrases: [
            "أهلاً بك في عالم الأبطال! 🎮",
            "مستعد للمغامرة؟ ⚔️",
            "إنجاز رائع! تستحق التقدير! 🌟",
            "أنت تستحق الأفضل! 💫",
            "استمر في التقدم! 🚀",
            "مذهل! مهاراتك تتطور بسرعة! 💎",
            "أنت تبني إرثاً من الإنجازات! 🏆"
        ]
    },
    
    // أماكن الظهور
    appearances: {
        welcome_tour: true,
        notifications: true,
        level_ups: true,
        achievements: true,
        special_offers: true,
        error_messages: true,
        task_completions: true,
        reward_claims: true,
        login_welcome: true,
        daily_checkin: true
    },
    
    // حالة النظام
    isInitialized: false,
    currentMessage: null,
    messageQueue: [],
    isSpeaking: false,
    
    /**
     * تهيئة شخصية اللورد
     */
    init: function() {
        console.log('🎭 تهيئة شخصية اللورد...');
        
        this.createLordElement();
        this.setupEventListeners();
        this.loadLordPreferences();
        
        this.isInitialized = true;
        console.log('✅ شخصية اللورد جاهزة!');
    },
    
    /**
     * إنشاء عنصر اللورد في DOM
     */
    createLordElement: function() {
        // التحقق من وجود العنصر مسبقاً
        if (document.getElementById('lord-character')) {
            return;
        }
        
        const lordContainer = document.createElement('div');
        lordContainer.id = 'lord-character';
        lordContainer.className = 'lord-character hidden';
        lordContainer.innerHTML = `
            <div class="lord-avatar">
                <img src="${this.config.avatar}" alt="${this.config.name}" 
                     onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMzIiIGZpbGw9IiM4QjVDRjYiLz4KPGNpcmNsZSBjeD0iMzIiIGN5PSIyNCIgcj0iOCIgZmlsbD0id2hpdGUiLz4KPHBhdGggZD0iTTQyIDQ0QzQyIDM4LjQ3NzIgMzcuNTIyOCAzNCAzMiAzNEMyNi40NzcyIDM0IDIyIDM4LjQ3NzIgMjIgNDQiIGZpbGw9IndoaXRlIi8+Cjwvc3ZnPgo='">
                <div class="lord-status-indicator"></div>
            </div>
            <div class="lord-message-container">
                <div class="lord-message-bubble">
                    <div class="lord-message-content"></div>
                    <div class="lord-message-actions"></div>
                </div>
                <div class="lord-title">${this.config.title}</div>
            </div>
            <button class="lord-close-btn" aria-label="إغلاق">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        document.body.appendChild(lordContainer);
        
        // إضافة مستمعي الأحداث للعنصر
        this.setupLordElementEvents();
    },
    
    /**
     * إعداد أحداث عنصر اللورد
     */
    setupLordElementEvents: function() {
        const lordElement = document.getElementById('lord-character');
        const closeBtn = lordElement.querySelector('.lord-close-btn');
        const avatar = lordElement.querySelector('.lord-avatar');
        
        closeBtn.addEventListener('click', () => {
            this.hide();
        });
        
        avatar.addEventListener('click', () => {
            this.showRandomEncouragement();
        });
        
        // إغلاق بالنقر خارج النافذة
        document.addEventListener('click', (e) => {
            if (!lordElement.contains(e.target) && !lordElement.classList.contains('hidden')) {
                this.hide();
            }
        });
    },
    
    /**
     * إعداد مستمعي الأحداث للنظام
     */
    setupEventListeners: function() {
        // أحداث الترحيب
        document.addEventListener('userLoggedIn', (event) => {
            if (this.appearances.login_welcome) {
                setTimeout(() => {
                    this.showWelcomeMessage(event.detail.user.username);
                }, 1000);
            }
        });
        
        // أحداث التقدم
        document.addEventListener('levelUp', (event) => {
            if (this.appearances.level_ups) {
                this.showLevelUpMessage(event.detail.level, event.detail.oldLevel);
            }
        });
        
        document.addEventListener('pointsUpdated', (event) => {
            if (event.detail.added > 50 && this.appearances.achievements) {
                this.showPointsMessage(event.detail.added, event.detail.reason);
            }
        });
        
        // أحداث المهام
        document.addEventListener('taskCompleted', (event) => {
            if (this.appearances.task_completions) {
                this.showTaskCompletionMessage(event.detail.task, event.detail.reward);
            }
        });
        
        document.addEventListener('rewardClaimed', (event) => {
            if (this.appearances.reward_claims) {
                this.showRewardMessage(event.detail.reward);
            }
        });
        
        // أحداث الأخطاء
        document.addEventListener('errorOccurred', (event) => {
            if (this.appearances.error_messages) {
                this.showErrorMessage(event.detail.error, event.detail.solution);
            }
        });
        
        // أحداث النظام
        document.addEventListener('systemNotification', (event) => {
            if (this.appearances.notifications) {
                this.showSystemMessage(event.detail.title, event.detail.message);
            }
        });
    },
    
    /**
     * عرض رسالة ترحيب
     */
    showWelcomeMessage: function(username) {
        const phrases = [
            `أهلاً بعودتك، ${username}! 🌟 اشتقنا لإنجازاتك!`,
            `مرحباً ${username}! 🎮 عالم الألعاب ينتظر بطلًا مثلك!`,
            `سعيد برؤيتك ${username}! ⚔️ مستعد لتحديات جديدة؟`
        ];
        
        const randomPhrase = phrases[Math.floor(Math.random() * phrases.length)];
        this.showMessage('welcome', randomPhrase, {
            duration: 6000,
            mood: 'excited'
        });
    },
    
    /**
     * عرض رسالة ترقية مستوى
     */
    showLevelUpMessage: function(newLevel, oldLevel) {
        const levelMessages = {
            2: `🎯 مبروك! انتقلت من مبتدئ إلى مقاتل! مهاراتك تتطور!`,
            3: `⚔️ رائع! الآن أنت بطل حقيقي! استمر في التقدم!`,
            4: `💫 إنجاز مذهل! وصلت إلى مستوى المحترفين!`,
            5: `👑 أسطورة! أنت الآن في القمة! هذا يستحق الاحتفال!`
        };
        
        const message = levelMessages[newLevel] || 
                       `🎉 تهانينا! انتقلت من المستوى ${oldLevel} إلى ${newLevel}! استمر في التقدم!`;
        
        this.showMessage('level_up', message, {
            duration: 7000,
            mood: 'proud',
            actions: ['celebrate']
        });
    },
    
    /**
     * عرض رسالة النقاط
     */
    showPointsMessage: function(points, reason) {
        const messages = [
            `🎁 ${points} نقطة جديدة! ${reason || 'إنجاز رائع!'}`,
            `💎 مبروك! ربحت ${points} نقطة! استمر في التميز!`,
            `🌟 ${points} نقطة تضاف إلى رصيدك! أنت مذهل!`
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        this.showMessage('points', randomMessage, {
            duration: 5000,
            mood: 'positive'
        });
    },
    
    /**
     * عرض رسالة إكمال المهمة
     */
    showTaskCompletionMessage: function(task, reward) {
        const message = `✅ مهمة مكتملة: "${task}"! ربحت ${reward}!
                       <br><small>استمر في إكمال المهام لتربح المزيد!</small>`;
        
        this.showMessage('task', message, {
            duration: 6000,
            mood: 'positive'
        });
    },
    
    /**
     * عرض رسالة المكافأة
     */
    showRewardMessage: function(reward) {
        const message = `🎊 مبروك المكافأة! ${reward}
                       <br><small>استمتع بمكافأتك! أنت تستحق الأفضل!</small>`;
        
        this.showMessage('reward', message, {
            duration: 6000,
            mood: 'excited',
            actions: ['celebrate']
        });
    },
    
    /**
     * عرض رسالة خطأ
     */
    showErrorMessage: function(error, solution) {
        const message = `⚠️ ${error}
                       ${solution ? `<br><small>💡 الحل: ${solution}</small>` : ''}`;
        
        this.showMessage('error', message, {
            duration: 8000,
            mood: 'neutral',
            type: 'error'
        });
    },
    
    /**
     * عرض رسالة نظام
     */
    showSystemMessage: function(title, message) {
        const fullMessage = `<strong>${title}</strong><br>${message}`;
        this.showMessage('system', fullMessage, {
            duration: 6000,
            mood: 'neutral'
        });
    },
    
    /**
     * عرض رسالة عشوائية تشجيعية
     */
    showRandomEncouragement: function() {
        const randomPhrase = this.personality.signature_phrases[
            Math.floor(Math.random() * this.personality.signature_phrases.length)
        ];
        
        this.showMessage('encouragement', randomPhrase, {
            duration: 4000,
            mood: 'positive'
        });
    },
    
    /**
     * العرض الرئيسي للرسائل
     */
    showMessage: function(type, content, options = {}) {
        const {
            duration = this.config.message_timeout,
            mood = 'positive',
            actions = [],
            priority = 'normal'
        } = options;
        
        // إضافة الرسالة إلى الطابور مع الأولوية
        const message = {
            type,
            content,
            duration,
            mood,
            actions,
            priority,
            timestamp: Date.now()
        };
        
        this.addToQueue(message);
        this.processQueue();
    },
    
    /**
     * إضافة رسالة إلى طابور العرض
     */
    addToQueue: function(message) {
        this.messageQueue.push(message);
        
        // ترتيب الطابور حسب الأولوية
        this.messageQueue.sort((a, b) => {
            const priorityOrder = { high: 3, normal: 2, low: 1 };
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        });
    },
    
    /**
     * معالجة طابور الرسائل
     */
    processQueue: function() {
        if (this.isSpeaking || this.messageQueue.length === 0) {
            return;
        }
        
        this.isSpeaking = true;
        const message = this.messageQueue.shift();
        this.displayMessage(message);
        
        // معالجة الرسالة التالية بعد انتهاء هذه
        setTimeout(() => {
            this.isSpeaking = false;
            this.hide();
            
            // معالجة الرسالة التالية بعد فترة راحة
            setTimeout(() => {
                this.processQueue();
            }, 1000);
        }, message.duration);
    },
    
    /**
     * عرض الرسالة على الشاشة
     */
    displayMessage: function(message) {
        const lordElement = document.getElementById('lord-character');
        const messageContent = lordElement.querySelector('.lord-message-content');
        const messageActions = lordElement.querySelector('.lord-message-actions');
        const statusIndicator = lordElement.querySelector('.lord-status-indicator');
        
        // تحديث المحتوى
        messageContent.innerHTML = message.content;
        
        // تحديث الحالة المزاجية
        lordElement.className = `lord-character visible mood-${message.mood} type-${message.type}`;
        
        // تحديث لون مؤشر الحالة
        const moodColors = {
            positive: '#10B981',
            excited: '#F59E0B',
            proud: '#8B5CF6',
            neutral: '#6B7280',
            error: '#EF4444'
        };
        
        statusIndicator.style.backgroundColor = moodColors[message.mood] || moodColors.positive;
        
        // إعداد الإجراءات
        messageActions.innerHTML = '';
        if (message.actions.includes('celebrate')) {
            this.addCelebrationAnimation();
        }
        
        // تسجيل النشاط
        this.logLordActivity(message);
    },
    
    /**
     * إخفاء شخصية اللورد
     */
    hide: function() {
        const lordElement = document.getElementById('lord-character');
        if (lordElement) {
            lordElement.classList.add('hidden');
        }
    },
    
    /**
     * إضافة تأثيرات الاحتفال
     */
    addCelebrationAnimation: function() {
        const lordElement = document.getElementById('lord-character');
        
        // تأثيرات CSS animation
        lordElement.classList.add('celebrating');
        
        setTimeout(() => {
            lordElement.classList.remove('celebrating');
        }, 2000);
    },
    
    /**
     * تسجيل نشاط اللورد
     */
    logLordActivity: function(message) {
        const activity = {
            type: message.type,
            mood: message.mood,
            timestamp: message.timestamp,
            content: message.content.substring(0, 100) // حفظ جزء من المحتوى
        };
        
        // حفظ في localStorage للإحصائيات
        const logs = JSON.parse(localStorage.getItem('lordActivityLogs') || '[]');
        logs.push(activity);
        
        // حفظ آخر 100 نشاط فقط
        if (logs.length > 100) {
            logs.splice(0, logs.length - 100);
        }
        
        localStorage.setItem('lordActivityLogs', JSON.stringify(logs));
    },
    
    /**
     * تحميل تفضيلات اللورد
     */
    loadLordPreferences: function() {
        try {
            const savedPrefs = localStorage.getItem('lordPreferences');
            if (savedPrefs) {
                const prefs = JSON.parse(savedPrefs);
                this.appearances = { ...this.appearances, ...prefs.appearances };
            }
        } catch (error) {
            console.error('❌ خطأ في تحميل تفضيلات اللورد:', error);
        }
    },
    
    /**
     * حفظ تفضيلات اللورد
     */
    saveLordPreferences: function() {
        try {
            const prefs = {
                appearances: this.appearances,
                config: this.config
            };
            localStorage.setItem('lordPreferences', JSON.stringify(prefs));
        } catch (error) {
            console.error('❌ خطأ في حفظ تفضيلات اللورد:', error);
        }
    },
    
    /**
     * الحصول على إحصائيات اللورد
     */
    getLordStats: function() {
        const logs = JSON.parse(localStorage.getItem('lordActivityLogs') || '[]');
        
        return {
            totalMessages: logs.length,
            messagesByType: this.countMessagesByType(logs),
            recentActivity: logs.slice(-10),
            preferences: this.appearances,
            isActive: this.isInitialized
        };
    },
    
    /**
     * عد الرسائل حسب النوع
     */
    countMessagesByType: function(logs) {
        const count = {};
        logs.forEach(log => {
            count[log.type] = (count[log.type] || 0) + 1;
        });
        return count;
    },
    
    /**
     * تحديث إعدادات الظهور
     */
    updateAppearances: function(newAppearances) {
        this.appearances = { ...this.appearances, ...newAppearances };
        this.saveLordPreferences();
    }
};