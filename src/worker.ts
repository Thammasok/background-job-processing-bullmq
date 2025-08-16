import { Worker } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

// Mock email sender function
const sendMockEmail = async (mailOptions: {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}) => {
  // Simulate some processing time (0.5-1.5 seconds)
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  // Randomly fail 10% of the time to demonstrate error handling
  if (Math.random() < 0.1) {
    throw new Error('Random email sending failure (10% chance)');
  }
  
  // Return a mock response similar to nodemailer
  return {
    messageId: `mock-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
    envelope: {
      from: mailOptions.from,
      to: [mailOptions.to]
    },
    accepted: [mailOptions.to],
    rejected: [],
    pending: [],
    response: '250 2.0.0 OK - Mock email sent'
  };
};

// Worker to process email jobs
const worker = new Worker(
  'emailQueue',
  async (job) => {
    const { to, from, subject, body } = job.data;
    
    console.log(`Processing email job ${job.id} to ${to}`);
    
    try {
      // In a real application, you would send an actual email here
      // For demonstration, we'll just log it
      const mailOptions = {
        from: `"Email Service" <${from}>`,
        to,
        subject,
        text: body,
        html: `<p>${body}</p>`,
      };

      // Send mock email
      const info = await sendMockEmail(mailOptions);
      console.log('Mock email sent:', info.messageId);
      
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending email:', error);
      throw error; // This will make the job fail and potentially retry
    }
  },
  {
    connection: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
    },
    removeOnComplete: { count: 100 }, // keep up to 100 completed jobs
    removeOnFail: { count: 1000 },    // keep up to 1000 failed jobs
  }
);

console.log('Worker started, waiting for jobs...');

// Handle worker events
worker.on('completed', (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on('failed', (job, error) => {
  console.error(`Job ${job?.id} failed:`, error);
});

// Handle process termination
process.on('SIGTERM', async () => {
  console.log('Shutting down worker...');
  await worker.close();
  process.exit(0);
});
