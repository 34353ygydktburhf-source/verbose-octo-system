/**
 * 🎮 نظام بيانات الألعاب - Games Data System
 * نظام إدارة قاعدة بيانات الألعاب والباقات والعروض
 * @version 1.0.0
 */

const GamesDataSystem = {
    config: {
        systemName: "GamesDataSystem",
        version: "1.0.0",
        defaultCurrency: "SAR",
        cacheDuration: 300000, // 5 دقائق
        maxSearchResults: 50,
        enableFilters: true,
        enableRecommendations: true
    },

    isInitialized: false,
    games: new Map(),
    categories: new Map(),
    bundles: new Map(),
    promotions: new Map(),
    searchIndex: new Map(),
    userPreferences: new Map(),

    /**
     * تهيئة نظام بيانات الألعاب
     */
    init: function() {
        if (this.isInitialized) {
            console.warn('🎮 نظام بيانات الألعاب مفعل بالفعل');
            return true;
        }

        try {
            console.log('🚀 تهيئة نظام بيانات الألعاب...');

            // تحميل البيانات الأولية
            this._loadInitialData();

            // التكامل مع نظام المصادقة
            if (window.AuthSystem) {
                this._integrateWithAuth();
            }

            // التكامل مع نظام الدفع
            if (window.PaymentSystem) {
                this._integrateWithPayment();
            }

            // التكامل مع نظام المكافآت
            if (window.RewardsSystem) {
                this._integrateWithRewards();
            }

            // بناء فهرس البحث
            this._buildSearchIndex();

            // بدء تحديث البيانات التلقائي
            this._startAutoUpdate();

            this.isInitialized = true;
            console.log('✅ نظام بيانات الألعاب مفعل بنجاح');
            
            return true;

        } catch (error) {
            console.error('❌ فشل في تهيئة نظام بيانات الألعاب:', error);
            this._handleError(error);
            return false;
        }
    },

    /**
     * تحميل البيانات الأولية
     */
    _loadInitialData: function() {
        // تحميل الألعاب
        this._loadGamesData();
        
        // تحميل الفئات
        this._loadCategories();
        
        // تحميل الباقات
        this._loadBundles();
        
        // تحميل العروض
        this._loadPromotions();
    },

    /**
     * تحميل بيانات الألعاب
     */
    _loadGamesData: function() {
        const sampleGames = [
            {
                id: "game_1",
                name: "ببجي موبايل",
                description: "لعبة باتل رويال شهيرة بمشاركة 100 لاعب",
                developer: "Krafton",
                publisher: "Krafton",
                price: 0,
                originalPrice: 0,
                currency: "SAR",
                category: "battle_royale",
                tags: ["مجاني", "متعدد", "شوتر"],
                rating: 4.8,
                ratingCount: 2500000,
                downloads: "500M+",
                size: "2.4 GB",
                version: "2.8.0",
                ageRating: "16+",
                languages: ["العربية", "الإنجليزية"],
                images: {
                    thumbnail: "/images/games/pubg_thumb.jpg",
                    cover: "/images/games/pubg_cover.jpg",
                    screenshots: [
                        "/images/games/pubg_ss1.jpg",
                        "/images/games/pubg_ss2.jpg"
                    ]
                },
                features: ["متعدد اللاعبين", "PvP", "شوتر"],
                requirements: {
                    android: "7.0+",
                    ios: "12.0+",
                    storage: "3GB"
                },
                isFeatured: true,
                isNew: false,
                isOnSale: false,
                releaseDate: "2020-03-12",
                lastUpdated: "2024-01-15"
            },
            {
                id: "game_2",
                name: "فري فاير",
                description: "لعبة باتل رويال سريعة بمشاركة 50 لاعب",
                developer: "Garena",
                publisher: "Garena",
                price: 0,
                originalPrice: 0,
                currency: "SAR",
                category: "battle_royale",
                tags: ["مجاني", "خفيف", "شوتر"],
                rating: 4.5,
                ratingCount: 1800000,
                downloads: "300M+",
                size: "1.2 GB",
                version: "1.98.1",
                ageRating: "12+",
                languages: ["العربية", "الإنجليزية"],
                images: {
                    thumbnail: "/images/games/freefire_thumb.jpg",
                    cover: "/images/games/freefire_cover.jpg",
                    screenshots: [
                        "/images/games/freefire_ss1.jpg",
                        "/images/games/freefire_ss2.jpg"
                    ]
                },
                features: ["متعدد اللاعبين", "PvP", "شوتر"],
                requirements: {
                    android: "5.0+",
                    ios: "10.0+",
                    storage: "1.5GB"
                },
                isFeatured: false,
                isNew: false,
                isOnSale: false,
                releaseDate: "2019-08-20",
                lastUpdated: "2024-01-10"
            },
            {
                id: "game_3",
                name: "كول أوف ديوتي",
                description: "لعبة شوتر تكتيكي من سلسلة كول أوف ديوتي الشهيرة",
                developer: "Activision",
                publisher: "Activision",
                price: 29.99,
                originalPrice: 39.99,
                currency: "SAR",
                category: "fps",
                tags: ["مدفوع", "شوتر", "تكتيكي"],
                rating: 4.7,
                ratingCount: 1200000,
                downloads: "200M+",
                size: "3.1 GB",
                version: "1.0.35",
                ageRating: "17+",
                languages: ["العربية", "الإنجليزية"],
                images: {
                    thumbnail: "/images/games/cod_thumb.jpg",
                    cover: "/images/games/cod_cover.jpg",
                    screenshots: [
                        "/images/games/cod_ss1.jpg",
                        "/images/games/cod_ss2.jpg"
                    ]
                },
                features: ["متعدد اللاعبين", "PvP", "شوتر تكتيكي"],
                requirements: {
                    android: "8.0+",
                    ios: "13.0+",
                    storage: "4GB"
                },
                isFeatured: true,
                isNew: true,
                isOnSale: true,
                discount: 25,
                releaseDate: "2023-12-15",
                lastUpdated: "2024-01-20"
            },
            {
                id: "game_4",
                name: "فيفا موبايل",
                description: "لعبة كرة القدم الرسمية من EA Sports",
                developer: "EA Sports",
                publisher: "Electronic Arts",
                price: 19.99,
                originalPrice: 24.99,
                currency: "SAR",
                category: "sports",
                tags: ["رياضة", "كرة قدم", "محاكاة"],
                rating: 4.6,
                ratingCount: 950000,
                downloads: "150M+",
                size: "2.8 GB",
                version: "24.1.01",
                ageRating: "3+",
                languages: ["العربية", "الإنجليزية"],
                images: {
                    thumbnail: "/images/games/fifa_thumb.jpg",
                    cover: "/images/games/fifa_cover.jpg",
                    screenshots: [
                        "/images/games/fifa_ss1.jpg",
                        "/images/games/fifa_ss2.jpg"
                    ]
                },
                features: ["متعدد اللاعبين", "PvP", "محاكاة"],
                requirements: {
                    android: "7.0+",
                    ios: "12.0+",
                    storage: "3GB"
                },
                isFeatured: false,
                isNew: false,
                isOnSale: true,
                discount: 20,
                releaseDate: "2023-09-28",
                lastUpdated: "2024-01-18"
            },
            {
                id: "game_5",
                name: "ببجي موبايل لايت",
                description: "نسخة أخف من ببجي موبايل للأجهزة المتوسطة",
                developer: "Krafton",
                publisher: "Krafton",
                price: 0,
                originalPrice: 0,
                currency: "SAR",
                category: "battle_royale",
                tags: ["مجاني", "خفيف", "شوتر"],
                rating: 4.4,
                ratingCount: 850000,
                downloads: "100M+",
                size: "800 MB",
                version: "1.9.0",
                ageRating: "16+",
                languages: ["العربية", "الإنجليزية"],
                images: {
                    thumbnail: "/images/games/pubgl_thumb.jpg",
                    cover: "/images/games/pubgl_cover.jpg",
                    screenshots: [
                        "/images/games/pubgl_ss1.jpg",
                        "/images/games/pubgl_ss2.jpg"
                    ]
                },
                features: ["متعدد اللاعبين", "PvP", "شوتر"],
                requirements: {
                    android: "5.0+",
                    ios: "10.0+",
                    storage: "1GB"
                },
                isFeatured: false,
                isNew: true,
                isOnSale: false,
                releaseDate: "2024-01-05",
                lastUpdated: "2024-01-20"
            }
        ];

        sampleGames.forEach(game => {
            this.games.set(game.id, game);
        });

        console.log(`✅ تم تحميل ${this.games.size} لعبة`);
    },

    /**
     * تحميل الفئات
     */
    _loadCategories: function() {
        const categories = [
            { id: "battle_royale", name: "باتل رويال", icon: "🎯", count: 12 },
            { id: "fps", name: "ألعاب الرماية", icon: "🔫", count: 8 },
            { id: "sports", name: "رياضة", icon: "⚽", count: 6 },
            { id: "racing", name: "سباقات", icon: "🏎️", count: 5 },
            { id: "strategy", name: "إستراتيجية", icon: "♟️", count: 7 },
            { id: "rpg", name: "أدوار", icon: "⚔️", count: 9 },
            { id: "puzzle", name: "ألغاز", icon: "🧩", count: 4 },
            { id: "adventure", name: "مغامرة", icon: "🗺️", count: 3 }
        ];

        categories.forEach(category => {
            this.categories.set(category.id, category);
        });

        console.log(`✅ تم تحميل ${this.categories.size} فئة`);
    },

    /**
     * تحميل الباقات
     */
    _loadBundles: function() {
        const bundles = [
            {
                id: "bundle_1",
                name: "باقة الأبطال",
                description: "باقة متكاملة تحتوي على أفضل ألعاب الباتل رويال",
                price: 49.99,
                originalPrice: 79.99,
                currency: "SAR",
                discount: 37,
                games: ["game_1", "game_2", "game_5"],
                includes: ["ببجي موبايل", "فري فاير", "ببجي لايت"],
                features: ["3 ألعاب", "مدى الحياة", "تحديثات مجانية"],
                validity: "lifetime",
                isFeatured: true,
                image: "/images/bundles/hero_bundle.jpg"
            },
            {
                id: "bundle_2",
                name: "باقة الشوتر",
                description: "أفضل ألعاب الرماية في باقة واحدة",
                price: 39.99,
                originalPrice: 59.99,
                currency: "SAR",
                discount: 33,
                games: ["game_3"],
                includes: ["كول أوف ديوتي", "إضافات حصرية"],
                features: ["لعبة رئيسية", "محتويات إضافية", "دعم فني"],
                validity: "lifetime",
                isFeatured: false,
                image: "/images/bundles/shooter_bundle.jpg"
            }
        ];

        bundles.forEach(bundle => {
            this.bundles.set(bundle.id, bundle);
        });

        console.log(`✅ تم تحميل ${this.bundles.size} باقة`);
    },

    /**
     * تحميل العروض
     */
    _loadPromotions: function() {
        const promotions = [
            {
                id: "promo_1",
                name: "عرض العام الجديد",
                description: "خصم 50% على جميع الألعاب المدفوعة",
                discount: 50,
                type: "percentage",
                validFrom: "2024-01-01",
                validTo: "2024-01-31",
                applicableGames: ["all_paid"],
                code: "NEWYEAR2024",
                isActive: true,
                banner: "/images/promos/new_year.jpg"
            },
            {
                id: "promo_2",
                name: "عرض نهاية الأسبوع",
                description: "خصم 30% على ألعاب الباتل رويال",
                discount: 30,
                type: "percentage",
                validFrom: "2024-01-19",
                validTo: "2024-01-21",
                applicableGames: ["battle_royale"],
                code: "WEEKEND30",
                isActive: true,
                banner: "/images/promos/weekend.jpg"
            }
        ];

        promotions.forEach(promo => {
            this.promotions.set(promo.id, promo);
        });

        console.log(`✅ تم تحميل ${this.promotions.size} عرض`);
    },

    /**
     * التكامل مع نظام المصادقة
     */
    _integrateWithAuth: function() {
        const auth = window.AuthSystem;
        
        // تحميل تفضيلات المستخدم عند تسجيل الدخول
        auth.onLogin((userData) => {
            this._loadUserPreferences(userData.id);
        });

        console.log('✅ تم التكامل مع نظام المصادقة');
    },

    /**
     * التكامل مع نظام الدفع
     */
    _integrateWithPayment: function() {
        const payment = window.PaymentSystem;
        
        // معالجة شراء الألعاب
        this.processGamePurchase = async (gameId, userId, paymentMethod) => {
            const game = this.games.get(gameId);
            if (!game) {
                throw new Error('اللعبة غير موجودة');
            }

            const orderData = {
                userId: userId,
                amount: game.price,
                items: [
                    {
                        type: 'game',
                        id: gameId,
                        name: game.name,
                        price: game.price,
                        quantity: 1
                    }
                ]
            };

            return payment.createPayment(orderData);
        };

        console.log('✅ تم التكامل مع نظام الدفع');
    },

    /**
     * التكامل مع نظام المكافآت
     */
    _integrateWithRewards: function() {
        const rewards = window.RewardsSystem;
        
        this._giveGamePurchaseReward = (userId, game) => {
            const points = Math.floor(game.price * 5); // 5 نقاط لكل ريال
            rewards.giveReward(userId, {
                type: 'game_purchase',
                points: points,
                message: `مكافأة شراء ${game.name}`
            });
        };

        console.log('✅ تم التكامل مع نظام المكافآت');
    },

    /**
     * بناء فهرس البحث
     */
    _buildSearchIndex: function() {
        this.searchIndex.clear();
        
        this.games.forEach((game, id) => {
            // إضافة الكلمات المفتاحية
            const keywords = [
                game.name,
                game.description,
                ...game.tags,
                game.category,
                game.developer
            ].join(' ').toLowerCase();
            
            this.searchIndex.set(id, keywords);
        });
        
        console.log('🔍 فهرس البحث جاهز');
    },

    /**
     * بدء التحديث التلقائي
     */
    _startAutoUpdate: function() {
        // تحديث البيانات كل 5 دقائق
        setInterval(() => {
            this._updateGamesData();
        }, this.config.cacheDuration);
    },

    /**
     * تحديث بيانات الألعاب
     */
    _updateGamesData: function() {
        console.log('🔄 تحديث بيانات الألعاب...');
        // يمكن جلب البيانات من API هنا
    },

    /**
     * تحميل تفضيلات المستخدم
     */
    _loadUserPreferences: function(userId) {
        // محاكاة تحميل التفضيلات
        const preferences = {
            favoriteCategories: ["battle_royale", "fps"],
            dislikedCategories: ["puzzle"],
            preferredPriceRange: { min: 0, max: 50 },
            language: "ar",
            notificationSettings: {
                newGames: true,
                discounts: true,
                updates: false
            }
        };
        
        this.userPreferences.set(userId, preferences);
    },

    /**
     * معالجة الأخطاء
     */
    _handleError: function(error) {
        console.error('❌ خطأ في نظام بيانات الألعاب:', error);
    },

    // ========== الوظائف العامة ==========

    /**
     * البحث في الألعاب
     */
    searchGames: function(query, filters = {}) {
        if (!query.trim()) {
            return this.getGames(filters);
        }

        const results = [];
        const searchTerm = query.toLowerCase();
        
        this.searchIndex.forEach((keywords, gameId) => {
            if (keywords.includes(searchTerm)) {
                const game = this.games.get(gameId);
                if (this._applyFilters(game, filters)) {
                    results.push(game);
                }
            }
        });

        // ترتيب النتائج حسب الصلة
        results.sort((a, b) => {
            const aRelevance = this._calculateRelevance(a, searchTerm);
            const bRelevance = this._calculateRelevance(b, searchTerm);
            return bRelevance - aRelevance;
        });

        return results.slice(0, this.config.maxSearchResults);
    },

    /**
     * حساب صلة النتيجة
     */
    _calculateRelevance: function(game, searchTerm) {
        let relevance = 0;
        
        if (game.name.toLowerCase().includes(searchTerm)) relevance += 10;
        if (game.description.toLowerCase().includes(searchTerm)) relevance += 5;
        if (game.tags.some(tag => tag.toLowerCase().includes(searchTerm))) relevance += 3;
        if (game.developer.toLowerCase().includes(searchTerm)) relevance += 2;
        
        return relevance;
    },

    /**
     * تطبيق الفلاتر
     */
    _applyFilters: function(game, filters) {
        if (filters.category && game.category !== filters.category) return false;
        if (filters.priceRange) {
            if (game.price < filters.priceRange.min || game.price > filters.priceRange.max) return false;
        }
        if (filters.rating && game.rating < filters.rating) return false;
        if (filters.isFree && game.price > 0) return false;
        if (filters.isOnSale && !game.isOnSale) return false;
        if (filters.isNew && !game.isNew) return false;
        
        return true;
    },

    /**
     * الحصول على الألعاب
     */
    getGames: function(filters = {}) {
        let games = Array.from(this.games.values());
        
        if (Object.keys(filters).length > 0) {
            games = games.filter(game => this._applyFilters(game, filters));
        }
        
        return games;
    },

    /**
     * الحصول على لعبة محددة
     */
    getGame: function(gameId) {
        return this.games.get(gameId);
    },

    /**
     * الحصول على الفئات
     */
    getCategories: function() {
        return Array.from(this.categories.values());
    },

    /**
     * الحصول على الباقات
     */
    getBundles: function() {
        return Array.from(this.bundles.values());
    },

    /**
     * الحصول على العروض
     */
    getPromotions: function() {
        return Array.from(this.promotions.values()).filter(promo => promo.isActive);
    },

    /**
     * الحصول على الألعاب المميزة
     */
    getFeaturedGames: function() {
        return Array.from(this.games.values()).filter(game => game.isFeatured);
    },

    /**
     * الحصول على الألعاب الجديدة
     */
    getNewGames: function() {
        return Array.from(this.games.values())
            .filter(game => game.isNew)
            .sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
    },

    /**
     * الحصول على الألعاب في العرض
     */
    getOnSaleGames: function() {
        return Array.from(this.games.values())
            .filter(game => game.isOnSale)
            .sort((a, b) => b.discount - a.discount);
    },

    /**
     * الحصول على الألعاب المجانية
     */
    getFreeGames: function() {
        return Array.from(this.games.values()).filter(game => game.price === 0);
    },

    /**
     * الحصول على الألعاب المدفوعة
     */
    getPaidGames: function() {
        return Array.from(this.games.values()).filter(game => game.price > 0);
    },

    /**
     * الحصول على الألعاب حسب الفئة
     */
    getGamesByCategory: function(categoryId) {
        return Array.from(this.games.values()).filter(game => game.category === categoryId);
    },

    /**
     * الحصول على التوصيات
     */
    getRecommendations: function(userId, limit = 10) {
        const preferences = this.userPreferences.get(userId);
        let recommendations = [];
        
        if (preferences) {
            // التوصيات بناءً على الفئات المفضلة
            preferences.favoriteCategories.forEach(category => {
                const categoryGames = this.getGamesByCategory(category)
                    .filter(game => !preferences.dislikedCategories.includes(game.category));
                recommendations.push(...categoryGames);
            });
        }
        
        // إذا لم يكن هناك تفضيلات، عرض الألعاب الشائعة
        if (recommendations.length === 0) {
            recommendations = Array.from(this.games.values())
                .sort((a, b) => b.rating * b.ratingCount - a.rating * a.ratingCount);
        }
        
        // إزالة التكرارات
        recommendations = [...new Map(recommendations.map(game => [game.id, game])).values()];
        
        return recommendations.slice(0, limit);
    },

    /**
     * تحديث تقييم اللعبة
     */
    updateGameRating: function(gameId, newRating, userId) {
        const game = this.games.get(gameId);
        if (!game) {
            throw new Error('اللعبة غير موجودة');
        }
        
        // حساب التقييم الجديد
        const totalScore = game.rating * game.ratingCount + newRating;
        game.ratingCount += 1;
        game.rating = totalScore / game.ratingCount;
        
        console.log(`⭐ تم تحديث تقييم ${game.name} إلى ${game.rating.toFixed(1)}`);
        
        return game.rating;
    },

    /**
     * الحصول على إحصائيات النظام
     */
    getSystemStats: function() {
        return {
            totalGames: this.games.size,
            totalCategories: this.categories.size,
            totalBundles: this.bundles.size,
            activePromotions: Array.from(this.promotions.values()).filter(p => p.isActive).length,
            freeGames: this.getFreeGames().length,
            paidGames: this.getPaidGames().length,
            averageRating: this._calculateAverageRating()
        };
    },

    /**
     * حساب متوسط التقييمات
     */
    _calculateAverageRating: function() {
        const games = Array.from(this.games.values());
        if (games.length === 0) return 0;
        
        const totalRating = games.reduce((sum, game) => sum + game.rating, 0);
        return totalRating / games.length;
    },

    /**
     * البحث المتقدم
     */
    advancedSearch: function(criteria) {
        let results = Array.from(this.games.values());
        
        if (criteria.name) {
            results = results.filter(game => 
                game.name.toLowerCase().includes(criteria.name.toLowerCase())
            );
        }
        
        if (criteria.category) {
            results = results.filter(game => game.category === criteria.category);
        }
        
        if (criteria.developer) {
            results = results.filter(game => 
                game.developer.toLowerCase().includes(criteria.developer.toLowerCase())
            );
        }
        
        if (criteria.minRating) {
            results = results.filter(game => game.rating >= criteria.minRating);
        }
        
        if (criteria.priceRange) {
            results = results.filter(game => 
                game.price >= criteria.priceRange.min && 
                game.price <= criteria.priceRange.max
            );
        }
        
        if (criteria.tags && criteria.tags.length > 0) {
            results = results.filter(game => 
                criteria.tags.some(tag => game.tags.includes(tag))
            );
        }
        
        return results;
    }
};

// تصدير النظام إلى النطاق العام
window.GamesDataSystem = GamesDataSystem;

// التهيئة التلقائية عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        GamesDataSystem.init();
    }, 1000);
});

console.log('🎮 نظام بيانات الألعاب تم تحميله بنجاح');