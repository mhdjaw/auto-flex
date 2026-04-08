import nodemailer from "nodemailer";

export async function sendVerificationEmail(email: string, token: string) {
const verificationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}/api/verify-email?token=${token}`;

  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: '"AutoFlex" <no-reply@autoflex.com>',
    to: email,
    subject: "Vérification de votre adresse email - AutoFlex",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background-color: #2563eb; padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">AutoFlex 🚗</h1>
        </div>
        
        <div style="padding: 30px;">
          <h2 style="color: #2563eb; margin-top: 0;">Bienvenue chez AutoFlex !</h2>
          <p style="font-size: 16px; line-height: 1.5;">Merci de vous être inscrit. Pour finaliser votre inscription, veuillez vérifier votre adresse email en cliquant sur le bouton ci-dessous :</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="display: inline-block; background-color: #2563eb; color: white; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-weight: bold;">Vérifier mon email</a>
          </div>
          
          <p style="font-size: 14px; color: #666;">Si le bouton ne fonctionne pas, vous pouvez copier-coller ce lien dans votre navigateur :</p>
          <p style="font-size: 14px; word-break: break-all;">${verificationUrl}</p>
          
          <p style="font-size: 14px; color: #666; margin-top: 30px;">Si vous n'avez pas créé de compte sur AutoFlex, vous pouvez ignorer cet email.</p>
        </div>
        
        <div style="background-color: #f5f5f5; padding: 15px; text-align: center; font-size: 12px; color: #666;">
          <p>© ${new Date().getFullYear()} AutoFlex. Tous droits réservés.</p>
        </div>
      </div>
    `,
  });
}