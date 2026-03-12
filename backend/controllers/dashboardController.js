const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');

const getDashboardStats = async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments();
        const totalProducts = await Product.countDocuments();
        const totalCustomers = await Customer.countDocuments();

        const revenueAgg = await Order.aggregate([
            { $match: { status: { $ne: 'Cancelled' } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].total : 0;

        const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);
        const topProducts = await Product.find().sort({ sales: -1 }).limit(3);

        res.json({ totalRevenue, totalOrders, totalProducts, totalCustomers, recentOrders, topProducts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboardStats };
