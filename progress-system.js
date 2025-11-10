/**
 * 📈 نظام التقدم والمستويات
 * إدارة مستويات المستخدمين وتقدمهم في النظام
 */

const ProgressSystem = {
    // مستويات النظام
    levels: [
        { 
            level: 1, 
            name: "المبتدئ", 
            points_required: 0,
            rewards: ["10 نقاط ترحيبية"],
            color: "#6B7280",
            icon: "fas fa-seedling",
            benefits: ["الوصول الأساسي للمتجر"],
            lord_message: "اللورد: أهلاً بك في عالمنا! بداية رائعة! 🎮",
            next_level_hint: "اجمع 100 نقطة للانتقال للمستوى التالي"
        },
        { 
            level: 2, 
            name: "المقاتل", 
            points_required: 100,
            rewards: ["20 نقطة", "خصم 5%"],
            color: "#10B981",
            icon: "fas fa-shield-alt",
            benefits: ["خصومات حصرية", "مهام إضافية"],
            lord_message: "اللورد: مستوى جديد! مهاراتك تتطور! ⚔️",
            next_level_hint: "اجمع 300 نقطة للانتقال للمستوى التالي"
        },
        { 
            level: 3, 
            name: "البطل", 
            points_required: 300,
            rewards: ["50 نقطة", "خصم 10%"],
            color: "#3B82F6",
            icon: "fas fa-khanda",
            benefits: ["مكافآت دورية", "دعم مسبق"],
            lord_message: "اللورد: أنت الآن بطل حقيقي! 🦸‍♂️",
            next_level_hint: "اجمع 600 نقطة للانتقال للمستوى التالي"
        },
        { 
            level: 4, 
            name: "المحترف", 
            points_required: 600,
            rewards: ["100 نقطة", "خصم 15%"],
            color: "#8B5CF6",
            icon: "fas fa-crown",
            benefits: ["عروض حصرية", "دعم فوري"],
            lord_message: "اللورد: احتراف مذهل! 💫",
            next_level_hint: "اجمع 1000 نقطة للانتقال للمستوى التالي"
        },
        { 
            level: 5, 
            name: "الأسطورة", 
            points_required: 1000,
            rewards: ["200 نقطة", "خصم 20%", "كود مميز"],
            color: "#F59E0B",
            icon: "fas fa-dragon",
            benefits: ["كل المميزات السابقة", "هدية شهرية"],
            lord_message: "اللورد: أسطورة حية! وصلت للقمة! 👑",
            next_level_hint: "أنت في أعلى مستوى!"
        }
    ],

    // حالة النظام
    isInitialized: false,
    userProgress: {
        current_level: 1,
        current_points: 0,
        points_to_next_level: 100,
        progress_percentage: 0,
        next_level: 2,
        achievements_unlocked: 0,
        total_achievements: 0
    },

    // إنجازات خاصة
    specialAchievements: [
        {
            id: "first_level_up",
            title: "الترقية الأولى",
            description: "صل للمستوى الثاني",
            points: 25,
            icon: "fas fa-arrow-up",
            unlocked: false
        },
        {
            id: "half_way",
            title: "منتصف الطريق",
            description: "صل للمستوى الثالث",
            points: 50,
            icon: "fas fa-mountain",
            unlocked: false
        },
        {
            id: "max_level",
            title: "القمة",
            description: "وصلت لأعلى مستوى",
            points: 100,
            icon: "fas fa-flag-checkered",
            unlocked: false
        }
    ],

    /**
     * تهيئة نظام التقدم
     */
    init: function() {
        console.log('📈 تهيئة نظام التقدم...');
        
        this.loadProgressData();
        this.setupProgressListeners();
        this.calculateProgress();
        
        this.isInitialized = true;
        console.log('✅ نظام التقدم جاهز!');
    },

    /**
     * تحميل بيانات التقدم
     */
    loadProgressData: function() {
        try {
            const savedProgress = localStorage.getItem('userProgress');
            const savedAchievements = localStorage.getItem('specialAchievements');
            
            if (savedProgress) {
                this.userProgress = JSON.parse(savedProgress);
            }
            
            if (savedAchievements) {
                this.specialAchievements = JSON.parse(savedAchievements);
            }
            
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات التقدم:', error);
            this.resetProgressData();
        }
    },

    /**
     * حفظ بيانات التقدم
     */
    saveProgressData: function() {
        try {
            localStorage.setItem('userProgress', JSON.stringify(this.userProgress));
            localStorage.setItem('specialAchievements', JSON.stringify(this.specialAchievements));
        } catch (error) {
            console.error('❌ خطأ في حفظ بيانات التقدم:', error);
        }
    },

    /**
     * إعادة تعيين بيانات التقدم
     */
    resetProgressData: function() {
        this.userProgress = {
            current_level: 1,
            current_points: 0,
            points_to_next_level: 100,
            progress_percentage: 0,
            next_level: 2,
            achievements_unlocked: 0,
            total_achievements: this.specialAchievements.length
        };
        this.saveProgressData();
    },

    /**
     * إعداد مستمعي أحداث التقدم
     */
    setupProgressListeners: function() {
        // حدث تحديث النقاط
        document.addEventListener('pointsUpdated', (event) => {
            this.addPoints(event.detail.points - event.detail.oldPoints);
        });

        // حدث إكمال المهمة
        document.addEventListener('taskCompleted', (event) => {
            this.checkAchievements();
        });
    },

    /**
     * إضافة نقاط للمستخدم
     */
    addPoints: function(points) {
        if (points <= 0) return;

        const oldPoints = this.userProgress.current_points;
        const oldLevel = this.userProgress.current_level;

        this.userProgress.current_points += points;
        this.calculateProgress();

        // التحقق من ترقية المستوى
        if (this.userProgress.current_level > oldLevel) {
            this.handleLevelUp(oldLevel, this.userProgress.current_level);
        }

        this.saveProgressData();
        this.emitProgressUpdate();

        console.log(`📈 تم إضافة ${points} نقطة. النقاط الإجمالية: ${this.userProgress.current_points}`);
    },

    /**
     * حساب التقدم الحالي
     */
    calculateProgress: function() {
        const currentLevel = this.calculateLevel(this.userProgress.current_points);
        const nextLevel = currentLevel < this.levels.length ? currentLevel + 1 : currentLevel;
        
        const currentLevelInfo = this.levels.find(l => l.level === currentLevel);
        const nextLevelInfo = this.levels.find(l => l.level === nextLevel);

        this.userProgress.current_level = currentLevel;
        this.userProgress.next_level = nextLevel;
        
        if (nextLevelInfo) {
            const pointsInCurrentLevel = this.userProgress.current_points - currentLevelInfo.points_required;
            const pointsNeededForNextLevel = nextLevelInfo.points_required - currentLevelInfo.points_required;
            
            this.userProgress.points_to_next_level = pointsNeededForNextLevel - pointsInCurrentLevel;
            this.userProgress.progress_percentage = Math.round((pointsInCurrentLevel / pointsNeededForNextLevel) * 100);
        } else {
            // المستخدم في أعلى مستوى
            this.userProgress.points_to_next_level = 0;
            this.userProgress.progress_percentage = 100;
        }

        // تحديث عدد الإنجازات
        this.userProgress.achievements_unlocked = this.specialAchievements.filter(a => a.unlocked).length;
        this.userProgress.total_achievements = this.specialAchievements.length;
    },

    /**
     * حساب المستوى بناءً على النقاط
     */
    calculateLevel: function(points) {
        for (let i = this.levels.length - 1; i >= 0; i--) {
            if (points >= this.levels[i].points_required) {
                return this.levels[i].level;
            }
        }
        return 1;
    },

    /**
     * التعامل مع ترقية المستوى
     */
    handleLevelUp: function(oldLevel, newLevel) {
        const newLevelInfo = this.levels.find(l => l.level === newLevel);
        
        if (!newLevelInfo) return;

        console.log(`🎉 ترقية مستوى! من ${oldLevel} إلى ${newLevel}`);

        // منح مكافآت المستوى
        this.awardLevelRewards(newLevelInfo);

        // إشعار اللورد
        if (window.LordCharacter) {
            LordCharacter.showMessage('level_up', newLevelInfo.lord_message, {
                duration: 7000,
                mood: 'proud',
                actions: ['celebrate']
            });
        }

        // التحقق من الإنجازات الخاصة
        this.checkLevelAchievements(newLevel);

        // إرسال حدث ترقية المستوى
        this.emitLevelUp(oldLevel, newLevel, newLevelInfo);
    },

    /**
     * منح مكافآت المستوى
     */
    awardLevelRewards: function(levelInfo) {
        // منح النقاط من المكافآت
        levelInfo.rewards.forEach(reward => {
            if (reward.includes('نقطة') || reward.includes('نقاط')) {
                const pointsMatch = reward.match(/(\d+)/);
                if (pointsMatch) {
                    const points = parseInt(pointsMatch[1]);
                    if (window.GameStore) {
                        GameStore.addPoints(points, `مكافأة المستوى ${levelInfo.level}`);
                    }
                }
            }
        });

        // تطبيق الخصومات (سيتم تطبيقها عند الشراء)
        this.applyLevelBenefits(levelInfo);
    },

    /**
     * تطبيق مميزات المستوى
     */
    applyLevelBenefits: function(levelInfo) {
        const benefits = {
            level: levelInfo.level,
            benefits: levelInfo.benefits,
            discount: this.calculateLevelDiscount(levelInfo.level),
            unlocked_at: new Date().toISOString()
        };

        // حفظ المميزات في التخزين المحلي
        localStorage.setItem('levelBenefits', JSON.stringify(benefits));
    },

    /**
     * حساب الخصم بناءً على المستوى
     */
    calculateLevelDiscount: function(level) {
        const discounts = {
            1: 0,
            2: 5,
            3: 10,
            4: 15,
            5: 20
        };
        
        return discounts[level] || 0;
    },

    /**
     * التحقق من الإنجازات الخاصة بالمستويات
     */
    checkLevelAchievements: function(level) {
        const achievementsToCheck = [
            { id: "first_level_up", level: 2 },
            { id: "half_way", level: 3 },
            { id: "max_level", level: 5 }
        ];

        achievementsToCheck.forEach(({ id, level: requiredLevel }) => {
            if (level === requiredLevel) {
                this.unlockAchievement(id);
            }
        });
    },

    /**
     * فتح الإنجاز
     */
    unlockAchievement: function(achievementId) {
        const achievement = this.specialAchievements.find(a => a.id === achievementId);
        
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            achievement.unlocked_at = new Date().toISOString();

            // منح نقاط الإنجاز
            if (window.GameStore) {
                GameStore.addPoints(achievement.points, `إنجاز: ${achievement.title}`);
            }

            // إشعار اللورد
            if (window.LordCharacter) {
                LordCharacter.showMessage('achievement', 
                    `اللورد: إنجاز جديد! "${achievement.title}" - ${achievement.description} 🏆`, {
                    duration: 6000,
                    mood: 'excited'
                });
            }

            this.saveProgressData();
            this.emitAchievementUnlocked(achievement);

            console.log(`🏆 تم فتح الإنجاز: ${achievement.title}`);
        }
    },

    /**
     * الحصول على معلومات المستوى الحالي
     */
    getCurrentLevelInfo: function() {
        return this.levels.find(l => l.level === this.userProgress.current_level) || this.levels[0];
    },

    /**
     * الحصول على معلومات المستوى التالي
     */
    getNextLevelInfo: function() {
        const nextLevel = this.userProgress.current_level + 1;
        return this.levels.find(l => l.level === nextLevel) || null;
    },

    /**
     * الحصول على تقدم المستوى الحالي
     */
    getLevelProgress: function() {
        const currentLevelInfo = this.getCurrentLevelInfo();
        const nextLevelInfo = this.getNextLevelInfo();

        if (!nextLevelInfo) {
            return {
                current_level: currentLevelInfo,
                next_level: null,
                is_max_level: true,
                progress: 100
            };
        }

        const pointsInLevel = this.userProgress.current_points - currentLevelInfo.points_required;
        const pointsNeeded = nextLevelInfo.points_required - currentLevelInfo.points_required;
        const progress = Math.round((pointsInLevel / pointsNeeded) * 100);

        return {
            current_level: currentLevelInfo,
            next_level: nextLevelInfo,
            is_max_level: false,
            progress: progress,
            points_in_level: pointsInLevel,
            points_needed: pointsNeeded
        };
    },

    /**
     * الحصول على إحصائيات التقدم
     */
    getProgressStats: function() {
        return {
            ...this.userProgress,
            level_info: this.getCurrentLevelInfo(),
            next_level_info: this.getNextLevelInfo(),
            level_progress: this.getLevelProgress(),
            achievements: this.specialAchievements.filter(a => a.unlocked).length,
            total_achievements: this.specialAchievements.length
        };
    },

    /**
     * إرسال حدث تحديث التقدم
     */
    emitProgressUpdate: function() {
        document.dispatchEvent(new CustomEvent('progressUpdated', {
            detail: this.getProgressStats()
        }));
    },

    /**
     * إرسال حدث ترقية المستوى
     */
    emitLevelUp: function(oldLevel, newLevel, levelInfo) {
        document.dispatchEvent(new CustomEvent('levelUp', {
            detail: {
                oldLevel,
                newLevel,
                levelInfo,
                rewards: levelInfo.rewards,
                benefits: levelInfo.benefits
            }
        }));
    },

    /**
     * إرسال حدث فتح الإنجاز
     */
    emitAchievementUnlocked: function(achievement) {
        document.dispatchEvent(new CustomEvent('achievementUnlocked', {
            detail: {
                achievement,
                points: achievement.points
            }
        }));
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            isInitialized: this.isInitialized,
            userProgress: this.userProgress,
            total_levels: this.levels.length,
            achievements_unlocked: this.specialAchievements.filter(a => a.unlocked).length,
            total_achievements: this.specialAchievements.length
        };
    }
};