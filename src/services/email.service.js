const { Resend } = require('resend');
const Handlebars = require('handlebars');

const resend = new Resend(process.env.RESEND_API_KEY);

class EmailService {
    /**
     * Send email via Resend API
     */
    async send({ to, from, subject, html, text }) {
        try {
            const result = await resend.emails.send({
                from: from || process.env.RESEND_FROM_EMAIL,
                to,
                subject,
                html,
                text
            });

            if (result.error) {
                throw new Error(result.error.message);
            }

            console.log(` Email sent to ${to}, ID: ${result.data?.id}`);
            return { success: true, emailId: result.data?.id };

        } catch (error) {
            console.error(` Failed to send email to ${to}:`, error.message);
            throw error;
        }
    }

    /**
     * Personalize email template with Handlebars
     */
    personalize(templateHtml, data) {
        if (!templateHtml) return '';

        // Register custom helpers
        Handlebars.registerHelper('uppercase', (str) => str?.toUpperCase() || '');
        Handlebars.registerHelper('formatDate', (date) => {
            try {
                return new Date(date).toLocaleDateString('id-ID');
            } catch (e) {
                return date;
            }
        });

        // Compile and render
        try {
            const template = Handlebars.compile(templateHtml);
            return template(data);
        } catch (error) {
            console.error('Template compilation error:', error);
            return templateHtml; // Fallback to raw HTML
        }
    }
}

module.exports = new EmailService();
