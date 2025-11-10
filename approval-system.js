/**
 * ✅ نظام الموافقات متعددة المستويات
 * إدارة طلبات الموافقة والتسلسل الهرمي للموافقات
 */

const ApprovalSystem = {
    // أنواع طلبات الموافقة
    requestTypes: {
        TASK_CREATION: {
            name: "إنشاء مهمة",
            description: "طلب إنشاء مهمة جديدة في النظام",
            approval_levels: 2,
            required_approvers: ["admin", "superAdmin"],
            auto_approve: false,
            expiry_hours: 24
        },
        GIFT_CODE: {
            name: "إنشاء كود هدية",
            description: "طلب إنشاء كود هدية جديد",
            approval_levels: 2,
            required_approvers: ["admin", "superAdmin"],
            auto_approve: false,
            expiry_hours: 48
        },
        ADMIN_INVITATION: {
            name: "دعوة مشرف",
            description: "طلب دعوة مشرف جديد",
            approval_levels: 1,
            required_approvers: ["superAdmin"],
            auto_approve: false,
            expiry_hours: 72
        },
        PRICE_CHANGE: {
            name: "تغيير سعر",
            description: "طلب تغيير سعر منتج أو خدمة",
            approval_levels: 2,
            required_approvers: ["admin", "superAdmin"],
            auto_approve: false,
            expiry_hours: 24
        },
        SPECIAL_OFFER: {
            name: "عرض خاص",
            description: "طلب إنشاء عرض ترويجي خاص",
            approval_levels: 1,
            required_approvers: ["admin"],
            auto_approve: true,
            expiry_hours: 24
        },
        CONTENT_DELETION: {
            name: "حذف محتوى",
            description: "طلب حذف محتوى من النظام",
            approval_levels: 1,
            required_approvers: ["moderator"],
            auto_approve: false,
            expiry_hours: 12
        }
    },

    // حالة النظام
    isInitialized: false,
    pendingApprovals: [],
    approvedRequests: [],
    rejectedRequests: [],
    approvalWorkflows: {},

    // إعدادات النظام
    settings: {
        auto_cleanup_days: 30,
        notification_enabled: true,
        escalation_enabled: true,
        escalation_hours: 4
    },

    /**
     * تهيئة نظام الموافقات
     */
    init: function() {
        console.log('✅ تهيئة نظام الموافقات...');
        
        this.loadApprovalData();
        this.setupApprovalListeners();
        this.startApprovalMonitoring();
        
        this.isInitialized = true;
        console.log('✅ نظام الموافقات جاهز!');
    },

    /**
     * تحميل بيانات الموافقات
     */
    loadApprovalData: function() {
        try {
            const savedPending = localStorage.getItem('pendingApprovals');
            const savedApproved = localStorage.getItem('approvedRequests');
            const savedRejected = localStorage.getItem('rejectedRequests');
            const savedWorkflows = localStorage.getItem('approvalWorkflows');
            
            if (savedPending) {
                this.pendingApprovals = JSON.parse(savedPending);
            }
            
            if (savedApproved) {
                this.approvedRequests = JSON.parse(savedApproved);
            }
            
            if (savedRejected) {
                this.rejectedRequests = JSON.parse(savedRejected);
            }
            
            if (savedWorkflows) {
                this.approvalWorkflows = JSON.parse(savedWorkflows);
            }
            
        } catch (error) {
            console.error('❌ خطأ في تحميل بيانات الموافقات:', error);
            this.resetApprovalData();
        }
    },

    /**
     * حفظ بيانات الموافقات
     */
    saveApprovalData: function() {
        try {
            localStorage.setItem('pendingApprovals', JSON.stringify(this.pendingApprovals));
            localStorage.setItem('approvedRequests', JSON.stringify(this.approvedRequests));
            localStorage.setItem('rejectedRequests', JSON.stringify(this.rejectedRequests));
            localStorage.setItem('approvalWorkflows', JSON.stringify(this.approvalWorkflows));
        } catch (error) {
            console.error('❌ خطأ في حفظ بيانات الموافقات:', error);
        }
    },

    /**
     * إعادة تعيين بيانات الموافقات
     */
    resetApprovalData: function() {
        this.pendingApprovals = [];
        this.approvedRequests = [];
        this.rejectedRequests = [];
        this.approvalWorkflows = {};
        this.saveApprovalData();
    },

    /**
     * إعداد مستمعي أحداث الموافقات
     */
    setupApprovalListeners: function() {
        // أحداث من أنظمة أخرى
        document.addEventListener('taskCreated', (event) => {
            if (event.detail.requires_approval) {
                this.submitForApproval('TASK_CREATION', event.detail, event.detail.created_by);
            }
        });

        document.addEventListener('giftCodeGenerated', (event) => {
            this.submitForApproval('GIFT_CODE', event.detail, event.detail.created_by);
        });

        document.addEventListener('adminInvitationCreated', (event) => {
            this.submitForApproval('ADMIN_INVITATION', event.detail, event.detail.invited_by);
        });

        document.addEventListener('priceChangeRequested', (event) => {
            this.submitForApproval('PRICE_CHANGE', event.detail, event.detail.requested_by);
        });
    },

    /**
     * بدء مراقبة الموافقات
     */
    startApprovalMonitoring: function() {
        // التحقق من الموافقات المنتهية الصلاحية
        setInterval(() => {
            this.checkExpiredApprovals();
            this.checkEscalationNeeded();
        }, 30 * 60 * 1000); // كل 30 دقيقة

        // تنظيف البيانات القديمة
        setInterval(() => {
            this.cleanupOldData();
        }, 24 * 60 * 60 * 1000); // كل 24 ساعة
    },

    /**
     * إرسال طلب للموافقة
     */
    submitForApproval: function(requestType, data, submittedBy, options = {}) {
        const requestConfig = this.requestTypes[requestType];
        if (!requestConfig) {
            throw new Error(`نوع الطلب غير معروف: ${requestType}`);
        }

        // التحقق إذا كان الطلب يحتاج موافقة
        if (requestConfig.auto_approve) {
            return this.autoApproveRequest(requestType, data, submittedBy);
        }

        const approvalRequest = {
            id: this.generateRequestId(),
            type: requestType,
            data: data,
            submitted_by: submittedBy,
            submitted_at: new Date().toISOString(),
            status: 'pending',
            current_level: 1,
            total_levels: requestConfig.approval_levels,
            required_approvers: requestConfig.required_approvers,
            approvals: [],
            rejections: [],
            expires_at: new Date(Date.now() + requestConfig.expiry_hours * 60 * 60 * 1000).toISOString(),
            priority: options.priority || 'normal',
            notes: options.notes || ''
        };

        this.pendingApprovals.push(approvalRequest);
        this.saveApprovalData();

        // تسجيل النشاط
        this.logApprovalActivity('submitted', approvalRequest);

        // إرسال إشعارات للموافقين
        this.notifyApprovers(approvalRequest);

        // إشعار مقدم الطلب
        this.notifyRequester(approvalRequest, 'submitted');

        console.log(`📨 تم إرسال طلب موافقة: ${requestConfig.name} من قبل ${submittedBy}`);
        
        return approvalRequest;
    },

    /**
     * الموافقة التلقائية على الطلب
     */
    autoApproveRequest: function(requestType, data, submittedBy) {
        const requestConfig = this.requestTypes[requestType];
        
        const approvedRequest = {
            id: this.generateRequestId(),
            type: requestType,
            data: data,
            submitted_by: submittedBy,
            submitted_at: new Date().toISOString(),
            status: 'approved',
            approved_at: new Date().toISOString(),
            approved_by: 'system',
            notes: 'تمت الموافقة تلقائياً'
        };

        this.approvedRequests.push(approvedRequest);
        this.saveApprovalData();

        // تنفيذ الإجراء
        this.executeApprovedRequest(approvedRequest);

        // إشعار مقدم الطلب
        this.notifyRequester(approvedRequest, 'auto_approved');

        console.log(`🤖 تمت الموافقة التلقائية على: ${requestConfig.name}`);
        
        return approvedRequest;
    },

    /**
     * إنشاء معرف طلب فريد
     */
    generateRequestId: function() {
        return `approval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * الموافقة على طلب
     */
    approveRequest: function(requestId, approvedBy, notes = '') {
        const request = this.pendingApprovals.find(req => req.id === requestId);
        if (!request) {
            throw new Error('طلب الموافقة غير موجود');
        }

        // التحقق من صلاحية الموافقة
        if (!this.canApproveRequest(request, approvedBy)) {
            throw new Error('ليس لديك صلاحية الموافقة على هذا الطلب');
        }

        // التحقق من انتهاء الصلاحية
        if (new Date(request.expires_at) < new Date()) {
            throw new Error('طلب الموافقة منتهي الصلاحية');
        }

        // إضافة الموافقة
        const approval = {
            approver: approvedBy,
            approved_at: new Date().toISOString(),
            level: request.current_level,
            notes: notes
        };

        request.approvals.push(approval);

        // التحقق إذا اكتملت جميع مستويات الموافقة
        if (request.current_level >= request.total_levels) {
            return this.finalizeApproval(request, approvedBy);
        } else {
            // الانتقال للمستوى التالي
            request.current_level++;
            
            // تسجيل النشاط
            this.logApprovalActivity('level_approved', request);

            // إرسال إشعارات للموافقين في المستوى التالي
            this.notifyApprovers(request);

            this.saveApprovalData();

            console.log(`✅ تمت الموافقة على المستوى ${approval.level} للطلب: ${request.id}`);
            
            return {
                success: true,
                request: request,
                message: `تمت الموافقة على المستوى ${approval.level}، بانتظار المستوى التالي`
            };
        }
    },

    /**
     * رفض طلب
     */
    rejectRequest: function(requestId, rejectedBy, reason = '') {
        const request = this.pendingApprovals.find(req => req.id === requestId);
        if (!request) {
            throw new Error('طلب الموافقة غير موجود');
        }

        // التحقق من صلاحية الرفض
        if (!this.canApproveRequest(request, rejectedBy)) {
            throw new Error('ليس لديك صلاحية رفض هذا الطلب');
        }

        // إضافة الرفض
        const rejection = {
            rejecter: rejectedBy,
            rejected_at: new Date().toISOString(),
            level: request.current_level,
            reason: reason
        };

        request.rejections.push(rejection);
        request.status = 'rejected';
        request.rejected_at = new Date().toISOString();

        // نقل الطلب للطلبات المرفوضة
        this.pendingApprovals = this.pendingApprovals.filter(req => req.id !== requestId);
        this.rejectedRequests.push(request);

        this.saveApprovalData();

        // تسجيل النشاط
        this.logApprovalActivity('rejected', request);

        // إشعار مقدم الطلب
        this.notifyRequester(request, 'rejected');

        // إرسال إشعارات للموافقين الآخرين
        this.notifyOtherApprovers(request, 'rejected');

        console.log(`❌ تم رفض الطلب: ${request.id} - السبب: ${reason}`);
        
        return {
            success: true,
            request: request,
            message: 'تم رفض الطلب بنجاح'
        };
    },

    /**
     * إكمال الموافقة النهائية
     */
    finalizeApproval: function(request, approvedBy) {
        request.status = 'approved';
        request.approved_at = new Date().toISOString();
        request.approved_by = approvedBy;

        // نقل الطلب للطلبات المعتمدة
        this.pendingApprovals = this.pendingApprovals.filter(req => req.id !== request.id);
        this.approvedRequests.push(request);

        this.saveApprovalData();

        // تسجيل النشاط
        this.logApprovalActivity('fully_approved', request);

        // تنفيذ الإجراء
        this.executeApprovedRequest(request);

        // إشعار مقدم الطلب
        this.notifyRequester(request, 'approved');

        // إرسال إشعارات للموافقين الآخرين
        this.notifyOtherApprovers(request, 'approved');

        console.log(`🎉 تمت الموافقة النهائية على الطلب: ${request.id}`);
        
        return {
            success: true,
            request: request,
            message: 'تمت الموافقة النهائية على الطلب'
        };
    },

    /**
     * التحقق من إمكانية الموافقة على الطلب
     */
    canApproveRequest: function(request, admin) {
        const currentLevelRole = request.required_approvers[request.current_level - 1];
        
        // في البيئة الحقيقية، سيتم التحقق من دور المشرف وصلاحياته
        const adminRole = window.AdminRoles?.currentAdmin?.role;
        return adminRole === currentLevelRole || adminRole === 'superAdmin';
    },

    /**
     * تنفيذ الطلب المعتمد
     */
    executeApprovedRequest: function(request) {
        switch (request.type) {
            case 'TASK_CREATION':
                this.executeTaskCreation(request);
                break;
            case 'GIFT_CODE':
                this.executeGiftCodeCreation(request);
                break;
            case 'ADMIN_INVITATION':
                this.executeAdminInvitation(request);
                break;
            case 'PRICE_CHANGE':
                this.executePriceChange(request);
                break;
            case 'SPECIAL_OFFER':
                this.executeSpecialOffer(request);
                break;
            case 'CONTENT_DELETION':
                this.executeContentDeletion(request);
                break;
            default:
                console.warn(`نوع طلب غير معروف للتنفيذ: ${request.type}`);
        }
    },

    /**
     * تنفيذ إنشاء مهمة معتمدة
     */
    executeTaskCreation: function(request) {
        const taskData = request.data;
        
        if (window.TaskSystem) {
            TaskSystem.createTask(taskData, 'special');
        }

        console.log(`📝 تم إنشاء المهمة المعتمدة: ${taskData.title}`);
    },

    /**
     * تنفيذ إنشاء كود هدية معتمد
     */
    executeGiftCodeCreation: function(request) {
        const codeData = request.data;
        
        if (window.RewardsSystem) {
            RewardsSystem.generateGiftCode(
                codeData.value,
                codeData.expires_in,
                codeData.options
            );
        }

        console.log(`🎁 تم إنشاء كود الهدية المعتمد: ${codeData.value}`);
    },

    /**
     * تنفيذ دعوة مشرف معتمدة
     */
    executeAdminInvitation: function(request) {
        const invitationData = request.data;
        
        if (window.AdminRoles) {
            AdminRoles.createAdminInvitation(
                invitationData,
                request.approved_by
            );
        }

        console.log(`👑 تم إنشاء دعوة المشرف المعتمدة: ${invitationData.email}`);
    },

    /**
     * تنفيذ تغيير السعر المعتمد
     */
    executePriceChange: function(request) {
        const priceData = request.data;
        
        // تنفيذ تغيير السعر في النظام
        console.log(`💰 تم تغيير السعر المعتمد: ${priceData.game} - ${priceData.new_price}`);
        
        // يمكن إضافة تكامل مع نظام الأسعار هنا
    },

    /**
     * تنفيذ العرض الخاص المعتمد
     */
    executeSpecialOffer: function(request) {
        const offerData = request.data;
        
        // تنفيذ العرض الخاص في النظام
        console.log(`🔥 تم تفعيل العرض الخاص المعتمد: ${offerData.name}`);
        
        // يمكن إضافة تكامل مع نظام العروض هنا
    },

    /**
     * تنفيذ حذف المحتوى المعتمد
     */
    executeContentDeletion: function(request) {
        const deletionData = request.data;
        
        // تنفيذ حذف المحتوى في النظام
        console.log(`🗑️ تم حذف المحتوى المعتمد: ${deletionData.content_type} - ${deletionData.id}`);
        
        // يمكن إضافة تكامل مع نظام المحتوى هنا
    },

    /**
     * إرسال إشعارات للموافقين
     */
    notifyApprovers: function(request) {
        if (!this.settings.notification_enabled) return;

        const currentLevelRole = request.required_approvers[request.current_level - 1];
        const requestConfig = this.requestTypes[request.type];

        if (window.NotificationSystem) {
            NotificationSystem.sendNotification('system_alert', {
                title: 'طلب موافقة جديد',
                message: `طلب ${requestConfig.name} يحتاج موافقتك (المستوى ${request.current_level})`,
                priority: 'high',
                data: {
                    request_id: request.id,
                    type: request.type,
                    level: request.current_level
                }
            });
        }

        // إشعار اللورد
        if (window.LordCharacter) {
            LordCharacter.showMessage('approval_needed', 
                `اللورد: طلب موافقة جديد! ${requestConfig.name} بانتظار موافقتك 📋`, {
                duration: 6000,
                mood: 'neutral'
            });
        }
    },

    /**
     * إشعار مقدم الطلب
     */
    notifyRequester: function(request, status) {
        if (!this.settings.notification_enabled) return;

        const messages = {
            submitted: 'تم إرسال طلبك بنجاح وهو قيد المراجعة',
            approved: 'تمت الموافقة على طلبك بنجاح',
            rejected: 'تم رفض طلبك',
            auto_approved: 'تمت الموافقة التلقائية على طلبك'
        };

        if (window.NotificationSystem) {
            NotificationSystem.sendNotification('system_alert', {
                title: 'حالة طلب الموافقة',
                message: messages[status] || 'تم تحديث حالة طلبك',
                priority: 'medium',
                data: {
                    request_id: request.id,
                    status: status
                }
            });
        }
    },

    /**
     * إشعار الموافقين الآخرين
     */
    notifyOtherApprovers: function(request, action) {
        const messages = {
            approved: `تمت الموافقة على الطلب ${request.id} من قبل ${request.approved_by}`,
            rejected: `تم رفض الطلب ${request.id} من قبل ${request.rejections[0]?.rejecter}`
        };

        if (window.NotificationSystem && messages[action]) {
            NotificationSystem.sendNotification('system_alert', {
                title: `تم ${action === 'approved' ? 'الموافقة' : 'الرفض'} على الطلب`,
                message: messages[action],
                priority: 'medium'
            });
        }
    },

    /**
     * التحقق من الموافقات المنتهية الصلاحية
     */
    checkExpiredApprovals: function() {
        const now = new Date();
        let expiredCount = 0;

        this.pendingApprovals = this.pendingApprovals.filter(request => {
            if (new Date(request.expires_at) < now) {
                expiredCount++;
                
                // نقل للطلبات المرفوضة
                request.status = 'expired';
                request.expired_at = now.toISOString();
                this.rejectedRequests.push(request);

                // إشعار مقدم الطلب
                this.notifyRequester(request, 'expired');

                return false;
            }
            return true;
        });

        if (expiredCount > 0) {
            this.saveApprovalData();
            console.log(`⏰ تم إزالة ${expiredCount} طلب موافقة منتهي الصلاحية`);
        }
    },

    /**
     * التحقق من الحاجة للتذكير
     */
    checkEscalationNeeded: function() {
        if (!this.settings.escalation_enabled) return;

        const escalationTime = this.settings.escalation_hours * 60 * 60 * 1000;
        const now = new Date().getTime();
        let escalatedCount = 0;

        this.pendingApprovals.forEach(request => {
            const submittedTime = new Date(request.submitted_at).getTime();
            const timeSinceSubmission = now - submittedTime;

            if (timeSinceSubmission > escalationTime && !request.escalated) {
                this.escalateRequest(request);
                request.escalated = true;
                escalatedCount++;
            }
        });

        if (escalatedCount > 0) {
            this.saveApprovalData();
            console.log(`🚨 تم تذكير ${escalatedCount} طلب موافقة متأخر`);
        }
    },

    /**
     * تذكير الطلب المتأخر
     */
    escalateRequest: function(request) {
        // إرسال إشعارات عاجلة للموافقين
        if (window.NotificationSystem) {
            NotificationSystem.sendNotification('system_alert', {
                title: 'طلب موافقة متأخر',
                message: `طلب ${this.requestTypes[request.type].name} متأخر ويحتاج موافقتك العاجلة`,
                priority: 'urgent'
            });
        }

        // إشعار المشرف العام إذا كان متأخراً جداً
        if (window.AdminRoles) {
            const superAdmins = AdminRoles.adminUsers.filter(admin => 
                admin.role === 'superAdmin' && admin.is_online
            );

            superAdmins.forEach(admin => {
                console.log(`📢 إشعار عاجل للمشرف العام: ${admin.username}`);
            });
        }
    },

    /**
     * تنظيف البيانات القديمة
     */
    cleanupOldData: function() {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - this.settings.auto_cleanup_days);

        this.approvedRequests = this.approvedRequests.filter(request =>
            new Date(request.approved_at) > cutoffDate
        );

        this.rejectedRequests = this.rejectedRequests.filter(request =>
            new Date(request.rejected_at) > cutoffDate
        );

        this.saveApprovalData();
    },

    /**
     * تسجيل نشاط الموافقة
     */
    logApprovalActivity: function(action, request) {
        if (window.AdminRoles) {
            AdminRoles.logAdminActivity(`approval_${action}`, {
                request_id: request.id,
                request_type: request.type,
                submitted_by: request.submitted_by,
                current_level: request.current_level
            });
        }
    },

    /**
     * الحصول على طلبات الموافقة للمشرف
     */
    getApprovalsForAdmin: function(admin) {
        return this.pendingApprovals.filter(request => {
            const currentLevelRole = request.required_approvers[request.current_level - 1];
            const adminRole = window.AdminRoles?.currentAdmin?.role;
            return adminRole === currentLevelRole || adminRole === 'superAdmin';
        });
    },

    /**
     * الحصول على إحصائيات الموافقات
     */
    getApprovalStats: function() {
        return {
            pending: this.pendingApprovals.length,
            approved: this.approvedRequests.length,
            rejected: this.rejectedRequests.length,
            by_type: this.groupApprovalsByType(),
            approval_rate: this.calculateApprovalRate(),
            avg_approval_time: this.calculateAverageApprovalTime()
        };
    },

    /**
     * تجميع الطلبات حسب النوع
     */
    groupApprovalsByType: function() {
        const groups = {};
        this.pendingApprovals.forEach(request => {
            groups[request.type] = (groups[request.type] || 0) + 1;
        });
        return groups;
    },

    /**
     * حساب معدل الموافقة
     */
    calculateApprovalRate: function() {
        const totalProcessed = this.approvedRequests.length + this.rejectedRequests.length;
        if (totalProcessed === 0) return 0;
        
        return Math.round((this.approvedRequests.length / totalProcessed) * 100);
    },

    /**
     * حساب متوسط وقت الموافقة
     */
    calculateAverageApprovalTime: function() {
        if (this.approvedRequests.length === 0) return 0;

        const totalTime = this.approvedRequests.reduce((sum, request) => {
            const submitted = new Date(request.submitted_at);
            const approved = new Date(request.approved_at);
            return sum + (approved - submitted);
        }, 0);

        return Math.round(totalTime / this.approvedRequests.length / (1000 * 60)); // بالدقائق
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            isInitialized: this.isInitialized,
            approvalStats: this.getApprovalStats(),
            pendingApprovals: this.pendingApprovals.length,
            approvedRequests: this.approvedRequests.length,
            rejectedRequests: this.rejectedRequests.length
        };
    }
};