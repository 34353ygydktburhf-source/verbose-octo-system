/**
 * 🎯 نظام المهام والتحديات
 * إدارة المهام اليومية، الأسبوعية، والإنجازات
 */

const TaskSystem = {
    // أنواع المهام
    taskTypes: {
        daily: {
            name: "مهام يومية",
            refresh: "كل 24 ساعة",
            max_tasks: 5,
            auto_reset: true,
            reward_multiplier: 1.0,
            lord_message: "اللورد: مهام يومية جديدة بانتظارك! 🌅",
            icon: "fas fa-sun"
        },
        weekly: {
            name: "مهام أسبوعية",
            refresh: "كل أسبوع",
            max_tasks: 10,
            auto_reset: true,
            reward_multiplier: 1.5,
            lord_message: "اللورد: أسبوع جديد، تحديات جديدة! 🗓️",
            icon: "fas fa-calendar-week"
        },
        achievement: {
            name: "إنجازات",
            permanent: true,
            one_time: true,
            progressive: true,
            reward_multiplier: 2.0,
            lord_message: "اللورد: إنجازات دائمة تثبت مهاراتك! 🏆",
            icon: "fas fa-trophy"
        },
        special: {
            name: "مهام خاصة",
            limited_time: true,
            event_based: true,
            reward_multiplier: 3.0,
            lord_message: "اللورد: فرص محدودة بمكافآت استثنائية! 💫",
            icon: "fas fa-star"
        }
    },

    // حالة النظام
    isInitialized: false,
    currentTasks: {
        daily: [],
        weekly: [],
        achievement: [],
        special: []
    },
    completedTasks: {},
    taskStats: {
        total_completed: 0,
        total_points_earned: 0,
        streak: 0,
        last_completion_date: null
    },

    // قوالب المهام
    taskTemplates: {
        daily: [
            {
                id: "daily_login",
                title: "تسجيل الدخول اليومي",
                description: "سجل دخولك اليوم لتحصل على مكافأة",
                points: 10,
                icon: "fas fa-sign-in-alt",
                requirement: "login",
                auto_complete: true,
                lord_complete: "اللورد: بداية رائعة لليوم! 🔥"
            },
            {
                id: "visit_services",
                title: "زيارة قسم الخدمات",
                description: "تصفح قسم الخدمات لاكتشاف العروض الجديدة",
                points: 15,
                icon: "fas fa-gamepad",
                requirement: "page_visit:services",
                lord_complete: "اللورد: خدمات رائعة بانتظارك! 🎮"
            },
            {
                id: "view_offers",
                title: "عرض العروض الخاصة",
                description: "اطلع على العروض الخاصة في المتجر",
                points: 20,
                icon: "fas fa-gift",
                requirement: "view_offers",
                lord_complete: "اللورد: عروض مميزة تنتظر اكتشافك! 🎁"
            }
        ],
        weekly: [
            {
                id: "complete_5_daily",
                title: "إكمال 5 مهام يومية",
                description: "أكمل 5 مهام يومية مختلفة هذا الأسبوع",
                points: 100,
                icon: "fas fa-tasks",
                requirement: "complete_daily:5",
                progress: { current: 0, target: 5 },
                lord_complete: "اللورد: التزام رائع طوال الأسبوع! 📈"
            },
            {
                id: "earn_500_points",
                title: "ربح 500 نقطة",
                description: "اجمع 500 نقطة هذا الأسبوع",
                points: 150,
                icon: "fas fa-coins",
                requirement: "earn_points:500",
                progress: { current: 0, target: 500 },
                lord_complete: "اللورد: إنجاز مالي مذهل! 💰"
            }
        ],
        achievement: [
            {
                id: "first_login",
                title: "الزيارة الأولى",
                description: "سجل دخولك الأول إلى المتجر",
                points: 50,
                icon: "fas fa-baby",
                requirement: "first_login",
                tier: "bronze",
                lord_complete: "اللورد: بداية مشوار الألف ميل! 👶"
            },
            {
                id: "task_master",
                title: "سيد المهام",
                description: "أكمل 50 مهمة مختلفة",
                points: 500,
                icon: "fas fa-crown",
                requirement: "complete_tasks:50",
                progress: { current: 0, target: 50 },
                tier: "gold",
                lord_complete: "اللورد: أنت أسطورة المهام! 👑"
            }
        ]
    },

    /**
     * تهيئة نظام المهام
     */
    init: function() {
        console.log('🎯 تهيئة نظام المهام...');
        
        this.loadTaskData();
        this.generateDailyTasks();
        this.generateWeeklyTasks();
        this.setupTaskListeners();
        this.startTaskMonitoring();
        
        this.isInitialized = true;
        console.log('✅ نظام المهام جاهز!');
    },

    /**
     * تحميل بيانات المهام
     */
    loadTaskData: function() {
        try {
            const savedTasks = localStorage.getItem('taskSystemData');
            const savedStats = localStorage.getItem('taskStats');
            const savedCompleted = localStorage.getItem('completedTasks');
            
            if (savedTasks) {
                this.currentTasks = JSON.parse(savedTasks);
            }
            
            if (savedStats) {
                this.taskStats = JSON.parse(savedStats);
            }
            
            if (savedCompleted) {
                this.completedTasks = JSON.parse(savedCompleted);
            }
            
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات المهام:', error);
            this.resetTaskData();
        }
    },

    /**
     * حفظ بيانات المهام
     */
    saveTaskData: function() {
        try {
            localStorage.setItem('taskSystemData', JSON.stringify(this.currentTasks));
            localStorage.setItem('taskStats', JSON.stringify(this.taskStats));
            localStorage.setItem('completedTasks', JSON.stringify(this.completedTasks));
        } catch (error) {
            console.error('❌ خطأ في حفظ بيانات المهام:', error);
        }
    },

    /**
     * إعادة تعيين بيانات المهام
     */
    resetTaskData: function() {
        this.currentTasks = { daily: [], weekly: [], achievement: [], special: [] };
        this.completedTasks = {};
        this.taskStats = {
            total_completed: 0,
            total_points_earned: 0,
            streak: 0,
            last_completion_date: null
        };
        this.saveTaskData();
    },

    /**
     * إنشاء المهام اليومية
     */
    generateDailyTasks: function() {
        const lastGeneration = localStorage.getItem('lastDailyGeneration');
        const today = new Date().toDateString();
        
        if (lastGeneration !== today) {
            console.log('🔄 إنشاء مهام يومية جديدة...');
            
            this.currentTasks.daily = [];
            const availableTemplates = [...this.taskTemplates.daily];
            
            // اختيار 3 مهام يومية عشوائية
            for (let i = 0; i < 3; i++) {
                if (availableTemplates.length === 0) break;
                
                const randomIndex = Math.floor(Math.random() * availableTemplates.length);
                const taskTemplate = availableTemplates[randomIndex];
                
                const task = {
                    ...taskTemplate,
                    task_id: `daily_${Date.now()}_${i}`,
                    created_at: new Date().toISOString(),
                    expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
                    completed: false,
                    progress: taskTemplate.progress ? { ...taskTemplate.progress } : null
                };
                
                this.currentTasks.daily.push(task);
                availableTemplates.splice(randomIndex, 1);
            }
            
            localStorage.setItem('lastDailyGeneration', today);
            this.saveTaskData();
            
            // إشعار اللورد بالمهام الجديدة
            if (window.LordCharacter) {
                LordCharacter.showMessage('tasks', this.taskTypes.daily.lord_message, {
                    duration: 6000,
                    mood: 'excited'
                });
            }
        }
    },

    /**
     * إنشاء المهام الأسبوعية
     */
    generateWeeklyTasks: function() {
        const lastGeneration = localStorage.getItem('lastWeeklyGeneration');
        const now = new Date();
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const weekKey = startOfWeek.toDateString();
        
        if (lastGeneration !== weekKey) {
            console.log('🔄 إنشاء مهام أسبوعية جديدة...');
            
            this.currentTasks.weekly = [];
            
            // إضافة جميع المهام الأسبوعية المتاحة
            this.taskTemplates.weekly.forEach((template, index) => {
                const task = {
                    ...template,
                    task_id: `weekly_${Date.now()}_${index}`,
                    created_at: new Date().toISOString(),
                    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    completed: false,
                    progress: template.progress ? { ...template.progress } : null
                };
                
                this.currentTasks.weekly.push(task);
            });
            
            localStorage.setItem('lastWeeklyGeneration', weekKey);
            this.saveTaskData();
            
            // إشعار اللورد بالمهام الجديدة
            if (window.LordCharacter) {
                LordCharacter.showMessage('tasks', this.taskTypes.weekly.lord_message, {
                    duration: 6000,
                    mood: 'excited'
                });
            }
        }
    },

    /**
     * إعداد مستمعي أحداث المهام
     */
    setupTaskListeners: function() {
        // حدث تسجيل الدخول
        document.addEventListener('userLoggedIn', (event) => {
            this.checkTaskCompletion('daily_login');
            this.checkTaskCompletion('first_login');
        });

        // حدث زيارة الصفحات
        document.addEventListener('pageVisited', (event) => {
            if (event.detail.page === 'services') {
                this.checkTaskCompletion('visit_services');
            }
        });

        // حدث اكتساب النقاط
        document.addEventListener('pointsUpdated', (event) => {
            if (event.detail.added > 0) {
                this.updateProgressTasks('earn_points', event.detail.added);
            }
        });

        // حدث إكمال المهام
        document.addEventListener('taskCompleted', (event) => {
            this.updateProgressTasks('complete_daily', 1);
        });
    },

    /**
     * بدء مراقبة المهام
     */
    startTaskMonitoring: function() {
        // التحقق من انتهاء صلاحية المهام كل دقيقة
        setInterval(() => {
            this.checkTaskExpiry();
        }, 60000);

        // تجديد المهام اليومية كل ساعة
        setInterval(() => {
            this.generateDailyTasks();
        }, 60 * 60 * 1000);
    },

    /**
     * التحقق من إكمال المهمة
     */
    checkTaskCompletion: function(taskId, data = {}) {
        Object.keys(this.currentTasks).forEach(taskType => {
            this.currentTasks[taskType].forEach(task => {
                if (!task.completed && this.doesTaskMeetRequirement(task, taskId, data)) {
                    this.completeTask(task.task_id, taskType);
                }
            });
        });
    },

    /**
     * التحقق إذا كانت المهمة مستوفية للشرط
     */
    doesTaskMeetRequirement: function(task, action, data) {
        if (!task.requirement) return false;

        const [requirementType, requirementValue] = task.requirement.split(':');

        switch (requirementType) {
            case 'login':
                return action === 'daily_login' || action === 'first_login';
            
            case 'page_visit':
                return action === 'page_visited' && data.page === requirementValue;
            
            case 'view_offers':
                return action === 'view_offers';
            
            case 'complete_daily':
                return action === 'complete_daily';
            
            case 'earn_points':
                return action === 'earn_points';
            
            default:
                return false;
        }
    },

    /**
     * تحديث المهام التقدمية
     */
    updateProgressTasks: function(action, value) {
        Object.keys(this.currentTasks).forEach(taskType => {
            this.currentTasks[taskType].forEach(task => {
                if (!task.completed && task.progress) {
                    const [requirementType] = task.requirement.split(':');
                    
                    if (requirementType === action) {
                        task.progress.current += value;
                        
                        if (task.progress.current >= task.progress.target) {
                            this.completeTask(task.task_id, taskType);
                        } else {
                            this.saveTaskData();
                            this.emitTaskUpdate(task);
                        }
                    }
                }
            });
        });
    },

    /**
     * إكمال المهمة
     */
    completeTask: function(taskId, taskType) {
        const taskIndex = this.currentTasks[taskType].findIndex(t => t.task_id === taskId);
        
        if (taskIndex === -1) return;

        const task = this.currentTasks[taskType][taskIndex];
        task.completed = true;
        task.completed_at = new Date().toISOString();

        // منح المكافأة
        this.awardTaskReward(task, taskType);

        // تحديث الإحصائيات
        this.updateTaskStats(task);

        // حفظ البيانات
        this.saveTaskData();

        // إرسال الأحداث
        this.emitTaskCompleted(task, taskType);

        console.log(`✅ تم إكمال المهمة: ${task.title}`);
    },

    /**
     * منح مكافأة المهمة
     */
    awardTaskReward: function(task, taskType) {
        const points = task.points * (this.taskTypes[taskType]?.reward_multiplier || 1);
        
        if (window.GameStore) {
            GameStore.addPoints(points, `إكمال المهمة: ${task.title}`);
        }

        // إشعار اللورد
        if (window.LordCharacter) {
            const message = task.lord_complete || `اللورد: إنجاز رائع! أكملت "${task.title}" وربحت ${points} نقطة! 🎉`;
            LordCharacter.showMessage('task_complete', message, {
                duration: 6000,
                mood: 'proud'
            });
        }
    },

    /**
     * تحديث إحصائيات المهام
     */
    updateTaskStats: function(task) {
        this.taskStats.total_completed++;
        this.taskStats.total_points_earned += task.points;

        // تحديث streak
        const today = new Date().toDateString();
        if (this.taskStats.last_completion_date !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (this.taskStats.last_completion_date === yesterday.toDateString()) {
                this.taskStats.streak++;
            } else {
                this.taskStats.streak = 1;
            }
            
            this.taskStats.last_completion_date = today;
        }
    },

    /**
     * التحقق من انتهاء صلاحية المهام
     */
    checkTaskExpiry: function() {
        const now = new Date();
        let updated = false;

        Object.keys(this.currentTasks).forEach(taskType => {
            this.currentTasks[taskType] = this.currentTasks[taskType].filter(task => {
                if (task.expires_at && new Date(task.expires_at) < now) {
                    console.log(`⏰ انتهت صلاحية المهمة: ${task.title}`);
                    updated = true;
                    return false;
                }
                return true;
            });
        });

        if (updated) {
            this.saveTaskData();
        }
    },

    /**
     * إنشاء مهمة جديدة
     */
    createTask: function(taskData, taskType = 'special') {
        const task = {
            ...taskData,
            task_id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            created_at: new Date().toISOString(),
            completed: false,
            progress: taskData.progress ? { ...taskData.progress } : null
        };

        if (!this.currentTasks[taskType]) {
            this.currentTasks[taskType] = [];
        }

        this.currentTasks[taskType].push(task);
        this.saveTaskData();
        this.emitTaskUpdate(task);

        return task;
    },

    /**
     * الحصول على المهام المتاحة
     */
    getAvailableTasks: function(taskType = null) {
        if (taskType) {
            return this.currentTasks[taskType] || [];
        }
        
        return {
            daily: this.currentTasks.daily,
            weekly: this.currentTasks.weekly,
            achievement: this.currentTasks.achievement,
            special: this.currentTasks.special
        };
    },

    /**
     * الحصول على تقدم المهام
     */
    getTaskProgress: function() {
        const allTasks = [...this.currentTasks.daily, ...this.currentTasks.weekly, ...this.currentTasks.achievement, ...this.currentTasks.special];
        const completed = allTasks.filter(task => task.completed).length;
        const total = allTasks.length;
        
        return {
            completed,
            total,
            percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
            streak: this.taskStats.streak,
            points_earned: this.taskStats.total_points_earned
        };
    },

    /**
     * إرسال حدث تحديث المهمة
     */
    emitTaskUpdate: function(task) {
        document.dispatchEvent(new CustomEvent('taskUpdated', {
            detail: { task }
        }));
    },

    /**
     * إرسال حدث إكمال المهمة
     */
    emitTaskCompleted: function(task, taskType) {
        document.dispatchEvent(new CustomEvent('taskCompleted', {
            detail: {
                task,
                taskType,
                points: task.points,
                reward_multiplier: this.taskTypes[taskType]?.reward_multiplier || 1
            }
        }));
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            isInitialized: this.isInitialized,
            taskStats: this.taskStats,
            tasksByType: {
                daily: this.currentTasks.daily.length,
                weekly: this.currentTasks.weekly.length,
                achievement: this.currentTasks.achievement.length,
                special: this.currentTasks.special.length
            },
            progress: this.getTaskProgress()
        };
    }
};