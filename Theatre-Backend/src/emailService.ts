import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY as string);

const sendEmail = async (email: string, subject: string, text: string): Promise<void> => {
    const msg = {
        to: email,
        from: process.env.EMAIL_USER as string,
        subject,
        text,
    };

    try {
        await sgMail.send(msg);
        console.log("Email sent successfully!");
    } catch (error) {
        console.error("Error sending email:", error);
        throw new Error("Failed to send email");
    }
};

export default sendEmail;
