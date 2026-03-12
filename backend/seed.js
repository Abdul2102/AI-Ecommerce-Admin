require('dotenv').config();
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']); // Fix: bypass broken ISP DNS for Atlas SRV
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Customer = require('./models/Customer');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, { family: 4, serverSelectionTimeoutMS: 15000 });
        console.log('✅ Connected to MongoDB for seeding...');

        // Clear existing data
        await User.deleteMany({});
        await Product.deleteMany({});
        await Order.deleteMany({});
        await Customer.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Seed Admin User
        const admin = new User({
            name: 'Admin User',
            email: 'admin@shop.com',
            password: 'admin123',
            role: 'admin'
        });
        await admin.save();
        console.log('👤 Admin user created');

        // Seed Products
        const products = await Product.insertMany([
            {
                name: 'AirPods Pro Max',
                price: 549.99,
                category: 'Electronics',
                stock: 42,
                sales: 128,
                imageUrl: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=400&h=400&fit=crop'
            },
            {
                name: 'Leather Crossbody Bag',
                price: 129.99,
                category: 'Fashion',
                stock: 85,
                sales: 97,
                imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&h=400&fit=crop'
            },
            {
                name: 'Mechanical Keyboard',
                price: 199.99,
                category: 'Electronics',
                stock: 30,
                sales: 76,
                imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400&h=400&fit=crop'
            },
            {
                name: 'Running Sneakers',
                price: 89.99,
                category: 'Sports',
                stock: 120,
                sales: 214,
                imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop'
            },
            {
                name: 'Smart Watch Series X',
                price: 399.99,
                category: 'Electronics',
                stock: 55,
                sales: 162,
                imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'
            }
        ]);
        console.log(`📦 ${products.length} products created`);

        // Seed Customers
        const customers = await Customer.insertMany([
            { name: 'Alice Johnson', email: 'alice@example.com', phone: '+1-555-0101', totalOrders: 5 },
            { name: 'Bob Martinez', email: 'bob@example.com', phone: '+1-555-0102', totalOrders: 3 },
            { name: 'Carol Williams', email: 'carol@example.com', phone: '+1-555-0103', totalOrders: 7 },
            { name: 'David Lee', email: 'david@example.com', phone: '+1-555-0104', totalOrders: 2 },
            { name: 'Eva Chen', email: 'eva@example.com', phone: '+1-555-0105', totalOrders: 9 },
            { name: 'Frank Brown', email: 'frank@example.com', phone: '+1-555-0106', totalOrders: 1 }
        ]);
        console.log(`👥 ${customers.length} customers created`);

        // Seed Orders
        const orderData = [
            { customerName: 'Alice Johnson', product: 'AirPods Pro Max', quantity: 1, amount: 549.99, status: 'Delivered' },
            { customerName: 'Bob Martinez', product: 'Running Sneakers', quantity: 2, amount: 179.98, status: 'Shipped' },
            { customerName: 'Carol Williams', product: 'Smart Watch Series X', quantity: 1, amount: 399.99, status: 'Pending' },
            { customerName: 'David Lee', product: 'Mechanical Keyboard', quantity: 1, amount: 199.99, status: 'Delivered' },
            { customerName: 'Eva Chen', product: 'Leather Crossbody Bag', quantity: 3, amount: 389.97, status: 'Cancelled' },
            { customerName: 'Frank Brown', product: 'AirPods Pro Max', quantity: 1, amount: 549.99, status: 'Shipped' },
            { customerName: 'Alice Johnson', product: 'Running Sneakers', quantity: 1, amount: 89.99, status: 'Delivered' },
            { customerName: 'Carol Williams', product: 'Mechanical Keyboard', quantity: 2, amount: 399.98, status: 'Pending' }
        ];

        for (let i = 0; i < orderData.length; i++) {
            const order = new Order(orderData[i]);
            await order.save();
        }
        console.log(`🛒 ${orderData.length} orders created`);

        console.log('\n✅ Database seeded successfully!');
        console.log('🔐 Login: admin@shop.com / admin123');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error.message);
        process.exit(1);
    }
};

seedData();
