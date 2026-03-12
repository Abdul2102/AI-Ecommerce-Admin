const nodemailer = require('nodemailer');

// Create Gmail transporter using App Password
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.ADMIN_EMAIL,
      pass: process.env.EMAIL_APP_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

/**
 * Send OTP email
 * @param {string} toEmail - Recipient email
 * @param {string} otp - 6-digit OTP
 * @param {string} recipientName - Name to display in email
 */
const sendOtpEmail = async (toEmail, otp, recipientName = 'User') => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"ShopAdmin 🛍️" <${process.env.ADMIN_EMAIL}>`,
    to: toEmail,
    subject: '🔐 Your ShopAdmin Login OTP',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Inter',Arial,sans-serif;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;padding:40px 20px;">
          <tr>
            <td align="center">
              <table width="480" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(0,0,0,0.08);">
                
                <!-- Header -->
                <tr>
                  <td style="background:linear-gradient(135deg,#4F46E5,#7C3AED);padding:36px 40px;text-align:center;">
                    <div style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;background:rgba(255,255,255,0.2);border-radius:14px;margin-bottom:12px;">
                      <span style="font-size:28px;">🛍️</span>
                    </div>
                    <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:-0.5px;">ShopAdmin</h1>
                    <p style="margin:4px 0 0;color:rgba(255,255,255,0.75);font-size:13px;">E-Commerce Management Platform</p>
                  </td>
                </tr>

                <!-- Body -->
                <tr>
                  <td style="padding:40px;">
                    <h2 style="margin:0 0 8px;color:#1e293b;font-size:20px;font-weight:700;">Hello, ${recipientName} 👋</h2>
                    <p style="margin:0 0 28px;color:#64748b;font-size:14px;line-height:1.6;">
                      You requested to login to ShopAdmin. Use the OTP below to complete your login. This code is valid for <strong>10 minutes</strong>.
                    </p>

                    <!-- OTP Box -->
                    <div style="background:#f1f5f9;border:2px dashed #c7d2fe;border-radius:16px;padding:28px;text-align:center;margin-bottom:28px;">
                      <p style="margin:0 0 8px;color:#64748b;font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;">Your Login OTP</p>
                      <div style="font-size:42px;font-weight:800;letter-spacing:12px;color:#4F46E5;font-family:'Courier New',monospace;">${otp}</div>
                    </div>

                    <!-- Warning -->
                    <div style="background:#fef3c7;border-left:4px solid #f59e0b;border-radius:8px;padding:14px 16px;margin-bottom:24px;">
                      <p style="margin:0;color:#92400e;font-size:13px;">
                        ⚠️ <strong>Never share this OTP</strong> with anyone. ShopAdmin team will never ask for your OTP.
                      </p>
                    </div>

                    <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.6;">
                      If you didn't request this login, you can safely ignore this email. Someone may have entered your email by mistake.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#f8fafc;padding:20px 40px;border-top:1px solid #e2e8f0;text-align:center;">
                    <p style="margin:0;color:#94a3b8;font-size:12px;">
                      © 2026 ShopAdmin · E-Commerce Management Platform<br>
                      Sent from <a href="mailto:${process.env.ADMIN_EMAIL}" style="color:#4F46E5;text-decoration:none;">${process.env.ADMIN_EMAIL}</a>
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`📧 OTP email sent to ${toEmail}`);
};

module.exports = { sendOtpEmail };
