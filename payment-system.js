/**
 * 💰 نظام الدفع - Payment System
 * نظام متكامل لمعالجة المدفوعات وإدارة المعاملات المالية
 * @version 1.0.0
 */

const PaymentSystem = {
    config: {
        systemName: "PaymentSystem",
        version: "1.0.0",
        currency: "SAR",
        taxRate: 0.15,
        maxRetryAttempts: 3,
        timeout: 30000,
        providers: {
            paypal: { enabled: true },
            stripe: { enabled: true },
            applePay: { enabled: false },
            googlePay: { enabled: false },
            bankTransfer: { enabled: true }
        }
    },

    isInitialized: false,
    transactions: new Map(),
    pendingPayments: new Map(),
    paymentMethods: new Map(),

    /**
     * تهيئة نظام الدفع
     */
    init: function() {
        if (this.isInitialized) {
            console.warn('💰 نظام الدفع مفعل بالفعل');
            return true;
        }

        try {
            console.log('🚀 تهيئة نظام الدفع...');

            // التكامل مع نظام المصادقة
            if (window.AuthSystem) {
                this._integrateWithAuth();
            }

            // التكامل مع نظام المكافآت
            if (window.RewardsSystem) {
                this._integrateWithRewards();
            }

            // التكامل مع نظام الإشعارات
            if (window.NotificationSystem) {
                this._integrateWithNotifications();
            }

            // التكامل مع نظام الأمان
            if (window.SecuritySystem) {
                this._integrateWithSecurity();
            }

            // التكامل مع نظام منع الغش
            if (window.AntiFraudSystem) {
                this._integrateWithAntiFraud();
            }

            // تحميل طرق الدفع المحفوظة
            this._loadPaymentMethods();

            this.isInitialized = true;
            console.log('✅ نظام الدفع مفعل بنجاح');
            
            return true;

        } catch (error) {
            console.error('❌ فشل في تهيئة نظام الدفع:', error);
            this._handleError(error);
            return false;
        }
    },

    /**
     * التكامل مع نظام المصادقة
     */
    _integrateWithAuth: function() {
        const auth = window.AuthSystem;
        
        // مراقبة تسجيل الدخول لتحميل طرق الدفع
        auth.onLogin((userData) => {
            this._loadUserPaymentMethods(userData.id);
        });

        // تنظيف البيانات عند تسجيل الخروج
        auth.onLogout(() => {
            this.paymentMethods.clear();
            this.pendingPayments.clear();
        });

        console.log('✅ تم التكامل مع نظام المصادقة');
    },

    /**
     * التكامل مع نظام المكافآت
     */
    _integrateWithRewards: function() {
        const rewards = window.RewardsSystem;
        
        this._givePurchaseReward = (userId, amount) => {
            const points = Math.floor(amount * 10); // 10 نقاط لكل ريال
            rewards.giveReward(userId, {
                type: 'purchase_bonus',
                points: points,
                message: `مكافأة شراء بقيمة ${amount} ${this.config.currency}`
            });
        };

        console.log('✅ تم التكامل مع نظام المكافآت');
    },

    /**
     * التكامل مع نظام الإشعارات
     */
    _integrateWithNotifications: function() {
        const notifications = window.NotificationSystem;
        
        this.sendPaymentNotification = (userId, title, message, type = 'info') => {
            notifications.create({
                title: title,
                message: message,
                type: type,
                userId: userId,
                priority: type === 'error' ? 'high' : 'normal'
            });
        };

        console.log('✅ تم التكامل مع نظام الإشعارات');
    },

    /**
     * التكامل مع نظام الأمان
     */
    _integrateWithSecurity: function() {
        const security = window.SecuritySystem;
        
        // التحقق من المعاملات المشبوهة
        security.validateTransaction = (transactionData) => {
            return this._validateTransactionSecurity(transactionData);
        };

        console.log('✅ تم التكامل مع نظام الأمان');
    },

    /**
     * التكامل مع نظام منع الغش
     */
    _integrateWithAntiFraud: function() {
        const antiFraud = window.AntiFraudSystem;
        
        // الإبلاغ عن المعاملات المشبوهة
        this._reportSuspiciousTransaction = (transaction) => {
            antiFraud.increaseFraudScore(transaction.userId, 10, 
                `معاملة مالية مشبوهة: ${transaction.amount} ${this.config.currency}`);
        };

        console.log('✅ تم التكامل مع نظام منع الغش');
    },

    /**
     * تحميل طرق الدفع
     */
    _loadPaymentMethods: function() {
        try {
            const savedMethods = localStorage.getItem('payment_methods');
            if (savedMethods) {
                const methods = JSON.parse(savedMethods);
                methods.forEach(method => {
                    this.paymentMethods.set(method.id, method);
                });
            }
        } catch (error) {
            console.warn('⚠️ فشل في تحميل طرق الدفع المحفوظة');
        }
    },

    /**
     * تحميل طرق دفع المستخدم
     */
    _loadUserPaymentMethods: function(userId) {
        // محاكاة جلب طرق الدفع من الخادم
        setTimeout(() => {
            const userMethods = [
                {
                    id: 'card_1',
                    type: 'credit_card',
                    last4: '4242',
                    brand: 'visa',
                    isDefault: true
                }
            ];
            
            userMethods.forEach(method => {
                this.paymentMethods.set(method.id, method);
            });
        }, 1000);
    },

    /**
     * إنشاء طلب دفع جديد
     */
    createPayment: async function(orderData) {
        if (!this.isInitialized) {
            throw new Error('نظام الدفع غير مهيء');
        }

        try {
            const paymentId = this._generatePaymentId();
            const payment = {
                id: paymentId,
                userId: orderData.userId,
                amount: orderData.amount,
                currency: this.config.currency,
                items: orderData.items,
                status: 'pending',
                createdAt: Date.now(),
                tax: this._calculateTax(orderData.amount),
                total: this._calculateTotal(orderData.amount)
            };

            // التحقق من الأمان
            const securityCheck = await this._validateTransactionSecurity(payment);
            if (!securityCheck.valid) {
                throw new Error(`فشل التحقق الأمني: ${securityCheck.reason}`);
            }

            this.pendingPayments.set(paymentId, payment);
            
            console.log(`💰 طلب دفع جديد: ${paymentId}`);
            
            return {
                success: true,
                paymentId: paymentId,
                amount: payment.total,
                currency: payment.currency
            };

        } catch (error) {
            console.error('❌ فشل في إنشاء طلب الدفع:', error);
            this._handleError(error);
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * معالجة الدفع
     */
    processPayment: async function(paymentId, paymentMethod, paymentDetails) {
        if (!this.isInitialized) {
            throw new Error('نظام الدفع غير مهيء');
        }

        const payment = this.pendingPayments.get(paymentId);
        if (!payment) {
            throw new Error('طلب الدفع غير موجود');
        }

        try {
            console.log(`🔄 معالجة الدفع: ${paymentId}`);

            // تحديث حالة الدفع
            payment.status = 'processing';
            payment.paymentMethod = paymentMethod;
            payment.processingStarted = Date.now();

            // معالجة الدفع حسب الطريقة
            let result;
            switch (paymentMethod) {
                case 'credit_card':
                    result = await this._processCreditCard(payment, paymentDetails);
                    break;
                case 'paypal':
                    result = await this._processPayPal(payment, paymentDetails);
                    break;
                case 'bank_transfer':
                    result = await this._processBankTransfer(payment, paymentDetails);
                    break;
                default:
                    throw new Error('طريقة الدفع غير مدعومة');
            }

            if (result.success) {
                await this._completePayment(payment, result);
            } else {
                await this._failPayment(payment, result.error);
            }

            return result;

        } catch (error) {
            console.error('❌ فشل في معالجة الدفع:', error);
            await this._failPayment(payment, error.message);
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * معالجة بطاقة الائتمان
     */
    _processCreditCard: async function(payment, cardDetails) {
        // محاكاة معالجة البطاقة
        return new Promise((resolve) => {
            setTimeout(() => {
                // محاكاة نجاح الدفع في 90% من الحالات
                const success = Math.random() > 0.1;
                
                if (success) {
                    resolve({
                        success: true,
                        transactionId: 'tx_' + Math.random().toString(36).substr(2, 9),
                        gateway: 'stripe',
                        processedAt: Date.now()
                    });
                } else {
                    resolve({
                        success: false,
                        error: 'فشل في معالجة البطاقة'
                    });
                }
            }, 2000);
        });
    },

    /**
     * معالجة PayPal
     */
    _processPayPal: async function(payment, paypalDetails) {
        // محاكاة معالجة PayPal
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'paypal_' + Math.random().toString(36).substr(2, 9),
                    gateway: 'paypal',
                    processedAt: Date.now()
                });
            }, 3000);
        });
    },

    /**
     * معالجة التحويل البنكي
     */
    _processBankTransfer: async function(payment, bankDetails) {
        // محاكاة التحويل البنكي
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    success: true,
                    transactionId: 'bank_' + Math.random().toString(36).substr(2, 9),
                    gateway: 'bank_transfer',
                    processedAt: Date.now(),
                    reference: 'REF' + Date.now()
                });
            }, 1000);
        });
    },

    /**
     * إكمال الدفع الناجح
     */
    _completePayment: async function(payment, result) {
        payment.status = 'completed';
        payment.completedAt = Date.now();
        payment.transactionId = result.transactionId;
        payment.gateway = result.gateway;

        // حفظ المعاملة
        this.transactions.set(payment.id, payment);

        // إزالة من المعلقة
        this.pendingPayments.delete(payment.id);

        // إعطاء مكافأة الشراء
        if (this._givePurchaseReward) {
            this._givePurchaseReward(payment.userId, payment.amount);
        }

        // إرسال إشعار
        this.sendPaymentNotification(
            payment.userId,
            '✅ تمت العملية بنجاح',
            `تمت معالجة دفعتك بقيمة ${payment.total} ${payment.currency}`,
            'success'
        );

        // تسجيل النشاط
        this._logTransaction(payment);

        console.log(`✅ دفعة مكتملة: ${payment.id}`);
    },

    /**
     * فشل الدفع
     */
    _failPayment: async function(payment, error) {
        payment.status = 'failed';
        payment.failedAt = Date.now();
        payment.error = error;

        // إرسال إشعار
        this.sendPaymentNotification(
            payment.userId,
            '❌ فشل في المعالجة',
            `فشل في معالجة دفعتك: ${error}`,
            'error'
        );

        console.log(`❌ دفعة فاشلة: ${payment.id}`);
    },

    /**
     * التحقق الأمني للمعاملات
     */
    _validateTransactionSecurity: async function(payment) {
        // التحقق من المبلغ
        if (payment.amount <= 0) {
            return { valid: false, reason: 'المبلغ غير صالح' };
        }

        // التحقق من الحد الأقصى
        if (payment.amount > 10000) {
            return { valid: false, reason: 'تجاوز الحد الأقصى للمعاملات' };
        }

        // التحقق من تكرار المعاملات
        const recentTransactions = this._getUserRecentTransactions(payment.userId);
        if (recentTransactions.length >= 5) {
            return { valid: false, reason: 'عدد كبير من المعاملات في وقت قصير' };
        }

        return { valid: true };
    },

    /**
     * الحصول على معاملات المستخدم الحديثة
     */
    _getUserRecentTransactions: function(userId) {
        const oneHourAgo = Date.now() - (60 * 60 * 1000);
        return Array.from(this.transactions.values()).filter(tx => 
            tx.userId === userId && tx.createdAt > oneHourAgo
        );
    },

    /**
     * توليد معرف دفع فريد
     */
    _generatePaymentId: function() {
        return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    /**
     * حساب الضريبة
     */
    _calculateTax: function(amount) {
        return amount * this.config.taxRate;
    },

    /**
     * حساب الإجمالي
     */
    _calculateTotal: function(amount) {
        return amount + this._calculateTax(amount);
    },

    /**
     * تسجيل المعاملة
     */
    _logTransaction: function(payment) {
        // يمكن حفظ في قاعدة البيانات أو إرسال للتحليل
        console.log('📊 تسجيل معاملة:', payment);
    },

    /**
     * معالجة الأخطاء
     */
    _handleError: function(error) {
        console.error('❌ خطأ في نظام الدفع:', error);
        
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'خطأ في نظام الدفع',
                message: error.message,
                type: 'error'
            });
        }
    },

    // ========== الوظائف العامة ==========

    /**
     * الحصول على طرق الدفع المتاحة
     */
    getAvailablePaymentMethods: function() {
        return [
            {
                id: 'credit_card',
                name: '💳 بطاقة ائتمان',
                enabled: true,
                currencies: ['SAR', 'USD', 'EUR'],
                fees: 0
            },
            {
                id: 'paypal',
                name: '🔵 PayPal',
                enabled: this.config.providers.paypal.enabled,
                currencies: ['SAR', 'USD'],
                fees: 0.029 // 2.9%
            },
            {
                id: 'bank_transfer',
                name: '🏦 تحويل بنكي',
                enabled: this.config.providers.bankTransfer.enabled,
                currencies: ['SAR'],
                fees: 0
            }
        ].filter(method => method.enabled);
    },

    /**
     * الحصول على تاريخ المعاملات
     */
    getTransactionHistory: function(userId, limit = 10) {
        const userTransactions = Array.from(this.transactions.values())
            .filter(tx => tx.userId === userId)
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, limit);

        return userTransactions.map(tx => ({
            id: tx.id,
            amount: tx.amount,
            total: tx.total,
            currency: tx.currency,
            status: tx.status,
            createdAt: tx.createdAt,
            items: tx.items
        }));
    },

    /**
     * الحصول على تفاصيل معاملة
     */
    getTransactionDetails: function(transactionId) {
        return this.transactions.get(transactionId) || 
               this.pendingPayments.get(transactionId);
    },

    /**
     * إعادة محاولة الدفع الفاشل
     */
    retryPayment: async function(paymentId, newPaymentMethod) {
        const payment = this.pendingPayments.get(paymentId);
        if (!payment || payment.status !== 'failed') {
            throw new Error('لا يمكن إعادة محاولة هذه المعاملة');
        }

        return this.processPayment(paymentId, newPaymentMethod, {});
    },

    /**
     * إرجاع مبلغ معاملة
     */
    refundPayment: async function(transactionId, amount = null) {
        const transaction = this.transactions.get(transactionId);
        if (!transaction) {
            throw new Error('المعاملة غير موجودة');
        }

        if (transaction.status !== 'completed') {
            throw new Error('لا يمكن إرجاع معاملة غير مكتملة');
        }

        try {
            // محاكاة عملية الإرجاع
            const refundAmount = amount || transaction.amount;
            
            transaction.refund = {
                amount: refundAmount,
                refundedAt: Date.now(),
                status: 'processed'
            };

            // إرسال إشعار
            this.sendPaymentNotification(
                transaction.userId,
                '🔄 تم إرجاع المبلغ',
                `تم إرجاع مبلغ ${refundAmount} ${transaction.currency} إلى حسابك`,
                'info'
            );

            return {
                success: true,
                refundId: 'ref_' + Math.random().toString(36).substr(2, 9),
                amount: refundAmount
            };

        } catch (error) {
            console.error('❌ فشل في إرجاع المبلغ:', error);
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * الحصول على إحصائيات الدفع
     */
    getPaymentStats: function(userId = null) {
        const transactions = userId ? 
            Array.from(this.transactions.values()).filter(tx => tx.userId === userId) :
            Array.from(this.transactions.values());

        const completed = transactions.filter(tx => tx.status === 'completed');
        const totalAmount = completed.reduce((sum, tx) => sum + tx.amount, 0);

        return {
            totalTransactions: transactions.length,
            completedTransactions: completed.length,
            failedTransactions: transactions.filter(tx => tx.status === 'failed').length,
            totalAmount: totalAmount,
            averageTransaction: completed.length > 0 ? totalAmount / completed.length : 0
        };
    },

    /**
     * إنشاء فاتورة
     */
    generateInvoice: function(transactionId) {
        const transaction = this.transactions.get(transactionId);
        if (!transaction) {
            throw new Error('المعاملة غير موجودة');
        }

        return {
            invoiceNumber: 'INV-' + transactionId,
            date: new Date(transaction.createdAt).toLocaleDateString('ar-SA'),
            customer: `User ${transaction.userId}`,
            items: transaction.items,
            subtotal: transaction.amount,
            tax: transaction.tax,
            total: transaction.total,
            paymentMethod: transaction.paymentMethod,
            transactionId: transaction.transactionId
        };
    }
};

// تصدير النظام إلى النطاق العام
window.PaymentSystem = PaymentSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (window.AuthSystem && window.AuthSystem.currentUser) {
            PaymentSystem.init();
        }
    }, 1500);
});

console.log('💰 نظام الدفع تم تحميله بنجاح');