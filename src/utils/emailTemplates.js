// Email templates with brand colors: Black, Gold (#f6bc3d), Pink (#db4076)

const getOtpEmailTemplate = (name, otp) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Workflow Bridge - Verify Your Email</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background-color: #f5f5f5;
          padding: 20px;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
          padding: 0px 30px;
          text-align: center;
        }
        .logo {
          font-size: 32px;
          font-weight: 800;
          color: #f6bc3d;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        .logo_img{
            width: 150px;
            height: auto;
        }
        .tagline {
          color: #db4076;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.3px;
        }
        .content {
          padding: 40px 30px;
        }
        .greeting {
          font-size: 18px;
          color: #000000;
          margin-bottom: 16px;
          font-weight: 600;
        }
        .message {
          color: #333333;
          font-size: 15px;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .otp-container {
          background: linear-gradient(135deg, #f6bc3d 0%, #ffd54f 100%);
          border-radius: 12px;
          padding: 32px;
          text-align: center;
          margin: 32px 0;
          box-shadow: 0 4px 12px rgba(246, 188, 61, 0.2);
        }
        .otp-label {
          color: #000000;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 12px;
        }
        .otp-code {
          font-size: 40px;
          font-weight: 900;
          color: #000000;
          letter-spacing: 5px;
          font-family: 'Courier New', monospace;
        }
        .warning {
          background-color: #fff3e0;
          border-left: 4px solid #db4076;
          padding: 12px 16px;
          margin: 24px 0;
          border-radius: 4px;
          color: #e65100;
          font-size: 13px;
          line-height: 1.5;
        }
        .footer-content {
          color: #666666;
          font-size: 14px;
          line-height: 1.6;
          margin-top: 32px;
          padding-top: 24px;
          border-top: 1px solid #eeeeee;
        }
        .footer-note {
          color: #999999;
          font-size: 12px;
          margin-top: 16px;
          line-height: 1.5;
        }
        .highlight {
          color: #db4076;
          font-weight: 600;
        }
        .divider {
          height: 2px;
          background: linear-gradient(90deg, #f6bc3d 0%, transparent 50%, #db4076 100%);
          margin: 24px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img class="logo_img" src="https://www.workflowbridgeconsultancy.in/images/logo/logo.png" alt="Workflow Bridge Logo" />
         <!-- <div class="logo">Workflow Bridge</div>
          <div class="tagline">Premium Resume Builder</div> -->
        </div>
        
        <div class="content">
          <div class="greeting">Hello ${name.split(" ")[0]},</div>
          
          <div class="message">
            Thank you for signing up with <span class="highlight">Workflow Bridge</span>. We're excited to have you on board! 
            To complete your registration and verify your email address, please use the One-Time Password (OTP) below.
          </div>
          
          <div class="otp-container">
            <div class="otp-label">Your One-Time Password</div>
            <div class="otp-code">${otp}</div>
          </div>
          
          <div class="warning">
            <strong>⏰ This OTP will expire in 10 minutes.</strong> Do not share this code with anyone.
          </div>
          
          <div class="divider"></div>
          
          <div class="footer-content">
            <p><strong>Why are we sending this?</strong></p>
            <p>We send this OTP to verify your email address and ensure the security of your account.</p>
            
            <div class="footer-note">
              If you didn't request this code, please ignore this email or contact our support team immediately.
            </div>
          </div>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 24px 30px; text-align: center; border-top: 1px solid #eeeeee;">
          <p style="color: #999999; font-size: 12px; margin-bottom: 8px;">© 2024 AI Job Portal. All rights reserved.</p>
          <p style="color: #999999; font-size: 12px;">
            <a href="#" style="color: #f6bc3d; text-decoration: none;">Privacy Policy</a> • 
            <a href="#" style="color: #f6bc3d; text-decoration: none;">Terms of Service</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const getWelcomeEmailTemplate = (name, role) => {
  const roleDisplay = role === "job_seeker" ? "Job Seeker" : "Recruiter";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to AI Job Portal</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          background-color: #f5f5f5;
          padding: 20px;
        }
        .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        .header {
          background: linear-gradient(135deg, #000000 0%, #1a1a1a 100%);
          padding: 0px 30px;
          text-align: center;
        }
        .logo {
          font-size: 32px;
          font-weight: 800;
          color: #f6bc3d;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }
        .logo_img {
          width: 150px;
          height: auto;
        }
        .tagline {
          color: #db4076;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.3px;
        }
        .content {
          padding: 40px 30px;
        }
        .greeting {
          font-size: 24px;
          color: #000000;
          margin-bottom: 8px;
          font-weight: 700;
        }
        .role-badge {
          display: inline-block;
          background: linear-gradient(135deg, #db4076 0%, #ff69b4 100%);
          color: #ffffff;
          padding: 6px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 24px;
        }
        .message {
          color: #333333;
          font-size: 15px;
          line-height: 1.8;
          margin-bottom: 24px;
        }
        .features {
          background-color: #f9f9f9;
          border-radius: 8px;
          padding: 24px;
          margin: 32px 0;
        }
        .feature-title {
          color: #000000;
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 16px;
        }
        .feature-list {
          list-style: none;
        }
        .feature-item {
          color: #333333;
          font-size: 14px;
          padding: 8px 0;
          display: flex;
          align-items: center;
        }
        .feature-icon {
          width: 20px;
          height: 20px;
          background: #f6bc3d;
          border-radius: 50%;
          margin-right: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #000000;
          font-weight: 700;
          font-size: 12px;
        }
        .cta-button {
          display: inline-block;
          background: linear-gradient(135deg, #f6bc3d 0%, #ffd54f 100%);
          color: #000000;
          padding: 14px 32px;
          border-radius: 8px;
          text-decoration: none;
          font-weight: 700;
          font-size: 16px;
          text-align: center;
          margin: 24px 0;
          letter-spacing: 0.3px;
          box-shadow: 0 4px 12px rgba(246, 188, 61, 0.2);
        }
        .cta-button:hover {
          opacity: 0.95;
        }
        .divider {
          height: 2px;
          background: linear-gradient(90deg, #f6bc3d 0%, transparent 50%, #db4076 100%);
          margin: 24px 0;
        }
        .footer-content {
          color: #666666;
          font-size: 13px;
          line-height: 1.6;
          margin-top: 24px;
          padding-top: 24px;
          border-top: 1px solid #eeeeee;
        }
        .highlight {
          color: #db4076;
          font-weight: 600;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img class="logo_img" src="https://www.workflowbridgeconsultancy.in/images/logo/logo.png" alt="Workflow Bridge Logo" />
         <!-- <div class="logo">AI Job Portal</div>
          <div class="tagline">Premium Resume Builder</div> -->
        </div>
        
        <div class="content">
          <div class="greeting">Welcome, ${name.split(" ")[0]}! 🎉</div>
          <div class="role-badge">${roleDisplay}</div>
          
          <div class="message">
            Your account has been successfully verified and is now <span class="highlight">fully activated</span>. 
            You're all set to start building amazing AI-optimized resumes and ${role === "job_seeker" ? "exploring job opportunities" : "managing your recruitment process"}.
          </div>
          
          <div class="features">
            <div class="feature-title">What You Can Do Now:</div>
            <ul class="feature-list">
              <li class="feature-item">
                <div class="feature-icon">✓</div>
                <span>Create and customize ATS-optimized resumes with AI assistance</span>
              </li>
              <li class="feature-item">
                <div class="feature-icon">✓</div>
                <span>Access premium resume templates designed by industry experts</span>
              </li>
              <li class="feature-item">
                <div class="feature-icon">✓</div>
                <span>Export your resume in multiple formats (PDF, DOCX, etc.)</span>
              </li>
              <li class="feature-item">
                <div class="feature-icon">✓</div>
                <span>Get AI-powered suggestions to improve your resume</span>
              </li>
            </ul>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.APP_URL || "https://aijobportal.com"}" class="cta-button">Get Started Now</a>
          </div>
          
          <div class="divider"></div>
          
          <div class="footer-content">
            <p><strong>Questions?</strong> Our support team is here to help. Reply to this email or visit our help center.</p>
            <p style="margin-top: 16px;">
              Happy resume building!<br>
              <strong>The AI Job Portal Team</strong>
            </p>
          </div>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 24px 30px; text-align: center; border-top: 1px solid #eeeeee;">
          <p style="color: #999999; font-size: 12px; margin-bottom: 8px;">© 2024 AI Job Portal. All rights reserved.</p>
          <p style="color: #999999; font-size: 12px;">
            <a href="#" style="color: #f6bc3d; text-decoration: none;">Privacy Policy</a> • 
            <a href="#" style="color: #f6bc3d; text-decoration: none;">Terms of Service</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = {
  getOtpEmailTemplate,
  getWelcomeEmailTemplate,
};
