/**
 * 📱 نظام PWA - Progressive Web App
 * تحويل المتجر إلى تطبيق ويب تقدمي مع إمكانية التثبيت والعمل Offline
 * @version 1.0.0
 */

const PWA System = {
    config: {
        systemName: "PWA System",
        version: "1.0.0",
        cacheName: "game-store-pwa-v1.0.0",
        offlinePage: "/offline.html",
        apiCacheName: "game-store-api-v1.0.0",
        enablePushNotifications: true,
        enableBackgroundSync: true
    },

    isInitialized: false,
    deferredPrompt: null,
    isOnline: navigator.onLine,
    registration: null,

    /**
     * تهيئة نظام PWA
     */
    init: function() {
        if (this.isInitialized) {
            console.warn('📱 نظام PWA مفعل بالفعل');
            return true;
        }

        try {
            console.log('🚀 تهيئة نظام PWA...');

            // التسجيل في Service Worker
            this._registerServiceWorker();

            // إعداد إمكانية التثبيت
            this._setupInstallPrompt();

            // إدارة حالة الاتصال
            this._setupConnectionManagement();

            // التكامل مع نظام الإشعارات
            if (window.NotificationSystem) {
                this._integrateWithNotifications();
            }

            // التكامل مع نظام المكافآت
            if (window.RewardsSystem) {
                this._integrateWithRewards();
            }

            this.isInitialized = true;
            console.log('✅ نظام PWA مفعل بنجاح');
            
            this._showPWAReadyMessage();
            return true;

        } catch (error) {
            console.error('❌ فشل في تهيئة نظام PWA:', error);
            this._handleError(error);
            return false;
        }
    },

    /**
     * تسجيل Service Worker
     */
    _registerServiceWorker: async function() {
        if ('serviceWorker' in navigator) {
            try {
                this.registration = await navigator.serviceWorker.register('/sw.js', {
                    scope: '/'
                });

                console.log('✅ Service Worker مسجل بنجاح:', this.registration);

                // تحديث Service Worker
                this._setupServiceWorkerUpdates();

            } catch (error) {
                console.error('❌ فشل في تسجيل Service Worker:', error);
                throw error;
            }
        } else {
            console.warn('⚠️ Service Worker غير مدعوم في هذا المتصفح');
        }
    },

    /**
     * إعداد إشعار التثبيت
     */
    _setupInstallPrompt: function() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            
            // إظهار زر التثبيت
            this._showInstallButton();
            
            console.log('📱 تطبيق جاهز للتثبيت');
        });

        // تتبع التثبيت الناجح
        window.addEventListener('appinstalled', (evt) => {
            this.deferredPrompt = null;
            console.log('🎉 تم تثبيت التطبيق بنجاح');
            
            // مكافأة المستخدم عند التثبيت
            this._rewardUserForInstall();
        });
    },

    /**
     * إدارة حالة الاتصال
     */
    _setupConnectionManagement: function() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            this._onConnectionRestored();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this._onConnectionLost();
        });
    },

    /**
     * التكامل مع نظام الإشعارات
     */
    _integrateWithNotifications: function() {
        const notifications = window.NotificationSystem;
        
        // طلب إذن الإشعارات
        this.requestNotificationPermission = async () => {
            if ('Notification' in window && Notification.permission === 'default') {
                const permission = await Notification.requestPermission();
                
                if (permission === 'granted') {
                    notifications.create({
                        title: 'الإشعارات مفعلة',
                        message: 'يمكنك الآن تلقي إشعارات من المتجر',
                        type: 'success'
                    });
                }
                
                return permission;
            }
            return Notification.permission;
        };

        // إرسال إشعار PWA
        this.sendPWANotification = (title, options) => {
            if (Notification.permission === 'granted') {
                new Notification(title, options);
            }
        };

        console.log('✅ تم التكامل مع نظام الإشعارات');
    },

    /**
     * التكامل مع نظام المكافآت
     */
    _integrateWithRewards: function() {
        const rewards = window.RewardsSystem;
        
        this._rewardUserForInstall = () => {
            if (window.AuthSystem && window.AuthSystem.currentUser) {
                rewards.giveReward(window.AuthSystem.currentUser.id, {
                    type: 'pwa_install',
                    points: 50,
                    message: 'مكافأة تثبيت التطبيق'
                });
            }
        };

        console.log('✅ تم التكامل مع نظام المكافآت');
    },

    /**
     * إظهار زر التثبيت
     */
    _showInstallButton: function() {
        // إنشاء زر التثبيت ديناميكياً
        const installButton = document.createElement('button');
        installButton.id = 'pwa-install-button';
        installButton.innerHTML = `
            <span>📱 تثبيت التطبيق</span>
            <small>استمتع بتجربة أفضل</small>
        `;
        installButton.className = 'pwa-install-btn';
        
        installButton.addEventListener('click', () => {
            this._showInstallPrompt();
        });

        // إضافة الزر للصفحة
        const existingButton = document.getElementById('pwa-install-button');
        if (!existingButton) {
            document.body.appendChild(installButton);
            
            // إخفاء الزر تلقائياً بعد 10 ثواني
            setTimeout(() => {
                this._hideInstallButton();
            }, 10000);
        }
    },

    /**
     * إظهار نافذة التثبيت
     */
    _showInstallPrompt: async function() {
        if (this.deferredPrompt) {
            this.deferredPrompt.prompt();
            
            const { outcome } = await this.deferredPrompt.userChoice;
            console.log(`📱 نتيجة التثبيت: ${outcome}`);
            
            this.deferredPrompt = null;
            this._hideInstallButton();
        }
    },

    /**
     * إخفاء زر التثبيت
     */
    _hideInstallButton: function() {
        const installButton = document.getElementById('pwa-install-button');
        if (installButton) {
            installButton.style.display = 'none';
        }
    },

    /**
     * عند استعادة الاتصال
     */
    _onConnectionRestored: function() {
        console.log('🌐 تم استعادة الاتصال بالإنترنت');
        
        // إشعار المستخدم
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'الاتصال restored',
                message: 'تم استعادة الاتصال بالإنترنت',
                type: 'success'
            });
        }

        // مزامنة البيانات
        this._syncOfflineData();
    },

    /**
     * عند فقدان الاتصال
     */
    _onConnectionLost: function() {
        console.warn('⚠️ فقدان الاتصال بالإنترنت');
        
        // إشعار المستخدم
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'أنت غير متصل',
                message: 'التطبيق يعمل في الوضع Offline',
                type: 'warning'
            });
        }
    },

    /**
     * مزامنة البيانات المحفوظة
     */
    _syncOfflineData: async function() {
        try {
            // الحصول على البيانات المحفوظة من IndexedDB
            const offlineActions = await this._getOfflineActions();
            
            if (offlineActions.length > 0) {
                console.log(`🔄 مزامنة ${offlineActions.length} إجراء`);
                
                // تنفيذ الإجراءات المحفوظة
                for (const action of offlineActions) {
                    await this._executeOfflineAction(action);
                }
                
                // مسح البيانات بعد المزامنة
                await this._clearOfflineActions();
                
                // إشعار المستخدم
                if (window.NotificationSystem) {
                    window.NotificationSystem.create({
                        title: 'المزامنة مكتملة',
                        message: `تمت مزامنة ${offlineActions.length} إجراء`,
                        type: 'success'
                    });
                }
            }
        } catch (error) {
            console.error('❌ فشل في مزامنة البيانات:', error);
        }
    },

    /**
     * الحصول على الإجراءات المحفوظة
     */
    _getOfflineActions: async function() {
        // تنفيذ منطق جلب البيانات من IndexedDB
        return [];
    },

    /**
     * تنفيذ الإجراء المحفوظ
     */
    _executeOfflineAction: async function(action) {
        // تنفيذ منطق معالجة الإجراءات
        console.log('🔄 تنفيذ إجراء محفوظ:', action);
    },

    /**
     * مسح الإجراءات المحفوظة
     */
    _clearOfflineActions: async function() {
        // تنفيذ منطق مسح البيانات من IndexedDB
    },

    /**
     * إعداد تحديثات Service Worker
     */
    _setupServiceWorkerUpdates: function() {
        if (this.registration) {
            this.registration.addEventListener('updatefound', () => {
                const newWorker = this.registration.installing;
                
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        this._showUpdateReady();
                    }
                });
            });
        }

        // التحقق من التحديثات دورياً
        setInterval(() => {
            this._checkForUpdates();
        }, 24 * 60 * 60 * 1000); // كل 24 ساعة
    },

    /**
     * التحقق من التحديثات
     */
    _checkForUpdates: async function() {
        if (this.registration) {
            await this.registration.update();
        }
    },

    /**
     * إشعار بتوفر تحديث
     */
    _showUpdateReady: function() {
        if (window.NotificationSystem) {
            const notification = window.NotificationSystem.create({
                title: 'تحديث جديد متاح',
                message: 'انقر لتحديث التطبيق',
                type: 'info',
                actions: [
                    {
                        title: 'تحديث',
                        action: () => {
                            window.location.reload();
                        }
                    }
                ]
            });

            // تحديث تلقائي بعد 30 ثانية إذا لم يتفاعل المستخدم
            setTimeout(() => {
                if (!notification.dismissed) {
                    window.location.reload();
                }
            }, 30000);
        }
    },

    /**
     * إظهار رسالة جاهزية PWA
     */
    _showPWAReadyMessage: function() {
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'التطبيق جاهز',
                message: 'يمكنك تثبيت التطبيق لتجربة أفضل',
                type: 'info',
                duration: 5000
            });
        }
    },

    /**
     * معالجة الأخطاء
     */
    _handleError: function(error) {
        console.error('❌ خطأ في نظام PWA:', error);
        
        if (window.NotificationSystem) {
            window.NotificationSystem.create({
                title: 'خطأ في نظام PWA',
                message: error.message,
                type: 'error'
            });
        }
    },

    // ========== الوظائف العامة ==========

    /**
     * تثبيت التطبيق
     */
    installApp: function() {
        return this._showInstallPrompt();
    },

    /**
     * التحقق مما إذا كان التطبيق مثبتاً
     */
    isAppInstalled: function() {
        return window.matchMedia('(display-mode: standalone)').matches || 
               window.navigator.standalone ||
               document.referrer.includes('android-app://');
    },

    /**
     * فتح التطبيق
     */
    openApp: function() {
        if (this.isAppInstalled()) {
            window.location.href = window.location.origin;
        }
    },

    /**
     * الحصول على معلومات PWA
     */
    getPWAInfo: function() {
        return {
            isInitialized: this.isInitialized,
            isOnline: this.isOnline,
            isInstalled: this.isAppInstalled(),
            supportsPWA: 'serviceWorker' in navigator && 'PushManager' in window,
            notificationPermission: Notification.permission,
            storageEstimate: this._getStorageEstimate()
        };
    },

    /**
     * تقدير مساحة التخزين
     */
    _getStorageEstimate: async function() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    used: estimate.usage,
                    quota: estimate.quota,
                    percentage: (estimate.usage / estimate.quota * 100).toFixed(2)
                };
            } catch (error) {
                console.error('❌ فشل في تقدير المساحة:', error);
            }
        }
        return null;
    },

    /**
     * مسح ذاكرة التخزين المؤقت
     */
    clearCache: async function() {
        if ('caches' in window) {
            try {
                const cacheNames = await caches.keys();
                await Promise.all(
                    cacheNames.map(cacheName => caches.delete(cacheName))
                );
                
                console.log('✅ تم مسح ذاكرة التخزين المؤقت');
                
                if (window.NotificationSystem) {
                    window.NotificationSystem.create({
                        title: 'تم مسح الذاكرة',
                        message: 'تم مسح ذاكرة التخزين المؤقت بنجاح',
                        type: 'success'
                    });
                }
                
                return true;
            } catch (error) {
                console.error('❌ فشل في مسح الذاكرة:', error);
                return false;
            }
        }
        return false;
    },

    /**
     * إضافة للشاشة الرئيسية
     */
    addToHomeScreen: function() {
        return this.installApp();
    }
};

