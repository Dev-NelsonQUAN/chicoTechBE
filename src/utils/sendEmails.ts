import { BrevoClient } from '@getbrevo/brevo';

interface EmailOptions {
  to: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}

export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey) {
      console.error('BREVO_API_KEY is not defined in environment variables.');
      return false;
    }

    const client = new BrevoClient({ apiKey });

    const result = await client.transactionalEmails.sendTransacEmail({
      sender: {
        email: process.env.SENDER_EMAIL || 'info@chicotechnicalworks.com',
        name: process.env.SENDER_NAME || 'Chico Technical Works',
      },
      to: [
        {
          email: options.to,
          name: options.toName || 'Recipient',
        },
      ],
      subject: options.subject,
      htmlContent: options.htmlContent,
    });

    console.log(`Brevo Email sent successfully. Message ID: ${result.messageId}`);
    return true;
  } catch (error) {
    console.error('Error sending email via Brevo:', error);
    return false;
  }
};