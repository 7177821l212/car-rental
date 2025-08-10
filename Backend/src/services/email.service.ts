import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      const mailOptions = {
        from: options.from || process.env.SMTP_FROM || process.env.SMTP_USER,
        to: options.to,
        subject: options.subject,
        html: options.html,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.messageId);
      return true;
    } catch (error) {
      console.error('Error sending email:', error);
      return false;
    }
  }

  async sendQueryResponse(
    customerEmail: string,
    customerName: string,
    querySubject: string,
    adminResponse: string,
    adminName: string = 'Admin Team'
  ): Promise<boolean> {
    const subject = `Re: ${querySubject} - CarRental Support`;
    
    const html = this.generateQueryResponseTemplate(
      customerName,
      querySubject,
      adminResponse,
      adminName
    );

    return this.sendEmail({
      to: customerEmail,
      subject,
      html,
    });
  }

  private generateQueryResponseTemplate(
    customerName: string,
    querySubject: string,
    adminResponse: string,
    adminName: string
  ): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Query Response - CarRental</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .email-container {
            background-color: #ffffff;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 2px solid #e3e3e3;
          }
          .logo {
            font-size: 28px;
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
          }
          .tagline {
            color: #666;
            font-size: 14px;
          }
          .content {
            margin-bottom: 30px;
          }
          .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #2563eb;
          }
          .query-details {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 25px;
            border-left: 4px solid #2563eb;
          }
          .query-subject {
            font-weight: bold;
            color: #2563eb;
            margin-bottom: 10px;
          }
          .response {
            background-color: #e8f4fd;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 25px;
            border-left: 4px solid #0ea5e9;
          }
          .response-title {
            font-weight: bold;
            color: #0ea5e9;
            margin-bottom: 15px;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #e3e3e3;
            color: #666;
            font-size: 12px;
          }
          .contact-info {
            margin-top: 15px;
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 8px;
          }
          .contact-item {
            margin-bottom: 8px;
          }
          .highlight {
            color: #2563eb;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <div class="logo">🚗 CarRental</div>
            <div class="tagline">Your Trusted Car Rental Partner</div>
          </div>
          
          <div class="content">
            <div class="greeting">Dear ${customerName},</div>
            
            <p>Thank you for reaching out to us. We have received your query and are pleased to provide you with a response.</p>
            
            <div class="query-details">
              <div class="query-subject">📧 Your Query:</div>
              <p><strong>Subject:</strong> ${querySubject}</p>
            </div>
            
            <div class="response">
              <div class="response-title">💬 Our Response:</div>
              <div style="white-space: pre-wrap;">${adminResponse}</div>
            </div>
            
            <p>If you have any further questions or need additional assistance, please don't hesitate to contact us. We're here to help!</p>
          </div>
          
          <div class="footer">
            <p>Best regards,</p>
            <p><strong>${adminName}</strong><br>
            CarRental Support Team</p>
            
            <div class="contact-info">
              <div class="contact-item">
                📧 Email: <span class="highlight">support@carrental.com</span>
              </div>
              <div class="contact-item">
                📞 Phone: <span class="highlight">+91 98765 43210</span>
              </div>
              <div class="contact-item">
                🌐 Website: <span class="highlight">www.carrental.com</span>
              </div>
            </div>
            
            <p style="margin-top: 20px; font-size: 11px; color: #999;">
              This is an automated response. Please do not reply to this email directly.
              For urgent matters, please contact us through our website or call our support line.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export default new EmailService(); 