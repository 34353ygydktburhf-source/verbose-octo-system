/**
 * 🔔 نظام الإشعارات
 * إدارة وعرض الإشعارات للمستخدمين والمشرفين
 */

const NotificationSystem = {
    // أنواع الإشعارات
    notificationTypes: {
        level_up: {
            name: "ترقية مستوى",
            icon: "🎯",
            color: "#8B5CF6",
            priority: "high",
            auto_close: false,
            sound: "level_up",
            vibration: [100, 50, 100]
        },
        achievement_unlocked: {
            name: "إنجاز جديد",
            icon: "🏆",
            color: "#F59E0B",
            priority: "high",
            auto_close: false,
            sound: "achievement",
            vibration: [200, 100, 200]
        },
        reward_earned: {
            name: "مكافأة مكتسبة",
            icon: "🎁",
            color: "#10B981",
            priority: "medium",
            auto_close: true,
            sound: "reward",
            vibration: [100, 100]
        },
        task_completed: {
            name: "مهمة مكتملة",
            icon: "✅",
            color: "#3B82F6",
            priority: "medium",
            auto_close: true,
            sound: "task_complete",
            vibration: [100]
        },
        system_alert: {
            name: "تنبيه نظام",
            icon: "⚠️",
            color: "#EF4444",
            priority: "urgent",
            auto_close: false,
            sound: "alert",
            vibration: [300, 200, 300]
        },
        security_alert: {
            name: "تنبيه أمان",
            icon: "🛡️",
            color: "#DC2626",
            priority: "urgent",
            auto_close: false,
            sound: "security",
            vibration: [400, 200, 400]
        },
        new_message: {
            name: "رسالة جديدة",
            icon: "💬",
            color: "#6B7280",
            priority: "medium",
            auto_close: true,
            sound: "message",
            vibration: [150]
        },
        promotion: {
            name: "عرض ترويجي",
            icon: "🔥",
            color: "#EC4899",
            priority: "low",
            auto_close: true,
            sound: "promotion",
            vibration: [100]
        }
    },

    // حالة النظام
    isInitialized: false,
    notifications: [],
    unreadCount: 0,
    settings: {
        enabled: true,
        sounds: true,
        vibrations: true,
        desktop_notifications: false,
        auto_close_delay: 5000,
        max_notifications: 50
    },

    // قوالب الرسائل
    messageTemplates: {
        level_up: {
            title: "تهانينا! مستوى جديد!",
            message: "لقد وصلت للمستوى {level}! {lord_phrase}",
            lord_phrase: "اللورد: إنجاز رائع! استمر في التقدم! 🚀"
        },
        achievement_unlocked: {
            title: "إنجاز جديد!",
            message: "فزت بإنجاز {achievement}! {lord_phrase}",
            lord_phrase: "اللورد: أنت مذهل! المزيد من الإنجازات في انتظارك! 💫"
        },
        reward_earned: {
            title: "مكافأة جديدة!",
            message: "لقد ربحت {reward}! {lord_phrase}",
            lord_phrase: "اللورد: مبروك! استمتع بمكافأتك! 🎉"
        },
        task_completed: {
            title: "مهمة مكتملة!",
            message: "أكملت مهمة {task} وربحت {points} نقطة! {lord_phrase}",
            lord_phrase: "اللورد: عمل ممتاز! استمر في الإنجاز! ⚡"
        },
        daily_bonus: {
            title: "مكافأة يومية!",
            message: "ستريك {streak} أيام! ربحت {points} نقطة! {lord_phrase}",
            lord_phrase: "اللورد: إلتزام رائع! 🔥"
        }
    },

    /**
     * تهيئة نظام الإشعارات
     */
    init: function() {
        console.log('🔔 تهيئة نظام الإشعارات...');
        
        this.loadNotifications();
        this.loadSettings();
        this.createNotificationContainer();
        this.setupNotificationListeners();
        this.requestNotificationPermission();
        
        this.isInitialized = true;
        console.log('✅ نظام الإشعارات جاهز!');
    },

    /**
     * تحميل الإشعارات المحفوظة
     */
    loadNotifications: function() {
        try {
            const savedNotifications = localStorage.getItem('userNotifications');
            const savedUnreadCount = localStorage.getItem('unreadNotifications');
            
            if (savedNotifications) {
                this.notifications = JSON.parse(savedNotifications);
            }
            
            if (savedUnreadCount) {
                this.unreadCount = parseInt(savedUnreadCount);
            }
            
        } catch (error) {
            console.error('❌ خطأ في تحميل الإشعارات:', error);
            this.notifications = [];
            this.unreadCount = 0;
        }
    },

    /**
     * حفظ الإشعارات
     */
    saveNotifications: function() {
        try {
            // حفظ آخر 100 إشعار فقط
            const notificationsToSave = this.notifications.slice(-100);
            localStorage.setItem('userNotifications', JSON.stringify(notificationsToSave));
            localStorage.setItem('unreadNotifications', this.unreadCount.toString());
        } catch (error) {
            console.error('❌ خطأ في حفظ الإشعارات:', error);
        }
    },

    /**
     * تحميل الإعدادات
     */
    loadSettings: function() {
        try {
            const savedSettings = localStorage.getItem('notificationSettings');
            if (savedSettings) {
                this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
            }
        } catch (error) {
            console.error('❌ خطأ في تحميل إعدادات الإشعارات:', error);
        }
    },

    /**
     * حفظ الإعدادات
     */
    saveSettings: function() {
        try {
            localStorage.setItem('notificationSettings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('❌ خطأ في حفظ إعدادات الإشعارات:', error);
        }
    },

    /**
     * إنشاء حاوية الإشعارات في DOM
     */
    createNotificationContainer: function() {
        // التحقق من وجود الحاوية مسبقاً
        if (document.getElementById('notification-container')) {
            return;
        }

        const container = document.createElement('div');
        container.id = 'notification-container';
        container.className = 'notification-container';
        container.innerHTML = `
            <div class="notification-header">
                <h3>الإشعارات</h3>
                <div class="notification-actions">
                    <button class="mark-all-read" title="تعليم الكل كمقروء">
                        <i class="fas fa-check-double"></i>
                    </button>
                    <button class="clear-all" title="مسح الكل">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button class="settings-btn" title="الإعدادات">
                        <i class="fas fa-cog"></i>
                    </button>
                    <button class="close-notifications" title="إغلاق">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            </div>
            <div class="notification-list"></div>
            <div class="notification-empty">
                <i class="fas fa-bell-slash"></i>
                <p>لا توجد إشعارات جديدة</p>
            </div>
        `;

        document.body.appendChild(container);
        this.setupContainerEvents();
    },

    /**
     * إعداد أحداث حاوية الإشعارات
     */
    setupContainerEvents: function() {
        const container = document.getElementById('notification-container');
        
        container.querySelector('.mark-all-read').addEventListener('click', () => {
            this.markAllAsRead();
        });

        container.querySelector('.clear-all').addEventListener('click', () => {
            this.clearAllNotifications();
        });

        container.querySelector('.settings-btn').addEventListener('click', () => {
            this.showSettingsModal();
        });

        container.querySelector('.close-notifications').addEventListener('click', () => {
            this.hideNotificationContainer();
        });

        // إغلاق بالنقر خارج الحاوية
        document.addEventListener('click', (e) => {
            if (!container.contains(e.target) && !e.target.closest('.notification-bell')) {
                this.hideNotificationContainer();
            }
        });
    },

    /**
     * إعداد مستمعي أحداث الإشعارات
     */
    setupNotificationListeners: function() {
        // أحداث النظام
        document.addEventListener('levelUp', (event) => {
            this.sendLevelUpNotification(event.detail.newLevel, event.detail.levelInfo);
        });

        document.addEventListener('achievementUnlocked', (event) => {
            this.sendAchievementNotification(event.detail.achievement);
        });

        document.addEventListener('rewardClaimed', (event) => {
            this.sendRewardNotification(event.detail.reward);
        });

        document.addEventListener('taskCompleted', (event) => {
            this.sendTaskCompletionNotification(event.detail.task, event.detail.points);
        });

        document.addEventListener('newRewardAvailable', (event) => {
            this.sendNewRewardNotification(event.detail.reward);
        });

        document.addEventListener('security_alert', (event) => {
            this.sendSecurityNotification(event.detail);
        });

        // أحداث من اللورد
        document.addEventListener('lordMessage', (event) => {
            this.sendLordNotification(event.detail);
        });
    },

    /**
     * طلب صلاحية إشعارات المتصفح
     */
    requestNotificationPermission: function() {
        if (!('Notification' in window)) {
            console.log('🚫 هذا المتصفح لا يدعم إشعارات المتصفح');
            return;
        }

        if (Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                this.settings.desktop_notifications = permission === 'granted';
                this.saveSettings();
            });
        }
    },

    /**
     * إرسال إشعار
     */
    sendNotification: function(type, data, options = {}) {
        if (!this.settings.enabled) return;

        const notificationType = this.notificationTypes[type];
        if (!notificationType) {
            console.warn(`نوع إشعار غير معروف: ${type}`);
            return;
        }

        // إنشاء كائن الإشعار
        const notification = {
            id: this.generateNotificationId(),
            type: type,
            title: data.title || this.generateTitle(type, data),
            message: this.generateMessage(type, data),
            icon: notificationType.icon,
            color: notificationType.color,
            priority: notificationType.priority,
            timestamp: new Date().toISOString(),
            read: false,
            data: data,
            options: options
        };

        // إضافة للإشعارات
        this.addNotification(notification);

        // عرض الإشعار
        this.showNotification(notification);

        // تشغيل الصوت والاهتزاز
        this.playNotificationEffects(notificationType);

        // إشعار المتصفح (إذا كان مسموحاً)
        if (this.settings.desktop_notifications && Notification.permission === 'granted') {
            this.showDesktopNotification(notification);
        }

        return notification;
    },

    /**
     * إنشاء معرف فريد للإشعار
     */
    generateNotificationId: function() {
        return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * إنشاء عنوان الإشعار
     */
    generateTitle: function(type, data) {
        const templates = {
            level_up: `ترقية مستوى! ${data.newLevel} 🎉`,
            achievement_unlocked: `إنجاز جديد! ${data.achievement?.title}`,
            reward_earned: `مكافأة مكتسبة! 🎁`,
            task_completed: `مهمة مكتملة! ✅`,
            system_alert: `تنبيه نظام ⚠️`,
            security_alert: `تنبيه أمان 🛡️`
        };

        return templates[type] || "إشعار جديد";
    },

    /**
     * إنشاء رسالة الإشعار
     */
    generateMessage: function(type, data) {
        const template = this.messageTemplates[type];
        if (!template) return data.message || "لديك إشعار جديد";

        let message = template.message;
        
        // استبدال المتغيرات
        message = message.replace(/{(\w+)}/g, (match, key) => {
            return data[key] || match;
        });

        // إضافة رسالة اللورد إذا كانت متوفرة
        if (data.lord_message) {
            message += ` ${data.lord_message}`;
        } else if (template.lord_phrase) {
            message += ` ${template.lord_phrase}`;
        }

        return message;
    },

    /**
     * إضافة إشعار للقائمة
     */
    addNotification: function(notification) {
        this.notifications.unshift(notification);
        this.unreadCount++;

        // الحفاظ على الحد الأقصى للإشعارات
        if (this.notifications.length > this.settings.max_notifications) {
            this.notifications = this.notifications.slice(0, this.settings.max_notifications);
        }

        this.saveNotifications();
        this.updateNotificationBadge();
        this.renderNotificationList();
    },

    /**
     * عرض الإشعار في الواجهة
     */
    showNotification: function(notification) {
        const notificationElement = this.createNotificationElement(notification);
        const container = document.getElementById('notification-container');
        
        if (container) {
            const list = container.querySelector('.notification-list');
            list.insertBefore(notificationElement, list.firstChild);
        }

        // إظهار toast notification
        this.showToastNotification(notification);

        // الإغلاق التلقائي إذا كان مفعلاً
        if (this.notificationTypes[notification.type].auto_close) {
            setTimeout(() => {
                this.removeNotificationElement(notification.id);
            }, this.settings.auto_close_delay);
        }
    },

    /**
     * إنشاء عنصر الإشعار
     */
    createNotificationElement: function(notification) {
        const element = document.createElement('div');
        element.className = `notification-item ${notification.read ? 'read' : 'unread'} priority-${notification.priority}`;
        element.dataset.notificationId = notification.id;
        
        element.innerHTML = `
            <div class="notification-icon" style="background-color: ${notification.color}">
                ${notification.icon}
            </div>
            <div class="notification-content">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-message">${notification.message}</div>
                <div class="notification-time">${this.formatTime(notification.timestamp)}</div>
            </div>
            <div class="notification-actions">
                <button class="mark-read" title="${notification.read ? 'تعليم كمقروء' : 'تعليم كغير مقروء'}">
                    <i class="fas ${notification.read ? 'fa-envelope' : 'fa-envelope-open'}"></i>
                </button>
                <button class="delete-notification" title="حذف">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // إضافة مستمعي الأحداث
        element.querySelector('.mark-read').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleReadStatus(notification.id);
        });

        element.querySelector('.delete-notification').addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeNotification(notification.id);
        });

        element.addEventListener('click', () => {
            this.handleNotificationClick(notification);
        });

        return element;
    },

    /**
     * عرض toast notification
     */
    showToastNotification: function(notification) {
        const toast = document.createElement('div');
        toast.className = `notification-toast priority-${notification.priority}`;
        toast.innerHTML = `
            <div class="toast-icon">${notification.icon}</div>
            <div class="toast-content">
                <div class="toast-title">${notification.title}</div>
                <div class="toast-message">${notification.message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        document.body.appendChild(toast);

        // إضافة مستمعي الأحداث
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toast);
        });

        // الإغلاق التلقائي
        setTimeout(() => {
            this.removeToast(toast);
        }, 5000);

        // إضافة animations
        setTimeout(() => toast.classList.add('show'), 100);
    },

    /**
     * إزالة toast
     */
    removeToast: function(toast) {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    },

    /**
     * تشغيل تأثيرات الإشعار
     */
    playNotificationEffects: function(notificationType) {
        if (this.settings.sounds) {
            this.playNotificationSound(notificationType.sound);
        }

        if (this.settings.vibrations && 'vibrate' in navigator) {
            navigator.vibrate(notificationType.vibration);
        }
    },

    /**
     * تشغيل صوت الإشعار
     */
    playNotificationSound: function(soundType) {
        // في التطبيق الحقيقي، سيتم تشغيل ملفات صوتية
        console.log(`🔊 تشغيل صوت: ${soundType}`);
    },

    /**
     * عرض إشعار المتصفح
     */
    showDesktopNotification: function(notification) {
        if (!('Notification' in window) || Notification.permission !== 'granted') {
            return;
        }

        const desktopNotification = new Notification(notification.title, {
            body: notification.message,
            icon: '/icon.png', // أيقونة التطبيق
            tag: notification.id
        });

        desktopNotification.onclick = () => {
            window.focus();
            this.handleNotificationClick(notification);
            desktopNotification.close();
        };

        // الإغلاق التلقائي بعد 5 ثواني
        setTimeout(() => {
            desktopNotification.close();
        }, 5000);
    },

    /**
     * التعامل مع النقر على الإشعار
     */
    handleNotificationClick: function(notification) {
        // تعليم كمقروء
        this.markAsRead(notification.id);

        // تنفيذ الإجراء المرتبط بالإشعار
        this.executeNotificationAction(notification);

        // إخفاء حاوية الإشعارات
        this.hideNotificationContainer();
    },

    /**
     * تنفيذ إجراء الإشعار
     */
    executeNotificationAction: function(notification) {
        const actions = {
            level_up: () => {
                // الانتقال لصفحة الملف الشخصي
                window.location.href = '/profile.html';
            },
            achievement_unlocked: () => {
                // عرض الإنجازات
                this.showAchievementsModal();
            },
            reward_earned: () => {
                // الانتقال لصفحة المكافآت
                window.location.href = '/tasks-rewards.html';
            },
            task_completed: () => {
                // الانتقال لصفحة المهام
                window.location.href = '/tasks-rewards.html';
            }
        };

        const action = actions[notification.type];
        if (action) {
            action();
        }
    },

    /**
     * إرسال إشعار ترقية المستوى
     */
    sendLevelUpNotification: function(level, levelInfo) {
        return this.sendNotification('level_up', {
            level: level,
            level_name: levelInfo.name,
            rewards: levelInfo.rewards.join(', '),
            lord_message: levelInfo.lord_message
        });
    },

    /**
     * إرسال إشعار الإنجاز
     */
    sendAchievementNotification: function(achievement) {
        return this.sendNotification('achievement_unlocked', {
            achievement: achievement.title,
            points: achievement.points,
            description: achievement.description
        });
    },

    /**
     * إرسال إشعار المكافأة
     */
    sendRewardNotification: function(reward) {
        return this.sendNotification('reward_earned', {
            reward: reward.name,
            value: reward.value,
            type: reward.type
        });
    },

    /**
     * إرسال إشعار إكمال المهمة
     */
    sendTaskCompletionNotification: function(task, points) {
        return this.sendNotification('task_completed', {
            task: task.title,
            points: points
        });
    },

    /**
     * إرسال إشعار مكافأة جديدة
     */
    sendNewRewardNotification: function(reward) {
        return this.sendNotification('reward_earned', {
            reward: reward.name,
            description: reward.description
        });
    },

    /**
     * إرسال إشعار أمان
     */
    sendSecurityNotification: function(event) {
        return this.sendNotification('security_alert', {
            title: 'تنبيه أمان',
            message: `تم اكتشاف نشاط غير عادي: ${event.type}`,
            details: event.details
        });
    },

    /**
     * إرسال إشعار من اللورد
     */
    sendLordNotification: function(messageData) {
        return this.sendNotification('new_message', {
            title: 'رسالة من اللورد',
            message: messageData.content,
            lord_message: messageData.lord_phrase
        });
    },

    /**
     * تعليم إشعار كمقروء
     */
    markAsRead: function(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification && !notification.read) {
            notification.read = true;
            this.unreadCount = Math.max(0, this.unreadCount - 1);
            this.saveNotifications();
            this.updateNotificationBadge();
            this.renderNotificationList();
        }
    },

    /**
     * تبديل حالة القراءة
     */
    toggleReadStatus: function(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = !notification.read;
            this.unreadCount += notification.read ? -1 : 1;
            this.saveNotifications();
            this.updateNotificationBadge();
            this.renderNotificationList();
        }
    },

    /**
     * تعليم الكل كمقروء
     */
    markAllAsRead: function() {
        this.notifications.forEach(notification => {
            notification.read = true;
        });
        this.unreadCount = 0;
        this.saveNotifications();
        this.updateNotificationBadge();
        this.renderNotificationList();
    },

    /**
     * إزالة إشعار
     */
    removeNotification: function(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            if (!notification.read) {
                this.unreadCount--;
            }
            this.notifications = this.notifications.filter(n => n.id !== notificationId);
            this.saveNotifications();
            this.updateNotificationBadge();
            this.renderNotificationList();
            this.removeNotificationElement(notificationId);
        }
    },

    /**
     * إزالة عنصر الإشعار من DOM
     */
    removeNotificationElement: function(notificationId) {
        const element = document.querySelector(`[data-notification-id="${notificationId}"]`);
        if (element) {
            element.classList.add('removing');
            setTimeout(() => {
                if (element.parentNode) {
                    element.parentNode.removeChild(element);
                }
            }, 300);
        }
    },

    /**
     * مسح كل الإشعارات
     */
    clearAllNotifications: function() {
        this.notifications = [];
        this.unreadCount = 0;
        this.saveNotifications();
        this.updateNotificationBadge();
        this.renderNotificationList();
    },

    /**
     * تحديث شارة الإشعارات
     */
    updateNotificationBadge: function() {
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            badge.textContent = this.unreadCount > 99 ? '99+' : this.unreadCount.toString();
            badge.style.display = this.unreadCount > 0 ? 'flex' : 'none';
        }
    },

    /**
     * عرض حاوية الإشعارات
     */
    showNotificationContainer: function() {
        const container = document.getElementById('notification-container');
        if (container) {
            container.classList.add('show');
            this.renderNotificationList();
        }
    },

    /**
     * إخفاء حاوية الإشعارات
     */
    hideNotificationContainer: function() {
        const container = document.getElementById('notification-container');
        if (container) {
            container.classList.remove('show');
        }
    },

    /**
     * عرض قائمة الإشعارات
     */
    renderNotificationList: function() {
        const container = document.getElementById('notification-container');
        if (!container) return;

        const list = container.querySelector('.notification-list');
        const emptyState = container.querySelector('.notification-empty');

        list.innerHTML = '';

        if (this.notifications.length === 0) {
            emptyState.style.display = 'flex';
            return;
        }

        emptyState.style.display = 'none';

        this.notifications.forEach(notification => {
            const element = this.createNotificationElement(notification);
            list.appendChild(element);
        });
    },

    /**
     * تنسيق الوقت
     */
    formatTime: function(timestamp) {
        const now = new Date();
        const notificationTime = new Date(timestamp);
        const diffInMinutes = Math.floor((now - notificationTime) / (1000 * 60));

        if (diffInMinutes < 1) return 'الآن';
        if (diffInMinutes < 60) return `قبل ${diffInMinutes} دقيقة`;
        if (diffInMinutes < 1440) return `قبل ${Math.floor(diffInMinutes / 60)} ساعة`;
        
        return notificationTime.toLocaleDateString('ar-SA');
    },

    /**
     * عرض modal الإعدادات
     */
    showSettingsModal: function() {
        // في التطبيق الحقيقي، سيتم عرض modal للإعدادات
        console.log('⚙️ عرض إعدادات الإشعارات');
        
        const settings = { ...this.settings };
        
        // يمكن تنفيذ واجهة إعدادات كاملة هنا
        const newSettings = {
            sounds: confirm('هل تريد تشغيل أصوات الإشعارات؟'),
            vibrations: confirm('هل تريد تشغيل الاهتزاز؟'),
            desktop_notifications: confirm('هل تريد تفعيل إشعارات المتصفح؟')
        };

        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
    },

    /**
     * الحصول على إحصائيات الإشعارات
     */
    getNotificationStats: function() {
        return {
            total: this.notifications.length,
            unread: this.unreadCount,
            by_type: this.groupNotificationsByType(),
            settings: this.settings
        };
    },

    /**
     * تجميع الإشعارات حسب النوع
     */
    groupNotificationsByType: function() {
        const groups = {};
        this.notifications.forEach(notification => {
            groups[notification.type] = (groups[notification.type] || 0) + 1;
        });
        return groups;
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            isInitialized: this.isInitialized,
            notificationStats: this.getNotificationStats(),
            totalNotifications: this.notifications.length,
            unreadCount: this.unreadCount,
            settings: this.settings
        };
    }
};