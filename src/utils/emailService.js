import nodemailer from 'nodemailer';
import { getOtpEmailTemplate, getWelcomeEmailTemplate } from './emailTemplates.js';

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,   // smtp.gmail.com
  port: process.env.SMTP_PORT,   // 587
  secure: false,    
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP email
const sendOTPEmail = async (email, name, otp) => {
  try {
    const subject = 'OTP for Workflow Bridge';
    const htmlContent = getOtpEmailTemplate(name, otp);

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject,
      html: htmlContent,
    };
console.log(mailOptions)
    const info = await transporter.sendMail(mailOptions);
    console.log('OTP Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending OTP email:', error.message);
    return { success: false, error: error.message };
  }
};

// Send welcome email
const sendWelcomeEmail = async (email, name, role) => {
  try {
    const subject = 'Welcome to AI Job Portal!';
    const htmlContent = getWelcomeEmailTemplate(name, role);

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject,
      html: htmlContent,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Welcome Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending welcome email:', error.message);
    return { success: false, error: error.message };
  }
};

const sendRecruiterEmail = async ({ to, subject, body }) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return { success: false };
  }
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER,
      to,
      subject,
      text: body,
    });
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Recruiter email delivery failed: ${error.message}`);
    return { success: false };
  }
};

export { generateOTP, sendOTPEmail, sendWelcomeEmail, sendRecruiterEmail, transporter };