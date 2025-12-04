export const forgotPasswordTemplate = (username, codeValue) => {
  return `
    <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 30px;">
      <div style="max-width: 500px; margin: auto; background-color: #ffffff; padding: 20px; border-radius: 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <h2 style="text-align: center; color: #333;">Password Reset Request</h2>
        <p style="font-size: 16px; color: #555;">
          Hello ${username || 'User'},<br><br>
          You requested to reset your password. Use the code below to proceed. This code will expire shortly for security reasons.
        </p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="display: inline-block; font-size: 24px; background-color: #007bff; color: #fff; padding: 10px 20px; border-radius: 6px;">
            ${codeValue}
          </span>
        </div>
        <p style="font-size: 14px; color: #888;">
          If you did not request a password reset, please ignore this email or contact support if you have concerns.
        </p>
        <hr style="margin: 30px 0;">
        <p style="font-size: 12px; text-align: center; color: #aaa;">
          © ${new Date().getFullYear()} VTU Platform. All rights reserved.<br>
          Powered by COMRADE DEV
        </p>
      </div>
    </div>
  `;
};

export const getWelcomeEmailHTML = ({ username, dashboardLink, supportEmail }) => {
  return `
  <div style="font-family: Arial, sans-serif; background-color: #f5f7fa; padding: 30px;">
    <div style="max-width: 600px; margin: auto; background-color: #fff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
      <div style="background-color: #2a2e8f; color: #fff; padding: 25px;">
        <h2 style="margin: 0;">Welcome to VTU Backend 🚀</h2>
      </div>
      <div style="padding: 25px; color: #333;">
        <p>Hi <strong>${username}</strong>, 👋</p>
        <p>Welcome to <strong>VTU Backend</strong>! We're truly excited to have you onboard.</p>
        <p>With VTU Backend, you now have access to a powerful and reliable platform to manage:</p>
        <ul>
          <li>Airtime Top-ups</li>
          <li>Data Subscriptions</li>
          <li>Utility Payments</li>
          <li>Wallet & API Services</li>
        </ul>
        <p style="margin: 30px 0;">
          <a href="${dashboardLink}" style="background-color: #2a2e8f; color: #fff; padding: 12px 25px; border-radius: 5px; text-decoration: none; display: inline-block;">Explore Dashboard</a>
        </p>
        <p>If you have any questions, feel free to reach out to us at <a href="mailto:${supportEmail}" style="color: #2a2e8f;">${supportEmail}</a>.</p>
        <p>Thanks for choosing VTU Backend. Let’s build something amazing together!</p>
        <p>– The VTU Team</p>
      </div>
    </div>
  </div>
  `;
};

export const getVerificationEmailHTML = ({ username, verifyLink, product = "VTU Backend" }) => {
  return `
  <div style="font-family: Arial, sans-serif; background-color: #f4f6f9; padding: 30px;">
    <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
      <div style="background-color: #2a2e8f; padding: 20px; color: #ffffff; text-align: center;">
        <h2>Verify Your Email</h2>
      </div>
      <div style="padding: 25px; color: #333;">
        <p>Hi <strong>${username}</strong>,</p>
        <p>Thank you for registering with <strong>${product}</strong>.</p>
        <p>To complete your registration and activate your account, please verify your email by clicking the button below:</p>
        <p style="text-align: center; margin: 30px 0;">
          <a href="${verifyLink}" style="background-color: #2a2e8f; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px;">Verify Email</a>
        </p>
        <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #2a2e8f;">${verifyLink}</p>
        <br />
        <p>If you did not sign up for ${product}, please ignore this message.</p>
        <p>Thanks,<br>The ${product} Team</p>
      </div>
    </div>
  </div>
  `;
};