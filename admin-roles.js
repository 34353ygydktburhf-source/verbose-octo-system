/**
 * 👑 نظام الصلاحيات والمشرفين
 * إدارة الصلاحيات المتعددة المستويات للمشرفين
 */

const AdminRoles = {
    // مستويات الصلاحيات
    roles: {
        superAdmin: {
            name: "المشرف العام",
            level: 100,
            color: "#DC2626",
            icon: "fas fa-crown",
            description: "صلاحيات كاملة على النظام",
            
            // إدارة المشرفين
            permissions: {
                // إدارة المشرفين
                create_admin_invitations: true,
                suspend_any_admin: true,
                view_all_admin_activities: true,
                modify_admin_permissions: true,
                delete_admin_accounts: true,
                
                // الموافقات
                approve_gift_codes: true,
                approve_major_changes: true,
                approve_special_offers: true,
                approve_tasks_rewards: true,
                approve_price_changes: true,
                override_any_approval: true,
                
                // النظام
                modify_system_settings: true,
                access_security_dashboard: true,
                backup_restore_system: true,
                view_system_logs: true,
                manage_database: true,
                
                // المحتوى
                publish_news: true,
                update_prices: true,
                add_games: true,
                manage_services: true,
                delete_any_content: true,
                
                // المستخدمين
                ban_users: true,
                delete_comments: true,
                moderate_content: true,
                view_user_analytics: true,
                reset_user_passwords: true,
                
                // الأكواد
                create_gift_codes: true,
                view_code_usage: true,
                generate_reports: true
            }
        },
        
        admin: {
            name: "مشرف",
            level: 50,
            color: "#8B5CF6",
            icon: "fas fa-user-shield",
            description: "صلاحيات إدارية متقدمة",
            
            permissions: {
                // إدارة المشرفين
                create_admin_invitations: false,
                suspend_any_admin: false,
                view_all_admin_activities: false,
                modify_admin_permissions: false,
                delete_admin_accounts: false,
                
                // الموافقات
                approve_gift_codes: true,
                approve_major_changes: false,
                approve_special_offers: true,
                approve_tasks_rewards: true,
                approve_price_changes: true,
                override_any_approval: false,
                
                // النظام
                modify_system_settings: false,
                access_security_dashboard: true,
                backup_restore_system: false,
                view_system_logs: true,
                manage_database: false,
                
                // المحتوى
                publish_news: true,
                update_prices: true,
                add_games: true,
                manage_services: true,
                delete_any_content: true,
                
                // المستخدمين
                ban_users: true,
                delete_comments: true,
                moderate_content: true,
                view_user_analytics: true,
                reset_user_passwords: true,
                
                // الأكواد
                create_gift_codes: true,
                view_code_usage: true,
                generate_reports: true
            }
        },
        
        moderator: {
            name: "مراقب",
            level: 30,
            color: "#3B82F6",
            icon: "fas fa-user-check",
            description: "صلاحيات مراقبة المحتوى والمستخدمين",
            
            permissions: {
                // إدارة المشرفين
                create_admin_invitations: false,
                suspend_any_admin: false,
                view_all_admin_activities: false,
                modify_admin_permissions: false,
                delete_admin_accounts: false,
                
                // الموافقات
                approve_gift_codes: false,
                approve_major_changes: false,
                approve_special_offers: false,
                approve_tasks_rewards: false,
                approve_price_changes: false,
                override_any_approval: false,
                
                // النظام
                modify_system_settings: false,
                access_security_dashboard: false,
                backup_restore_system: false,
                view_system_logs: false,
                manage_database: false,
                
                // المحتوى
                publish_news: false,
                update_prices: false,
                add_games: false,
                manage_services: false,
                delete_any_content: true,
                
                // المستخدمين
                ban_users: true,
                delete_comments: true,
                moderate_content: true,
                view_user_analytics: true,
                reset_user_passwords: false,
                
                // الأكواد
                create_gift_codes: false,
                view_code_usage: false,
                generate_reports: true
            }
        },
        
        support: {
            name: "دعم فني",
            level: 20,
            color: "#10B981",
            icon: "fas fa-headset",
            description: "صلاحيات الدعم الفني وخدمة العملاء",
            
            permissions: {
                // إدارة المشرفين
                create_admin_invitations: false,
                suspend_any_admin: false,
                view_all_admin_activities: false,
                modify_admin_permissions: false,
                delete_admin_accounts: false,
                
                // الموافقات
                approve_gift_codes: false,
                approve_major_changes: false,
                approve_special_offers: false,
                approve_tasks_rewards: false,
                approve_price_changes: false,
                override_any_approval: false,
                
                // النظام
                modify_system_settings: false,
                access_security_dashboard: false,
                backup_restore_system: false,
                view_system_logs: false,
                manage_database: false,
                
                // المحتوى
                publish_news: false,
                update_prices: false,
                add_games: false,
                manage_services: false,
                delete_any_content: false,
                
                // المستخدمين
                ban_users: false,
                delete_comments: false,
                moderate_content: false,
                view_user_analytics: true,
                reset_user_passwords: true,
                
                // الأكواد
                create_gift_codes: false,
                view_code_usage: false,
                generate_reports: false
            }
        }
    },

    // حالة النظام
    isInitialized: false,
    currentAdmin: null,
    adminUsers: [],
    adminActivities: [],
    pendingInvitations: [],

    // إعدادات النظام
    settings: {
        max_login_attempts: 5,
        session_timeout: 2 * 60 * 60 * 1000, // ساعتين
        activity_log_retention: 30, // يوم
        require_2fa: true,
        auto_logout_inactive: true
    },

    /**
     * تهيئة نظام الصلاحيات
     */
    init: function() {
        console.log('👑 تهيئة نظام الصلاحيات...');
        
        this.loadAdminData();
        this.loadAdminUsers();
        this.setupAdminListeners();
        this.startSessionMonitoring();
        
        this.isInitialized = true;
        console.log('✅ نظام الصلاحيات جاهز!');
    },

    /**
     * تحميل بيانات المشرفين
     */
    loadAdminData: function() {
        try {
            const savedAdmins = localStorage.getItem('adminUsers');
            const savedActivities = localStorage.getItem('adminActivities');
            const savedInvitations = localStorage.getItem('pendingInvitations');
            
            if (savedAdmins) {
                this.adminUsers = JSON.parse(savedAdmins);
            }
            
            if (savedActivities) {
                this.adminActivities = JSON.parse(savedActivities);
            }
            
            if (savedInvitations) {
                this.pendingInvitations = JSON.parse(savedInvitations);
            }
            
            // تحميل المشرف الحالي من الجلسة
            const currentAdminSession = localStorage.getItem('currentAdmin');
            if (currentAdminSession) {
                this.currentAdmin = JSON.parse(currentAdminSession);
            }
            
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات المشرفين:', error);
            this.resetAdminData();
        }
    },

    /**
     * حفظ بيانات المشرفين
     */
    saveAdminData: function() {
        try {
            localStorage.setItem('adminUsers', JSON.stringify(this.adminUsers));
            localStorage.setItem('adminActivities', JSON.stringify(this.adminActivities));
            localStorage.setItem('pendingInvitations', JSON.stringify(this.pendingInvitations));
            
            if (this.currentAdmin) {
                localStorage.setItem('currentAdmin', JSON.stringify(this.currentAdmin));
            }
        } catch (error) {
            console.error('❌ خطأ في حفظ بيانات المشرفين:', error);
        }
    },

    /**
     * إعادة تعيين بيانات المشرفين
     */
    resetAdminData: function() {
        this.adminUsers = [];
        this.adminActivities = [];
        this.pendingInvitations = [];
        this.currentAdmin = null;
        this.saveAdminData();
    },

    /**
     * تحميل مستخدمي المشرفين الافتراضيين
     */
    loadAdminUsers: function() {
        if (this.adminUsers.length === 0) {
            // إضافة مشرفين افتراضيين للتجربة
            this.adminUsers = [
                {
                    id: "admin_1",
                    username: "superadmin",
                    email: "super@admin.com",
                    role: "superAdmin",
                    status: "active",
                    created_at: new Date().toISOString(),
                    last_login: null,
                    permissions: this.roles.superAdmin.permissions,
                    two_factor_enabled: true,
                    login_attempts: 0,
                    is_online: false
                },
                {
                    id: "admin_2",
                    username: "admin",
                    email: "admin@admin.com",
                    role: "admin",
                    status: "active",
                    created_at: new Date().toISOString(),
                    last_login: null,
                    permissions: this.roles.admin.permissions,
                    two_factor_enabled: false,
                    login_attempts: 0,
                    is_online: false
                }
            ];
            this.saveAdminData();
        }
    },

    /**
     * إعداد مستمعي أحداث المشرفين
     */
    setupAdminListeners: function() {
        // مراقبة أنشطة النظام
        document.addEventListener('security_alert', (event) => {
            this.logAdminActivity('security_alert', event.detail);
        });

        document.addEventListener('userLoggedIn', (event) => {
            if (event.detail.user.role === 'admin' || event.detail.user.role === 'superadmin') {
                this.handleAdminLogin(event.detail.user);
            }
        });

        document.addEventListener('taskCompleted', (event) => {
            this.logAdminActivity('task_completed', {
                task: event.detail.task.title,
                user: window.GameStore?.currentUser?.username
            });
        });

        document.addEventListener('rewardClaimed', (event) => {
            this.logAdminActivity('reward_claimed', {
                reward: event.detail.reward.name,
                user: window.GameStore?.currentUser?.username
            });
        });
    },

    /**
     * بدء مراقبة الجلسات
     */
    startSessionMonitoring: function() {
        setInterval(() => {
            this.checkAdminSessions();
            this.cleanupOldActivities();
        }, 60 * 1000); // كل دقيقة
    },

    /**
     * تسجيل دخول المشرف
     */
    adminLogin: function(username, password, twoFactorCode = null) {
        // البحث عن المشرف
        const admin = this.adminUsers.find(a => 
            a.username === username && a.status === 'active'
        );

        if (!admin) {
            this.logSecurityEvent('login_failed', { username, reason: 'admin_not_found' });
            return { success: false, message: 'المشرف غير موجود أو غير مفعل' };
        }

        // التحقق من محاولات الدخول
        if (admin.login_attempts >= this.settings.max_login_attempts) {
            this.logSecurityEvent('login_blocked', { username, attempts: admin.login_attempts });
            return { success: false, message: 'تم تجاوز عدد المحاولات المسموح بها' };
        }

        // التحقق من كلمة المرور (في البيئة الحقيقية ستكون مشفرة)
        if (password !== "admin123") { // كلمة مرور افتراضية للتجربة
            admin.login_attempts++;
            this.saveAdminData();
            
            this.logSecurityEvent('login_failed', { username, reason: 'invalid_password' });
            return { success: false, message: 'كلمة المرور غير صحيحة' };
        }

        // التحقق من المصادقة الثنائية إذا كانت مفعلة
        if (admin.two_factor_enabled && !this.verifyTwoFactor(twoFactorCode)) {
            this.logSecurityEvent('2fa_failed', { username });
            return { success: false, message: 'كود المصادقة الثنائية غير صحيح' };
        }

        // تسجيل الدخول الناجح
        return this.handleSuccessfulAdminLogin(admin);
    },

    /**
     * التعامل مع تسجيل الدخول الناجح
     */
    handleSuccessfulAdminLogin: function(admin) {
        // إعادة تعيين محاولات الدخول
        admin.login_attempts = 0;
        admin.last_login = new Date().toISOString();
        admin.is_online = true;

        this.currentAdmin = admin;
        this.saveAdminData();

        // تسجيل النشاط
        this.logAdminActivity('login_success', {
            admin: admin.username,
            role: admin.role,
            ip: 'local' // في البيئة الحقيقية سيتم الحصول على IP حقيقي
        });

        // إرسال إشعار
        this.sendAdminNotification('login', `تم تسجيل دخول المشرف: ${admin.username}`);

        console.log(`✅ تم تسجيل دخول المشرف: ${admin.username} (${admin.role})`);
        
        return {
            success: true,
            admin: admin,
            message: 'تم تسجيل الدخول بنجاح'
        };
    },

    /**
     * تسجيل خروج المشرف
     */
    adminLogout: function() {
        if (!this.currentAdmin) return;

        const admin = this.currentAdmin;
        admin.is_online = false;

        // تسجيل النشاط
        this.logAdminActivity('logout', {
            admin: admin.username,
            role: admin.role
        });

        this.currentAdmin = null;
        localStorage.removeItem('currentAdmin');
        this.saveAdminData();

        console.log(`👋 تم تسجيل خروج المشرف: ${admin.username}`);
        
        return { success: true, message: 'تم تسجيل الخروج بنجاح' };
    },

    /**
     * التحقق من المصادقة الثنائية
     */
    verifyTwoFactor: function(code) {
        // في البيئة الحقيقية، سيتم التحقق من كود 2FA الحقيقي
        // هذا لل演示 فقط
        return code === "123456" || code === null; // كود افتراضي للتجربة
    },

    /**
     * إنشاء دعوة مشرف جديد
     */
    createAdminInvitation: function(inviteData, invitedBy) {
        if (!this.hasPermission('create_admin_invitations')) {
            throw new Error('ليس لديك صلاحية إنشاء دعوات مشرفين');
        }

        const invitation = {
            id: this.generateInvitationId(),
            email: inviteData.email,
            role: inviteData.role,
            permissions: this.roles[inviteData.role]?.permissions || {},
            invited_by: invitedBy,
            invited_at: new Date().toISOString(),
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 أيام
            status: 'pending',
            token: this.generateInvitationToken()
        };

        this.pendingInvitations.push(invitation);
        this.saveAdminData();

        // تسجيل النشاط
        this.logAdminActivity('invitation_created', {
            invited_by: invitedBy,
            invitee_email: inviteData.email,
            role: inviteData.role
        });

        // إرسال الدعوة بالبريد (في البيئة الحقيقية)
        this.sendInvitationEmail(invitation);

        console.log(`📧 تم إنشاء دعوة مشرف جديد: ${inviteData.email} (${inviteData.role})`);
        
        return invitation;
    },

    /**
     * إنشاء معرف دعوة فريد
     */
    generateInvitationId: function() {
        return `invite_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * إنشاء توكن دعوة
     */
    generateInvitationToken: function() {
        return Math.random().toString(36).substr(2, 16) + Date.now().toString(36);
    },

    /**
     * إرسال دعوة بالبريد
     */
    sendInvitationEmail: function(invitation) {
        // في البيئة الحقيقية، سيتم إرسال بريد إلكتروني حقيقي
        console.log(`📨 إرسال دعوة إلى: ${invitation.email}`);
        console.log(`🔗 رابط التسجيل: /admin/register.html?token=${invitation.token}`);
        
        // يمكن إضافة تكامل مع خدمة البريد هنا
    },

    /**
     * قبول دعوة المشرف
     */
    acceptAdminInvitation: function(token, userData) {
        const invitation = this.pendingInvitations.find(inv => 
            inv.token === token && inv.status === 'pending'
        );

        if (!invitation) {
            throw new Error('الدعوة غير موجودة أو منتهية الصلاحية');
        }

        if (new Date(invitation.expires_at) < new Date()) {
            throw new Error('الدعوة منتهية الصلاحية');
        }

        // إنشاء حساب المشرف الجديد
        const newAdmin = {
            id: `admin_${Date.now()}`,
            username: userData.username,
            email: invitation.email,
            role: invitation.role,
            status: 'active',
            created_at: new Date().toISOString(),
            last_login: null,
            permissions: invitation.permissions,
            two_factor_enabled: false,
            login_attempts: 0,
            is_online: false
        };

        this.adminUsers.push(newAdmin);
        
        // تحديث حالة الدعوة
        invitation.status = 'accepted';
        invitation.accepted_at = new Date().toISOString();
        invitation.accepted_by = userData.username;

        this.saveAdminData();

        // تسجيل النشاط
        this.logAdminActivity('invitation_accepted', {
            admin: userData.username,
            role: invitation.role,
            invited_by: invitation.invited_by
        });

        console.log(`✅ تم قبول دعوة المشرف: ${userData.username} (${invitation.role})`);
        
        return newAdmin;
    },

    /**
     * تعليق مشرف
     */
    suspendAdmin: function(adminId, reason, suspendedBy) {
        if (!this.hasPermission('suspend_any_admin')) {
            throw new Error('ليس لديك صلاحية تعليق المشرفين');
        }

        const admin = this.adminUsers.find(a => a.id === adminId);
        if (!admin) {
            throw new Error('المشرف غير موجود');
        }

        // لا يمكن تعليق المشرف العام
        if (admin.role === 'superAdmin') {
            throw new Error('لا يمكن تعليق المشرف العام');
        }

        admin.status = 'suspended';
        admin.suspended_at = new Date().toISOString();
        admin.suspended_by = suspendedBy;
        admin.suspension_reason = reason;

        // تسجيل الخروج إذا كان مسجلاً دخول
        if (admin.is_online) {
            admin.is_online = false;
        }

        this.saveAdminData();

        // تسجيل النشاط
        this.logAdminActivity('admin_suspended', {
            suspended_by: suspendedBy,
            suspended_admin: admin.username,
            reason: reason
        });

        // إرسال إشعار
        this.sendAdminNotification('suspension', 
            `تم تعليق المشرف: ${admin.username} - السبب: ${reason}`);

        console.log(`⏸️ تم تعليق المشرف: ${admin.username} - السبب: ${reason}`);
        
        return admin;
    },

    /**
     * تفعيل مشرف معطل
     */
    activateAdmin: function(adminId, activatedBy) {
        if (!this.hasPermission('suspend_any_admin')) {
            throw new Error('ليس لديك صلاحية تفعيل المشرفين');
        }

        const admin = this.adminUsers.find(a => a.id === adminId);
        if (!admin) {
            throw new Error('المشرف غير موجود');
        }

        admin.status = 'active';
        admin.activated_at = new Date().toISOString();
        admin.activated_by = activatedBy;

        this.saveAdminData();

        // تسجيل النشاط
        this.logAdminActivity('admin_activated', {
            activated_by: activatedBy,
            activated_admin: admin.username
        });

        console.log(`✅ تم تفعيل المشرف: ${admin.username}`);
        
        return admin;
    },

    /**
     * تحديث صلاحيات مشرف
     */
    updateAdminPermissions: function(adminId, newPermissions, updatedBy) {
        if (!this.hasPermission('modify_admin_permissions')) {
            throw new Error('ليس لديك صلاحية تعديل صلاحيات المشرفين');
        }

        const admin = this.adminUsers.find(a => a.id === adminId);
        if (!admin) {
            throw new Error('المشرف غير موجود');
        }

        // لا يمكن تعديل صلاحيات المشرف العام
        if (admin.role === 'superAdmin') {
            throw new Error('لا يمكن تعديل صلاحيات المشرف العام');
        }

        const oldPermissions = { ...admin.permissions };
        admin.permissions = { ...admin.permissions, ...newPermissions };
        admin.updated_at = new Date().toISOString();
        admin.updated_by = updatedBy;

        this.saveAdminData();

        // تسجيل النشاط
        this.logAdminActivity('permissions_updated', {
            updated_by: updatedBy,
            admin: admin.username,
            old_permissions: oldPermissions,
            new_permissions: admin.permissions
        });

        console.log(`🔧 تم تحديث صلاحيات المشرف: ${admin.username}`);
        
        return admin;
    },

    /**
     * التحقق من الصلاحية
     */
    hasPermission: function(permission) {
        if (!this.currentAdmin) return false;
        
        return this.currentAdmin.permissions[permission] === true;
    },

    /**
     * الحصول على جميع الصلاحيات المتاحة
     */
    getAllPermissions: function() {
        const permissions = {};
        Object.keys(this.roles).forEach(role => {
            Object.keys(this.roles[role].permissions).forEach(permission => {
                permissions[permission] = true;
            });
        });
        return permissions;
    },

    /**
     * تسجيل نشاط المشرف
     */
    logAdminActivity: function(action, details) {
        const activity = {
            id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            admin: this.currentAdmin?.username || 'system',
            role: this.currentAdmin?.role || 'system',
            action: action,
            details: details,
            timestamp: new Date().toISOString(),
            ip: 'local' // في البيئة الحقيقية سيتم الحصول على IP حقيقي
        };

        this.adminActivities.unshift(activity);
        
        // الحفاظ على آخر 1000 نشاط فقط
        if (this.adminActivities.length > 1000) {
            this.adminActivities = this.adminActivities.slice(0, 1000);
        }

        this.saveAdminData();
        return activity;
    },

    /**
     * تسجيل حدث أمان
     */
    logSecurityEvent: function(eventType, details) {
        this.logAdminActivity(`security_${eventType}`, details);
        
        // إرسال إشعار أمان للمشرفين المصلحين
        if (window.NotificationSystem) {
            NotificationSystem.sendNotification('security_alert', {
                title: 'تنبيه أمان',
                message: `حدث أمان: ${eventType}`,
                details: details
            });
        }
    },

    /**
     * إرسال إشعار للمشرفين
     */
    sendAdminNotification: function(type, message) {
        if (window.NotificationSystem) {
            NotificationSystem.sendNotification('system_alert', {
                title: 'إشعار إداري',
                message: message,
                type: type
            });
        }
    },

    /**
     * التحقق من جلسات المشرفين
     */
    checkAdminSessions: function() {
        if (!this.settings.auto_logout_inactive) return;

        const now = new Date().getTime();
        const lastActivity = localStorage.getItem('lastAdminActivity');

        if (lastActivity && this.currentAdmin) {
            const inactiveTime = now - parseInt(lastActivity);
            
            if (inactiveTime > this.settings.session_timeout) {
                console.log('⏰ إنهاء جلسة المشرف بسبب عدم النشاط');
                this.adminLogout();
                
                // إرسال إشعار
                this.sendAdminNotification('session_timeout', 
                    'تم إنهاء الجلسة تلقائياً بسبب عدم النشاط');
            }
        }
    },

    /**
     * تنظيف الأنشطة القديمة
     */
    cleanupOldActivities: function() {
        const retentionPeriod = this.settings.activity_log_retention;
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - retentionPeriod);

        this.adminActivities = this.adminActivities.filter(activity => 
            new Date(activity.timestamp) > cutoffDate
        );

        this.saveAdminData();
    },

    /**
     * تحديث وقت النشاط
     */
    updateActivityTime: function() {
        if (this.currentAdmin) {
            localStorage.setItem('lastAdminActivity', new Date().getTime().toString());
        }
    },

    /**
     * الحصول على إحصائيات المشرفين
     */
    getAdminStats: function() {
        return {
            total_admins: this.adminUsers.length,
            online_admins: this.adminUsers.filter(a => a.is_online).length,
            admins_by_role: this.groupAdminsByRole(),
            pending_invitations: this.pendingInvitations.length,
            recent_activities: this.adminActivities.slice(0, 10)
        };
    },

    /**
     * تجميع المشرفين حسب الدور
     */
    groupAdminsByRole: function() {
        const groups = {};
        this.adminUsers.forEach(admin => {
            groups[admin.role] = (groups[admin.role] || 0) + 1;
        });
        return groups;
    },

    /**
     * الحصول على المشرفين النشطين
     */
    getActiveAdmins: function() {
        return this.adminUsers.filter(admin => 
            admin.status === 'active' && admin.is_online
        );
    },

    /**
     * البحث في أنشطة المشرفين
     */
    searchAdminActivities: function(query, filters = {}) {
        let results = this.adminActivities;

        if (query) {
            results = results.filter(activity => 
                activity.admin.includes(query) ||
                activity.action.includes(query) ||
                JSON.stringify(activity.details).includes(query)
            );
        }

        if (filters.role) {
            results = results.filter(activity => activity.role === filters.role);
        }

        if (filters.startDate) {
            results = results.filter(activity => 
                new Date(activity.timestamp) >= new Date(filters.startDate)
            );
        }

        if (filters.endDate) {
            results = results.filter(activity => 
                new Date(activity.timestamp) <= new Date(filters.endDate)
            );
        }

        return results;
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            isInitialized: this.isInitialized,
            currentAdmin: this.currentAdmin,
            adminStats: this.getAdminStats(),
            totalAdmins: this.adminUsers.length,
            totalActivities: this.adminActivities.length,
            pendingInvitations: this.pendingInvitations.length
        };
    }
};

// إضافة مستمعي الأحداث لتحديث وقت النشاط
document.addEventListener('click', () => {
    if (window.AdminRoles) {
        AdminRoles.updateActivityTime();
    }
});

document.addEventListener('keypress', () => {
    if (window.AdminRoles) {
        AdminRoles.updateActivityTime();
    }
});