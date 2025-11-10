// مثال لاستخدام نظام واتساب:

// إرسال تأكيد طلب
WhatsAppIntegrationSystem.sendMessage({
    to: "+966500000000",
    template: "ORDER_CONFIRMATION",
    parameters: {
        header: "تم تأكيد طلبك #12345",
        body: "شكراً لشرائك! طلبك قيد المعالجة.",
        user_name: "أحمد"
    },
    userId: "user123"
});

// الحصول على إحصائيات
const stats = WhatsAppIntegrationSystem.getStatistics();