// Service Worker Code (sw.js)
const ServiceWorkerCode = `
// 📱 Service Worker لمتجر الألعاب
const CACHE_NAME = 'game-store-pwa-v1.0.0';
const API_CACHE_NAME = 'game-store-api-v1.0.0';
const OFFLINE_PAGE = '/offline.html';

// الملفات التي سيتم تخزينها مسبقاً
const PRECACHE_ASSETS = [
    '/',
    '/offline.html',
    '/css/main.css',
    '/js/main.js',
    '/js/auth.js',
    '/images/logo.png',
    '/images/offline.png'
];

// تثبيت Service Worker
self.addEventListener('install', (event) => {
    console.log('✅ Service Worker installed');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                return cache.addAll(PRECACHE_ASSETS);
            })
            .then(() => {
                return self.skipWaiting();
            })
    );
});

// تفعيل Service Worker
self.addEventListener('activate', (event) => {
    console.log('🚀 Service Worker activated');
    
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME && cacheName !== API_CACHE_NAME) {
                        console.log('🗑️ Deleting old cache:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// اعتراض الطلبات
self.addEventListener('fetch', (event) => {
    // طلبات API
    if (event.request.url.includes('/api/')) {
        event.respondWith(
            caches.open(API_CACHE_NAME).then((cache) => {
                return fetch(event.request)
                    .then((response) => {
                        // تخزين الاستجابة في الذاكرة المؤقتة
                        if (response.status === 200) {
                            cache.put(event.request, response.clone());
                        }
                        return response;
                    })
                    .catch(() => {
                        // العودة إلى الذاكرة المؤقتة عند عدم الاتصال
                        return cache.match(event.request);
                    });
            })
        );
    } else {
        // طلبات العادية
        event.respondWith(
            caches.match(event.request)
                .then((response) => {
                    if (response) {
                        return response;
                    }
                    
                    return fetch(event.request)
                        .then((response) => {
                            // التحقق من أن الاستجابة صالحة للتخزين
                            if (!response || response.status !== 200 || response.type !== 'basic') {
                                return response;
                            }
                            
                            const responseToCache = response.clone();
                            
                            caches.open(CACHE_NAME)
                                .then((cache) => {
                                    cache.put(event.request, responseToCache);
                                });
                            
                            return response;
                        })
                        .catch(() => {
                            // عرض صفحة Offline للطلبات التصفح
                            if (event.request.mode === 'navigate') {
                                return caches.match(OFFLINE_PAGE);
                            }
                        });
                })
        );
    }
});

// معالجة إشعارات Push
self.addEventListener('push', (event) => {
    if (!event.data) return;
    
    const data = event.data.json();
    const options = {
        body: data.body,
        icon: '/images/icon-192.png',
        badge: '/images/badge-72.png',
        vibrate: [100, 50, 100],
        data: {
            url: data.url || '/'
        },
        actions: [
            {
                action: 'open',
                title: 'فتح التطبيق'
            },
            {
                action: 'close',
                title: 'إغلاق'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// النقر على الإشعارات
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.action === 'open') {
        event.waitUntil(
            clients.openWindow(event.notification.data.url)
        );
    }
});
`;

// تصدير النظام إلى النطاق العام
window.PWASystem = PWASystem;

// إنشاء ملف Service Worker ديناميكياً
if ('serviceWorker' in navigator) {
    // يمكن إنشاء ملف sw.js ديناميكياً أو استخدام ملف منفصل
}

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        PWASystem.init();
    }, 2000);
});

console.log('📱 نظام PWA تم تحميله بنجاح');