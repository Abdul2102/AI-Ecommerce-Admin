const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { sendOtpEmail } = require('../utils/emailService');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

function maskEmail(email) {
    const [local, domain] = email.split('@');
    const visible = local.slice(0, 2);
    const masked = '*'.repeat(Math.max(local.length - 2, 3));
    return `${visible}${masked}@${domain}`;
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await OTP.deleteMany({ email: user.email });
        await OTP.create({ email: user.email, otp, expiresAt });

        const recipientEmail = user.email;
        const adminEmail = process.env.ADMIN_EMAIL;

        if (!adminEmail || adminEmail === 'your-gmail@gmail.com') {
            console.warn('⚠️  Email not configured in .env — skipping OTP email, returning OTP in response (dev mode)');
            return res.json({
                requiresOtp: true,
                email: user.email,
                maskedEmail: maskEmail(user.email),
                devOtp: otp,
                message: 'OTP generated (email not configured — see devOtp field)',
            });
        }

        await sendOtpEmail(recipientEmail, otp, user.name);

        res.json({
            requiresOtp: true,
            email: user.email,
            maskedEmail: maskEmail(user.email),
            devOtp: otp, // Added this so it will auto-populate on the UI for the user easily
            message: `OTP sent to ${maskEmail(user.email)}`,
        });

    } catch (error) {
        console.error('Login error:', error.message);
        res.status(500).json({ message: 'Failed to send OTP. Please check email configuration.' });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: 'Email and OTP are required' });
        }

        const otpRecord = await OTP.findOne({ email: email.toLowerCase() });

        if (!otpRecord) {
            return res.status(400).json({ message: 'OTP expired or not found. Please login again.' });
        }

        if (new Date() > otpRecord.expiresAt) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return res.status(400).json({ message: 'OTP has expired. Please login again.' });
        }

        if (otpRecord.otp !== otp.trim()) {
            return res.status(400).json({ message: 'Invalid OTP. Please try again.' });
        }

        await OTP.deleteOne({ _id: otpRecord._id });

        const user = await User.findOne({ email: email.toLowerCase() }).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id),
        });

    } catch (error) {
        console.error('OTP verification error:', error.message);
        res.status(500).json({ message: 'Server error during OTP verification' });
    }
};

const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        await OTP.deleteMany({ email: user.email });
        await OTP.create({ email: user.email, otp, expiresAt });

        const adminEmail = process.env.ADMIN_EMAIL;
        if (!adminEmail || adminEmail === 'your-gmail@gmail.com') {
            return res.json({ message: 'OTP resent (dev mode)', devOtp: otp });
        }

        await sendOtpEmail(user.email, otp, user.name);
        res.json({ message: `New OTP sent to ${maskEmail(user.email)}` });

    } catch (error) {
        console.error('Resend OTP error:', error.message);
        res.status(500).json({ message: 'Failed to resend OTP' });
    }
};

module.exports = { login, verifyOtp, resendOtp };
