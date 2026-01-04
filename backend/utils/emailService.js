const nodemailer = require('nodemailer');

/**
 * Email service for sending confirmation emails
 * In production, configure with actual email service credentials
 */
class EmailService {
  constructor() {
    // Create test account for development
    this.transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: 'your-email@ethereal.email',
        pass: 'your-password'
      }
    });
  }

  async sendConfirmationEmail(email, username) {
    try {
      const mailOptions = {
        from: '"Discussify" <noreply@discussify.com>',
        to: email,
        subject: 'Welcome to Discussify!',
        html: `
          <h1>Welcome to Discussify, ${username}!</h1>
          <p>Your account has been successfully created.</p>
          <p>Start exploring communities and join discussions now!</p>
        `
      };

      await this.transporter.sendMail(mailOptions);
      console.log('Confirmation email sent to:', email);
    } catch (error) {
      console.error('Error sending email:', error);
      // Don't throw error - email failure shouldn't block signup
    }
  }
}

module.exports = new EmailService();