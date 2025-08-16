# Express.js with BullMQ Example

This project demonstrates how to use BullMQ for background job processing in an Express.js application with TypeScript. It includes a simple email queue system.

## Features

- Express.js with TypeScript
- BullMQ for job queuing
- Email worker for processing email jobs
- Bull Board for monitoring queues
- Environment configuration

## Prerequisites

- Node.js (v14 or later)
- Redis server (for BullMQ)
- npm or yarn

## Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd background-job-processing-bullmq
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   Copy `.env.example` to `.env` and update the values:
   ```bash
   cp .env.example .env
   ```

4. Start Redis server (if not already running):
   ```bash
   # On macOS (using Homebrew)
   brew services start redis
   
   # On Linux
   sudo systemctl start redis
   ```

## Running the Application

1. Start the Express server (in development mode):
   ```bash
   npm run dev
   ```

2. In a separate terminal, start the worker:
   ```bash
   npm run worker
   ```

3. Access the Bull Board dashboard at: http://localhost:3000/admin/queues

## API Endpoints

- `POST /send-email` - Queue an email to be sent
  ```json
  {
    "to": "recipient@example.com",
    "subject": "Hello",
    "body": "This is a test email"
  }
  ```

- `GET /health` - Health check endpoint

## Testing the Service

1. Make sure the server and worker are running (see Setup section above)

2. Send a test email using `curl`:
   ```bash
   curl -X POST http://localhost:3000/send-email \
     -H "Content-Type: application/json" \
     -d '{"to": "test@example.com", "subject": "Test Email", "body": "This is a test email"}'
   ```

3. Check the worker logs to see the email being processed:
   ```
   Processing email job [id] to test@example.com
   Mock email sent: mock-[unique-id]
   Job [id] completed
   ```

4. Monitor the queue status in the Bull Board dashboard:
   http://localhost:3000/admin/queues

5. The mock email sender has a 10% chance of failing to demonstrate error handling. Failed jobs will be retried automatically.

## Sending Real Emails

To send real emails, update the `.env` file with your email credentials and uncomment the email sending code in `src/worker.ts`.

## Production Build

To create a production build:

```bash
npm run build
npm start
```

## License

MIT
