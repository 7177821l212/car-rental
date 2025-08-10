import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        pass: process.env.EMAIL_PASS || 'your_gmail_app_password'
      }
    });
  }

  /**
   * Send password reset OTP email
   */
  async sendPasswordResetOTP(email: string, otp: string, username: string): Promise<boolean> {
    console.log('📧 sendPasswordResetOTP called with OTP:', otp);
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        to: email,
        subject: 'Password Reset OTP - Car Rental System',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Password Reset OTP</h2>
            <p>Hello ${username},</p>
            <p>You have requested to reset your password for your Car Rental System account.</p>
            <p>Your OTP (One-Time Password) is:</p>
            <div style="text-align: center; margin: 30px 0;">
              <div style="background-color: #f8f9fa; padding: 20px; border-radius: 10px; border: 2px solid #007bff;">
                <h1 style="color: #007bff; font-size: 32px; margin: 0; letter-spacing: 5px;">${otp}</h1>
              </div>
            </div>
            <p><strong>Important:</strong></p>
            <ul>
              <li>This OTP will expire in 10 minutes</li>
              <li>Do not share this OTP with anyone</li>
              <li>If you didn't request this password reset, please ignore this email</li>
            </ul>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">
              This is an automated email from the Car Rental System. Please do not reply.
            </p>
          </div>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Password reset OTP sent:', info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Error sending password reset OTP:', error);
      return false;
    }
  }

  /**
   * Send password reset email (legacy method - kept for backward compatibility)
   */
  async sendPasswordResetEmail(email: string, resetToken: string, username: string): Promise<boolean> {
    console.log('📧 sendPasswordResetEmail called with token:', resetToken);
    try {
      const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/reset-password?token=${resetToken}`;
      
      const mailOptions = {
        from: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        to: email,
        subject: 'Password Reset Request - Car Rental System',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Password Reset Request</h2>
            <p>Hello ${username},</p>
            <p>You have requested to reset your password for your Car Rental System account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 5px; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${resetUrl}</p>
            <p>This link will expire in 1 hour for security reasons.</p>
            <p>If you didn't request this password reset, please ignore this email.</p>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">
              This is an automated email from the Car Rental System. Please do not reply.
            </p>
          </div>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Password reset email sent:', info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Error sending password reset email:', error);
      return false;
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(email: string, username: string, fullName: string): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        to: email,
        subject: 'Welcome to Car Rental System!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Welcome to Car Rental System!</h2>
            <p>Hello ${fullName},</p>
            <p>Thank you for registering with our Car Rental System. Your account has been successfully created!</p>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
              <h3 style="margin-top: 0;">Account Details:</h3>
              <p><strong>Username:</strong> ${username}</p>
              <p><strong>Email:</strong> ${email}</p>
            </div>
            <p>You can now:</p>
            <ul>
              <li>Browse available cars</li>
              <li>Make reservations</li>
              <li>Manage your bookings</li>
              <li>Update your profile</li>
            </ul>
            <p>If you have any questions, feel free to contact our support team.</p>
            <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
            <p style="color: #666; font-size: 12px;">
              Welcome to the Car Rental System family!
            </p>
          </div>
        `
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Welcome email sent:', info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Error sending welcome email:', error);
      return false;
    }
  }

  /**
   * Test email configuration
   */
  async testEmailConfiguration(): Promise<boolean> {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        to: process.env.EMAIL_USER || 'your_gmail@gmail.com',
        subject: 'Email Configuration Test - Auth Service',
        text: 'This is a test email to verify the email configuration is working correctly.'
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email configuration test successful:', info.messageId);
      return true;
    } catch (error) {
      console.error('❌ Email configuration test failed:', error);
      return false;
    }
  }
}

export default new EmailService(); 