/**
 * 📦 نظام تفاصيل الباقات - Package Details System
 * نظام عرض وإدارة تفاصيل الباقات والعروض الخاصة
 * @version 1.0.0
 */

const PackageDetailsSystem = {
    config: {
        systemName: "PackageDetailsSystem",
        version: "1.0.0",
        currency: "SAR",
        enableComparison: true,
        enableDiscountCalculator: true,
        maxPackagesPerComparison: 4,
        cacheDuration: 300000 // 5 دقائق
    },

    isInitialized: false,
    packages: new Map(),
    packageCategories: new Map(),
    userFavorites: new Map(),
    comparisonList: new Set(),
    packageReviews: new Map(),

    /**
     * تهيئة نظام تفاصيل الباقات
     */
    init: function() {
        if (this.isInitialized) {
            console.warn('📦 نظام تفاصيل الباقات مفعل بالفعل');
            return true;
        }

        try {
            console.log('🚀 تهيئة نظام تفاصيل الباقات...');

            // تحميل بيانات الباقات
            this._loadPackagesData();

            // التكامل مع نظام بيانات الألعاب
            if (window.GamesDataSystem) {
                this._integrateWithGamesData();
            }

            // التكامل مع نظام الدفع
            if (window.PaymentSystem) {
                this._integrateWithPayment();
            }

            // التكامل مع نظام المكافآت
            if (window.RewardsSystem) {
                this._integrateWithRewards();
            }

            // التكامل مع نظام الإشعارات
            if (window.NotificationSystem) {
                this._integrateWithNotifications();
            }

            // تحميل بيانات المستخدم
            this._loadUserData();

            this.isInitialized = true;
            console.log('✅ نظام تفاصيل الباقات مفعل بنجاح');
            
            return true;

        } catch (error) {
            console.error('❌ فشل في تهيئة نظام تفاصيل الباقات:', error);
            this._handleError(error);
            return false;
        }
    },

    /**
     * تحميل بيانات الباقات
     */
    _loadPackagesData: function() {
        const packages = [
            {
                id: "package_1",
                name: "الباقة الذهبية",
                description: "باقة شاملة تحتوي على أفضل الألعاب والمزايا الحصرية",
                type: "premium",
                category: "gaming",
                price: 199.99,
                originalPrice: 299.99,
                currency: "SAR",
                discount: 33,
                duration: 30, // أيام
                features: [
                    "10 ألعاب مميزة",
                    "2000 عملة ذهبية",
                    "5 صناديق غامضة",
                    "باس موسمي مجاني",
                    "دعم فني مميز",
                    "خوادم سريعة"
                ],
                games: ["game_1", "game_3", "game_4"],
                includes: [
                    "ببجي موبايل - الإصدار الكامل",
                    "كول أوف ديوتي - جميع الحزم",
                    "فيفا موبايل - بطاقة النجوم"
                ],
                requirements: {
                    storage: "15GB",
                    ram: "4GB",
                    internet: "10Mbps"
                },
                images: {
                    main: "/images/packages/gold_package.jpg",
                    gallery: [
                        "/images/packages/gold_1.jpg",
                        "/images/packages/gold_2.jpg"
                    ]
                },
                stats: {
                    totalValue: 450.00,
                    savings: 150.00,
                    popularity: 95,
                    satisfaction: 4.8
                },
                limitations: {
                    maxDevices: 3,
                    simultaneousUsage: 1,
                    regionalRestrictions: false
                },
                tags: ["شهرية", "مميزة", "شاملة"],
                isFeatured: true,
                isBestSeller: true,
                isNew: false,
                validity: "renewable",
                autoRenew: true,
                createdAt: "2024-01-01",
                updatedAt: "2024-01-20"
            },
            {
                id: "package_2",
                name: "باقة البطل",
                description: "باقة متوسطة تناسب اللاعبين المحترفين",
                type: "standard",
                category: "gaming",
                price: 99.99,
                originalPrice: 149.99,
                currency: "SAR",
                discount: 25,
                duration: 30,
                features: [
                    "5 ألعاب مميزة",
                    "1000 عملة ذهبية",
                    "3 صناديق غامضة",
                    "خصم 50% على الباس الموسمي",
                    "دعم فني سريع"
                ],
                games: ["game_1", "game_3"],
                includes: [
                    "ببجي موبايل - الإصدار الأساسي",
                    "كول أوف ديوتي - حزمة الأسلحة"
                ],
                requirements: {
                    storage: "10GB",
                    ram: "3GB",
                    internet: "5Mbps"
                },
                images: {
                    main: "/images/packages/champion_package.jpg",
                    gallery: [
                        "/images/packages/champion_1.jpg"
                    ]
                },
                stats: {
                    totalValue: 220.00,
                    savings: 50.00,
                    popularity: 85,
                    satisfaction: 4.5
                },
                limitations: {
                    maxDevices: 2,
                    simultaneousUsage: 1,
                    regionalRestrictions: false
                },
                tags: ["شهرية", "متوسطة", "اقتصادية"],
                isFeatured: false,
                isBestSeller: true,
                isNew: false,
                validity: "renewable",
                autoRenew: true,
                createdAt: "2024-01-05",
                updatedAt: "2024-01-18"
            },
            {
                id: "package_3",
                name: "باقة المبتدئ",
                description: "باقة مثالية للاعبين الجدد",
                type: "basic",
                category: "gaming",
                price: 49.99,
                originalPrice: 79.99,
                currency: "SAR",
                discount: 37,
                duration: 30,
                features: [
                    "3 ألعاب أساسية",
                    "500 عملة ذهبية",
                    "صندوق غامض واحد",
                    "خصم 25% على الباس الموسمي",
                    "دعم فني أساسي"
                ],
                games: ["game_1", "game_2"],
                includes: [
                    "ببجي موبايل - النسخة المجانية",
                    "فري فاير - حزمة البداية"
                ],
                requirements: {
                    storage: "8GB",
                    ram: "2GB",
                    internet: "3Mbps"
                },
                images: {
                    main: "/images/packages/beginner_package.jpg",
                    gallery: [
                        "/images/packages/beginner_1.jpg"
                    ]
                },
                stats: {
                    totalValue: 120.00,
                    savings: 30.00,
                    popularity: 75,
                    satisfaction: 4.2
                },
                limitations: {
                    maxDevices: 1,
                    simultaneousUsage: 1,
                    regionalRestrictions: false
                },
                tags: ["شهرية", "مبتدئ", "اقتصادية"],
                isFeatured: false,
                isBestSeller: false,
                isNew: true,
                validity: "renewable",
                autoRenew: false,
                createdAt: "2024-01-15",
                updatedAt: "2024-01-20"
            },
            {
                id: "package_4",
                name: "الباقة السنوية الذهبية",
                description: "اشتراك سنوي مع خصم كبير ومزايا حصرية",
                type: "premium",
                category: "subscription",
                price: 1999.99,
                originalPrice: 2999.99,
                currency: "SAR",
                discount: 33,
                duration: 365,
                features: [
                    "جميع الألعاب غير محدود",
                    "10000 عملة ذهبية شهرياً",
                    "صناديق غامضة أسبوعية",
                    "جميع الباسات الموسمية مجانية",
                    "دعم فني على مدار الساعة",
                    "خوادم مخصصة",
                    "محتوى حصري"
                ],
                games: ["all"],
                includes: [
                    "جميع الألعاب الحالية والمستقبلية",
                    "مزايا حصرية للمشتركين",
                    "دعم فني متميز"
                ],
                requirements: {
                    storage: "20GB",
                    ram: "6GB",
                    internet: "20Mbps"
                },
                images: {
                    main: "/images/packages/annual_gold.jpg",
                    gallery: [
                        "/images/packages/annual_1.jpg",
                        "/images/packages/annual_2.jpg"
                    ]
                },
                stats: {
                    totalValue: 3600.00,
                    savings: 1000.00,
                    popularity: 90,
                    satisfaction: 4.9
                },
                limitations: {
                    maxDevices: 5,
                    simultaneousUsage: 2,
                    regionalRestrictions: false
                },
                tags: ["سنوية", "مميزة", "غير محدود"],
                isFeatured: true,
                isBestSeller: false,
                isNew: false,
                validity: "fixed",
                autoRenew: true,
                createdAt: "2024-01-01",
                updatedAt: "2024-01-10"
            },
            {
                id: "package_5",
                name: "باقة الألعاب العائلية",
                description: "باقة مثالية للعائلات والأطفال",
                type: "family",
                category: "family",
                price: 149.99,
                originalPrice: 199.99,
                currency: "SAR",
                discount: 25,
                duration: 30,
                features: [
                    "8 ألعاب عائلية",
                    "مراقبة أبوية",
                    "محدد وقت اللعب",
                    "ألعاب تعليمية",
                    "دعم متخصص"
                ],
                games: ["game_4", "game_6", "game_7"],
                includes: [
                    "ألعاب مناسبة لجميع الأعمار",
                    "أدوات مراقبة للأهل",
                    "محتوى تعليمي"
                ],
                requirements: {
                    storage: "12GB",
                    ram: "3GB",
                    internet: "5Mbps"
                },
                images: {
                    main: "/images/packages/family_package.jpg",
                    gallery: [
                        "/images/packages/family_1.jpg"
                    ]
                },
                stats: {
                    totalValue: 280.00,
                    savings: 50.00,
                    popularity: 80,
                    satisfaction: 4.6
                },
                limitations: {
                    maxDevices: 4,
                    simultaneousUsage: 2,
                    regionalRestrictions: false,
                    ageRestriction: true
                },
                tags: ["عائلية", "آمنة", "تعليمية"],
                isFeatured: false,
                isBestSeller: false,
                isNew: true,
                validity: "renewable",
                autoRenew: true,
                createdAt: "2024-01-12",
                updatedAt: "2024-01-19"
            }
        ];

        packages.forEach(pkg => {
            this.packages.set(pkg.id, pkg);
        });

        // تحميل الفئات
        this._loadPackageCategories();

        console.log(`✅ تم تحميل ${this.packages.size} باقة`);
    },

    /**
     * تحميل فئات الباقات
     */
    _loadPackageCategories: function() {
        const categories = [
            { id: "gaming", name: "ألعاب", icon: "🎮", count: 3 },
            { id: "subscription", name: "اشتراكات", icon: "📅", count: 1 },
            { id: "family", name: "عائلية", icon: "👨‍👩‍👧‍👦", count: 1 },
            { id: "premium", name: "مميزة", icon: "⭐", count: 2 },
            { id: "budget", name: "اقتصادية", icon: "💸", count: 2 }
        ];

        categories.forEach(category => {
            this.packageCategories.set(category.id, category);
        });
    },

    /**
     * التكامل مع نظام بيانات الألعاب
     */
    _integrateWithGamesData: function() {
        const gamesData = window.GamesDataSystem;
        
        this.getPackageGamesDetails = (packageId) => {
            const pkg = this.packages.get(packageId);
            if (!pkg) return [];
            
            return pkg.games.map(gameId => {
                return gamesData.getGame(gameId) || { id: gameId, name: "لعبة غير معروفة" };
            }).filter(game => game);
        };

        console.log('✅ تم التكامل مع نظام بيانات الألعاب');
    },

    /**
     * التكامل مع نظام الدفع
     */
    _integrateWithPayment: function() {
        const payment = window.PaymentSystem;
        
        this.purchasePackage = async (packageId, userId, paymentMethod) => {
            const pkg = this.packages.get(packageId);
            if (!pkg) {
                throw new Error('الباقة غير موجودة');
            }

            const orderData = {
                userId: userId,
                amount: pkg.price,
                items: [
                    {
                        type: 'package',
                        id: packageId,
                        name: pkg.name,
                        price: pkg.price,
                        quantity: 1,
                        duration: pkg.duration
                    }
                ]
            };

            const result = await payment.createPayment(orderData);
            
            if (result.success) {
                // معالجة الدفع
                const paymentResult = await payment.processPayment(result.paymentId, paymentMethod, {});
                
                if (paymentResult.success) {
                    this._activateUserPackage(userId, packageId);
                    return { success: true, package: pkg };
                }
            }
            
            return { success: false, error: result.error };
        };

        console.log('✅ تم التكامل مع نظام الدفع');
    },

    /**
     * التكامل مع نظام المكافآت
     */
    _integrateWithRewards: function() {
        const rewards = window.RewardsSystem;
        
        this._givePackagePurchaseReward = (userId, pkg) => {
            const points = Math.floor(pkg.price * 3); // 3 نقاط لكل ريال
            rewards.giveReward(userId, {
                type: 'package_purchase',
                points: points,
                message: `مكافأة شراء باقة ${pkg.name}`
            });
        };

        console.log('✅ تم التكامل مع نظام المكافآت');
    },

    /**
     * التكامل مع نظام الإشعارات
     */
    _integrateWithNotifications: function() {
        const notifications = window.NotificationSystem;
        
        this.sendPackageNotification = (userId, title, message, type = 'info') => {
            notifications.create({
                title: title,
                message: message,
                type: type,
                userId: userId
            });
        };

        console.log('✅ تم التكامل مع نظام الإشعارات');
    },

    /**
     * تحميل بيانات المستخدم
     */
    _loadUserData: function() {
        try {
            const savedFavorites = localStorage.getItem('package_favorites');
            if (savedFavorites) {
                this.userFavorites = new Map(JSON.parse(savedFavorites));
            }

            const savedComparison = localStorage.getItem('package_comparison');
            if (savedComparison) {
                this.comparisonList = new Set(JSON.parse(savedComparison));
            }
        } catch (error) {
            console.warn('⚠️ فشل في تحميل بيانات المستخدم');
        }
    },

    /**
     * حفظ بيانات المستخدم
     */
    _saveUserData: function() {
        try {
            localStorage.setItem('package_favorites', JSON.stringify([...this.userFavorites]));
            localStorage.setItem('package_comparison', JSON.stringify([...this.comparisonList]));
        } catch (error) {
            console.warn('⚠️ فشل في حفظ بيانات المستخدم');
        }
    },

    /**
     * تفعيل باقة المستخدم
     */
    _activateUserPackage: function(userId, packageId) {
        const pkg = this.packages.get(packageId);
        
        // إعطاء مكافأة الشراء
        this._givePackagePurchaseReward(userId, pkg);
        
        // إرسال إشعار
        this.sendPackageNotification(
            userId,
            '🎉 تم تفعيل الباقة بنجاح',
            `تم تفعيل باقة ${pkg.name} بنجاح. استمتع بمزاياك الجديدة!`,
            'success'
        );

        console.log(`✅ تم تفعيل الباقة ${packageId} للمستخدم ${userId}`);
    },

    /**
     * معالجة الأخطاء
     */
    _handleError: function(error) {
        console.error('❌ خطأ في نظام تفاصيل الباقات:', error);
    },

    // ========== الوظائف العامة ==========

    /**
     * الحصول على جميع الباقات
     */
    getAllPackages: function(filters = {}) {
        let packages = Array.from(this.packages.values());
        
        if (filters.category) {
            packages = packages.filter(pkg => pkg.category === filters.category);
        }
        
        if (filters.type) {
            packages = packages.filter(pkg => pkg.type === filters.type);
        }
        
        if (filters.priceRange) {
            packages = packages.filter(pkg => 
                pkg.price >= filters.priceRange.min && 
                pkg.price <= filters.priceRange.max
            );
        }
        
        if (filters.isFeatured) {
            packages = packages.filter(pkg => pkg.isFeatured);
        }
        
        if (filters.isBestSeller) {
            packages = packages.filter(pkg => pkg.isBestSeller);
        }
        
        if (filters.isNew) {
            packages = packages.filter(pkg => pkg.isNew);
        }
        
        return packages;
    },

    /**
     * الحصول على باقة محددة
     */
    getPackage: function(packageId) {
        return this.packages.get(packageId);
    },

    /**
     * الحصول على الباقات المميزة
     */
    getFeaturedPackages: function() {
        return Array.from(this.packages.values()).filter(pkg => pkg.isFeatured);
    },

    /**
     * الحصول على الأكثر مبيعاً
     */
    getBestSellers: function() {
        return Array.from(this.packages.values()).filter(pkg => pkg.isBestSeller);
    },

    /**
     * الحصول على الباقات الجديدة
     */
    getNewPackages: function() {
        return Array.from(this.packages.values()).filter(pkg => pkg.isNew);
    },

    /**
     * الحصول على فئات الباقات
     */
    getPackageCategories: function() {
        return Array.from(this.packageCategories.values());
    },

    /**
     * إضافة/إزالة من المفضلة
     */
    toggleFavorite: function(userId, packageId) {
        const userFavorites = this.userFavorites.get(userId) || new Set();
        
        if (userFavorites.has(packageId)) {
            userFavorites.delete(packageId);
        } else {
            userFavorites.add(packageId);
        }
        
        this.userFavorites.set(userId, userFavorites);
        this._saveUserData();
        
        return userFavorites.has(packageId);
    },

    /**
     * الحصول على المفضلة
     */
    getFavorites: function(userId) {
        const userFavorites = this.userFavorites.get(userId) || new Set();
        return Array.from(userFavorites).map(id => this.packages.get(id)).filter(pkg => pkg);
    },

    /**
     * إضافة/إزالة من المقارنة
     */
    toggleComparison: function(packageId) {
        if (this.comparisonList.has(packageId)) {
            this.comparisonList.delete(packageId);
        } else {
            if (this.comparisonList.size >= this.config.maxPackagesPerComparison) {
                throw new Error(`لا يمكن إضافة أكثر من ${this.config.maxPackagesPerComparison} باقات للمقارنة`);
            }
            this.comparisonList.add(packageId);
        }
        
        this._saveUserData();
        return this.comparisonList.has(packageId);
    },

    /**
     * الحصول على قائمة المقارنة
     */
    getComparisonList: function() {
        return Array.from(this.comparisonList).map(id => this.packages.get(id)).filter(pkg => pkg);
    },

    /**
     * مقارنة الباقات
     */
    comparePackages: function(packageIds = null) {
        const packagesToCompare = packageIds ? 
            packageIds.map(id => this.packages.get(id)).filter(pkg => pkg) :
            this.getComparisonList();
        
        if (packagesToCompare.length < 2) {
            throw new Error('يجب اختيار باقتين على الأقل للمقارنة');
        }

        const comparison = {
            packages: packagesToCompare,
            features: this._getComparisonFeatures(packagesToCompare),
            prices: this._getComparisonPrices(packagesToCompare),
            recommendations: this._getComparisonRecommendations(packagesToCompare)
        };

        return comparison;
    },

    /**
     * الحصول على ميزات المقارنة
     */
    _getComparisonFeatures: function(packages) {
        const allFeatures = new Set();
        packages.forEach(pkg => {
            pkg.features.forEach(feature => allFeatures.add(feature));
        });

        return Array.from(allFeatures).map(feature => {
            const availability = packages.map(pkg => ({
                package: pkg.id,
                available: pkg.features.includes(feature)
            }));
            return { feature, availability };
        });
    },

    /**
     * الحصول على أسعار المقارنة
     */
    _getComparisonPrices: function(packages) {
        return packages.map(pkg => ({
            package: pkg.id,
            name: pkg.name,
            price: pkg.price,
            originalPrice: pkg.originalPrice,
            discount: pkg.discount,
            monthlyCost: pkg.duration ? (pkg.price / (pkg.duration / 30)).toFixed(2) : pkg.price,
            value: pkg.stats.totalValue
        }));
    },

    /**
     * الحصول على توصيات المقارنة
     */
    _getComparisonRecommendations: function(packages) {
        const sortedByValue = [...packages].sort((a, b) => {
            const aValue = a.stats.totalValue - a.price;
            const bValue = b.stats.totalValue - b.price;
            return bValue - aValue;
        });

        const sortedBySatisfaction = [...packages].sort((a, b) => 
            b.stats.satisfaction - a.stats.satisfaction
        );

        return {
            bestValue: sortedByValue[0],
            bestRated: sortedBySatisfaction[0],
            mostPopular: packages.reduce((best, current) => 
                current.stats.popularity > best.stats.popularity ? current : best
            )
        };
    },

    /**
     * حاسبة الخصومات
     */
    calculateDiscount: function(originalPrice, discountPrice) {
        const discount = ((originalPrice - discountPrice) / originalPrice) * 100;
        const savings = originalPrice - discountPrice;
        
        return {
            discount: Math.round(discount),
            savings: savings,
            originalPrice: originalPrice,
            finalPrice: discountPrice
        };
    },

    /**
     * الحصول على الباقات الموصى بها
     */
    getRecommendedPackages: function(userId, limit = 5) {
        const userFavorites = this.userFavorites.get(userId) || new Set();
        const favoriteCategories = new Set();
        
        // تحليل تفضيلات المستخدم
        userFavorites.forEach(packageId => {
            const pkg = this.packages.get(packageId);
            if (pkg) {
                favoriteCategories.add(pkg.category);
                favoriteCategories.add(pkg.type);
            }
        });

        let recommendations = Array.from(this.packages.values())
            .filter(pkg => !userFavorites.has(pkg.id))
            .sort((a, b) => {
                let scoreA = 0;
                let scoreB = 0;

                if (favoriteCategories.has(a.category)) scoreA += 3;
                if (favoriteCategories.has(a.type)) scoreA += 2;
                if (a.isBestSeller) scoreA += 1;
                if (a.isFeatured) scoreA += 1;

                if (favoriteCategories.has(b.category)) scoreB += 3;
                if (favoriteCategories.has(b.type)) scoreB += 2;
                if (b.isBestSeller) scoreB += 1;
                if (b.isFeatured) scoreB += 1;

                return scoreB - scoreA;
            });

        return recommendations.slice(0, limit);
    },

    /**
     * البحث في الباقات
     */
    searchPackages: function(query, filters = {}) {
        let results = Array.from(this.packages.values());
        
        if (query.trim()) {
            const searchTerm = query.toLowerCase();
            results = results.filter(pkg => 
                pkg.name.toLowerCase().includes(searchTerm) ||
                pkg.description.toLowerCase().includes(searchTerm) ||
                pkg.tags.some(tag => tag.toLowerCase().includes(searchTerm))
            );
        }

        // تطبيق الفلاتر
        if (filters.category) {
            results = results.filter(pkg => pkg.category === filters.category);
        }
        
        if (filters.priceRange) {
            results = results.filter(pkg => 
                pkg.price >= filters.priceRange.min && 
                pkg.price <= filters.priceRange.max
            );
        }
        
        if (filters.duration) {
            results = results.filter(pkg => pkg.duration === filters.duration);
        }

        return results;
    },

    /**
     * الحصول على إحصائيات الباقة
     */
    getPackageStats: function(packageId) {
        const pkg = this.packages.get(packageId);
        if (!pkg) return null;

        return {
            ...pkg.stats,
            dailyCost: (pkg.price / pkg.duration).toFixed(2),
            valueRatio: (pkg.stats.totalValue / pkg.price).toFixed(2),
            popularityRank: this._getPopularityRank(packageId)
        };
    },

    /**
     * الحصول على ترتيب الشعبية
     */
    _getPopularityRank: function(packageId) {
        const allPackages = Array.from(this.packages.values())
            .sort((a, b) => b.stats.popularity - a.stats.popularity);
        
        return allPackages.findIndex(pkg => pkg.id === packageId) + 1;
    },

    /**
     * إضافة تقييم للباقة
     */
    addPackageReview: function(packageId, userId, rating, comment) {
        const review = {
            id: 'review_' + Date.now(),
            packageId: packageId,
            userId: userId,
            rating: rating,
            comment: comment,
            createdAt: new Date().toISOString(),
            helpful: 0
        };

        const packageReviews = this.packageReviews.get(packageId) || [];
        packageReviews.push(review);
        this.packageReviews.set(packageId, packageReviews);

        // تحديث تقييم الباقة
        this._updatePackageRating(packageId);

        return review;
    },

    /**
     * تحديث تقييم الباقة
     */
    _updatePackageRating: function(packageId) {
        const reviews = this.packageReviews.get(packageId) || [];
        if (reviews.length === 0) return;

        const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
        const pkg = this.packages.get(packageId);
        
        if (pkg) {
            pkg.stats.satisfaction = Math.round(averageRating * 10) / 10;
        }
    },

    /**
     * الحصول على تقييمات الباقة
     */
    getPackageReviews: function(packageId, limit = 10) {
        return (this.packageReviews.get(packageId) || []).slice(0, limit);
    }
};

// تصدير النظام إلى النطاق العام
window.PackageDetailsSystem = PackageDetailsSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        PackageDetailsSystem.init();
    }, 1000);
});

console.log('📦 نظام تفاصيل الباقات تم تحميله بنجاح');