import nodemailer from "nodemailer";

export async function sendConfirmationEmail(to: string, code: string) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #2563eb; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">AutoFlex 🚗</h1>
      </div>

      <div style="padding: 30px;">
        <h2 style="color: #2563eb; margin-top: 0;">Merci pour votre réservation !</h2>
        <p style="font-size: 16px; line-height: 1.5;">
          Voici votre code de retrait du véhicule :
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 24px; font-weight: bold; color: #2e86de; padding: 12px 24px; border: 2px dashed #2e86de; border-radius: 8px; display: inline-block; letter-spacing: 4px;">
            ${code}
          </span>
        </div>
        <p style="font-size: 14px; color: #666;">
          Conservez ce code, il vous sera demandé pour récupérer le véhicule.
        </p>
        <p style="font-size: 14px; color: #666; margin-top: 30px;">
          — L'équipe Location
        </p>
      </div>

      <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #666;">
        <p>© ${new Date().getFullYear()} AutoFlex. Tous droits réservés.</p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: '"AutoFlex" <no-reply@autoflex.com>',
      to,
      subject: "Votre code de retrait de véhicule - AutoFlex",
      html: htmlContent,
    });
  } catch (error) {
    console.error("Erreur lors de l'envoi du mail :", error);
    throw error;
  }
}
