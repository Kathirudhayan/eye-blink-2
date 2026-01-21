import emailjs from '@emailjs/browser';

// EmailJS configuration - can be from env vars or localStorage
const getEmailJSConfig = () => {
  return {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || localStorage.getItem("emailjs_service_id") || "",
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || localStorage.getItem("emailjs_template_id") || "",
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || localStorage.getItem("emailjs_public_key") || "",
  };
};

export interface EmailParams {
  to_email?: string;
  to_name?: string;
  from_name?: string;
  from_email?: string;
  subject?: string;
  message?: string;
  [key: string]: string | undefined; // For template-specific variables
}

export class EmailService {
  private static instance: EmailService;

  private constructor() {}

  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  /**
   * Get current EmailJS configuration
   */
  getConfig() {
    return getEmailJSConfig();
  }

  /**
   * Check if EmailJS is properly configured
   */
  isConfigured(): boolean {
    const { serviceId, templateId, publicKey } = this.getConfig();
    return !!(serviceId && templateId && publicKey);
  }

  /**
   * Save EmailJS configuration to localStorage
   */
  saveConfig(serviceId: string, templateId: string, publicKey: string): void {
    localStorage.setItem("emailjs_service_id", serviceId);
    localStorage.setItem("emailjs_template_id", templateId);
    localStorage.setItem("emailjs_public_key", publicKey);
  }

  /**
   * Send an email using EmailJS
   */
  async sendEmail(templateParams: EmailParams): Promise<void> {
    const { serviceId, templateId, publicKey } = this.getConfig();

    if (!serviceId || !templateId || !publicKey) {
      throw new Error('EmailJS configuration is incomplete. Please configure your EmailJS settings.');
    }

    try {
      const result = await emailjs.send(
        serviceId,
        templateId,
        templateParams,
        publicKey
      );

      if (result.status !== 200) {
        throw new Error(`Email sending failed with status: ${result.status}`);
      }

      console.log('Email sent successfully:', result);
      return result;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  /**
   * Send a contact form email
   */
  async sendContactEmail(contactData: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<void> {
    await this.sendEmail({
      to_email: 'support@example.com', // Replace with your support email
      from_name: contactData.name,
      from_email: contactData.email,
      subject: `Contact Form: ${contactData.subject}`,
      message: contactData.message,
      reply_to: contactData.email,
    });
  }

  /**
   * Send an emergency alert email
   */
  async sendEmergencyAlert(alertData: {
    type: string;
    message: string;
    timestamp: string;
    userId?: string;
    recipientEmail: string;
  }): Promise<void> {
    await this.sendEmail({
      to_email: alertData.recipientEmail,
      subject: `🚨 Emergency Alert: ${alertData.type}`,
      message: `EMERGENCY ALERT!\n\n${alertData.message}\n\nTime: ${alertData.timestamp}${alertData.userId ? `\nUser ID: ${alertData.userId}` : ''}\n\nPlease respond immediately.`,
      alert_type: alertData.type,
      timestamp: alertData.timestamp,
    });
  }

  /**
   * Send a notification email
   */
  async sendNotification(recipientEmail: string, notificationData: {
    subject: string;
    message: string;
    type?: string;
  }): Promise<void> {
    await this.sendEmail({
      to_email: recipientEmail,
      subject: notificationData.subject,
      message: notificationData.message,
      type: notificationData.type || 'notification',
    });
  }

  /**
   * Send email with fallback to mailto
   */
  async sendEmailWithFallback(templateParams: EmailParams, fallbackSubject?: string, fallbackBody?: string): Promise<void> {
    try {
      await this.sendEmail(templateParams);
    } catch (error) {
      console.warn('EmailJS failed, falling back to mailto:', error);

      // Fallback to mailto
      const subject = encodeURIComponent(fallbackSubject || templateParams.subject || 'Message');
      const body = encodeURIComponent(fallbackBody || templateParams.message || 'Please check your email settings.');
      const email = templateParams.to_email || 'support@example.com';

      window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    }
  }
}

// Export singleton instance
export const emailService = EmailService.getInstance();
