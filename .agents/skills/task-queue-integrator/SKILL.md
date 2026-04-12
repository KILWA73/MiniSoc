---
name: task-queue-integrator
description: |
  Connecting background workers (Redis/RabbitMQ/SQS) for long-running automation tasks. Trigger when the user asks to "run this in the background", "setup a queue", "use Redis workers", "handle long tasks", "add BullMQ", "set up Celery", "send tasks to a worker", "retry failed jobs", "add a Dead Letter Queue", "process jobs asynchronously", or "decouple this heavy operation".
---

# Task Queue Integrator

> ℹ️ **When to use a queue:** If an operation takes >500ms, depends on external services,
> must be retried on failure, or could block a user-facing request — it belongs in a queue.
> Classic candidates: sending emails, generating PDFs, resizing images, sending webhooks,
> running ML inference, syncing third-party APIs.

---

## Step 1 — Queue Selection Guide

| Stack | Recommended Queue | Install |
|---|---|---|
| Node.js | **BullMQ** (Redis-backed, TypeScript-native) | `npm install bullmq` |
| Python | **Celery** (Redis or RabbitMQ broker) | `pip install celery[redis]` |
| Laravel/PHP | **Laravel Horizon** (Redis) | `composer require laravel/horizon` |
| Go | **Asynq** (Redis-backed) | `go get github.com/hibiken/asynq` |
| Any stack (cloud) | **AWS SQS** | AWS SDK |

**When to use RabbitMQ over Redis:**
- Need routing/exchange patterns (fan-out, topic)
- Need guaranteed delivery with AMQP
- Redis is already at capacity

---

## BullMQ (Node.js / TypeScript) — Full Example

```bash
npm install bullmq ioredis
```

### 1. Define the Queue and Job Types

```typescript
// src/queues/emailQueue.ts
import { Queue, Worker, Job } from 'bullmq';
import IORedis from 'ioredis';

// ⚠️ IMPORTANT: Use a single shared Redis connection
export const connection = new IORedis({
  host: process.env.REDIS_HOST ?? 'localhost',
  port: parseInt(process.env.REDIS_PORT ?? '6379'),
  maxRetriesPerRequest: null, // required by BullMQ
});

// Define your job payload type — always use typed payloads
export interface SendEmailJob {
  userId: number;       // ✅ pass IDs, not full objects — objects don't serialize cleanly
  templateId: string;
  toAddress: string;
  subject: string;
}

// Create the queue
export const emailQueue = new Queue<SendEmailJob>('email', { connection });
```

### 2. Producer — Dispatch a Job

```typescript
// In your API route handler or service
import { emailQueue } from '../queues/emailQueue';

async function registerUser(email: string): Promise<void> {
  const user = await db.users.create({ email });

  // Dispatch to queue — returns immediately, doesn't block the HTTP response
  await emailQueue.add(
    'welcome-email',   // job name (for filtering in BullBoard)
    {
      userId: user.id,
      templateId: 'welcome-v2',
      toAddress: email,
      subject: 'Welcome to our platform!',
    },
    {
      attempts: 3,           // retry up to 3 times on failure
      backoff: {
        type: 'exponential',
        delay: 2000,         // 2s, 4s, 8s between retries
      },
      removeOnComplete: 100, // keep last 100 completed jobs for debugging
      removeOnFail: 200,     // keep last 200 failed jobs
    }
  );

  // Delayed job (send 3 days after signup)
  await emailQueue.add(
    'onboarding-reminder',
    { userId: user.id, templateId: 'onboarding-day3', toAddress: email, subject: 'How are you getting on?' },
    { delay: 3 * 24 * 60 * 60 * 1000 }  // 3 days in ms
  );
}
```

### 3. Consumer Worker — Process Jobs

```typescript
// src/workers/emailWorker.ts — run as a separate process
import { Worker, Job } from 'bullmq';
import { connection, SendEmailJob } from '../queues/emailQueue';
import { sendEmail } from '../services/emailService';

const worker = new Worker<SendEmailJob>(
  'email',
  async (job: Job<SendEmailJob>) => {
    console.log(`Processing job ${job.id}: ${job.name}`);

    // Do the actual work here
    await sendEmail({
      to: job.data.toAddress,
      subject: job.data.subject,
      templateId: job.data.templateId,
    });

    // Return value is stored on the job for debugging
    return { sentAt: new Date().toISOString() };
  },
  {
    connection,
    concurrency: 5,  // process up to 5 jobs simultaneously
  }
);

// Event listeners for observability
worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed`);
});
worker.on('failed', (job, error) => {
  console.error(`❌ Job ${job?.id} failed after ${job?.attemptsMade} attempts:`, error.message);
  // Consider sending to alerting (PagerDuty, Slack) after max attempts
});
```

---

## Celery (Python) — Full Example

```bash
pip install celery[redis] redis
```

### 1. Configure Celery

```python
# celery_app.py
from celery import Celery

app = Celery(
    'myapp',
    broker='redis://localhost:6379/0',
    backend='redis://localhost:6379/1',
    include=['tasks.email', 'tasks.pdf'],
)

app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    # Retry settings
    task_max_retries=3,
    task_default_retry_delay=30,  # 30 seconds between retries
    # Dead Letter Queue — route failed tasks to a dedicated queue
    task_routes={
        'tasks.email.*': {'queue': 'email'},
        'tasks.pdf.*': {'queue': 'pdf'},
    },
)
```

### 2. Define Tasks

```python
# tasks/email.py
from celery_app import app
from celery.utils.log import get_task_logger
from services.email import send_email

logger = get_task_logger(__name__)

@app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,  # 1 minute between retries
    queue='email',
)
def send_welcome_email(self, user_id: int, to_address: str) -> dict:
    """
    Background task — send welcome email.
    Always pass IDs, not full user objects (not serializable).
    """
    try:
        result = send_email(to=to_address, template='welcome')
        logger.info(f"Welcome email sent to {to_address}")
        return {'status': 'sent', 'user_id': user_id}
    except Exception as exc:
        logger.error(f"Failed to send email to {to_address}: {exc}")
        # Schedule retry with exponential backoff
        raise self.retry(exc=exc, countdown=2 ** self.request.retries * 30)
```

### 3. Dispatch from Application

```python
# In your Django view or FastAPI endpoint
from tasks.email import send_welcome_email

def register_user(email: str):
    user = User.objects.create(email=email)

    # Dispatch — returns immediately, doesn't block the HTTP response
    send_welcome_email.apply_async(
        args=[user.id, user.email],
        countdown=0,    # run immediately
    )

    # Delayed job (3 days later)
    send_welcome_email.apply_async(
        args=[user.id, user.email],
        countdown=3 * 24 * 3600,
    )
```

```bash
# Start the Celery worker (separate process)
celery -A celery_app worker --loglevel=info --concurrency=4 --queues=email,pdf
```

---

## Dead Letter Queue (DLQ) Pattern

```typescript
// BullMQ — move permanently failed jobs to a DLQ for manual inspection
import { QueueEvents } from 'bullmq';

const queueEvents = new QueueEvents('email', { connection });

queueEvents.on('failed', async ({ jobId, failedReason, prev }) => {
  if (prev === 'active') {
    const job = await emailQueue.getJob(jobId);
    if (job && job.attemptsMade >= job.opts.attempts!) {
      // Move to DLQ for manual review
      await dlqQueue.add('failed-email', {
        originalJobData: job.data,
        failedReason,
        failedAt: new Date().toISOString(),
      });
    }
  }
});
```

---

## Observability Dashboard

```typescript
// BullBoard — web UI for monitoring queues (BullMQ)
// npm install @bull-board/express @bull-board/api

import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';

const serverAdapter = new ExpressAdapter();
createBullBoard({
  queues: [new BullMQAdapter(emailQueue)],
  serverAdapter,
});

// Mount at /admin/queues (protect behind auth!)
app.use('/admin/queues', authMiddleware, serverAdapter.getRouter());
```

```bash
# Celery — Flower dashboard
pip install flower
celery -A celery_app flower --port=5555
# Visit http://localhost:5555
```

---

## Output Format

```
## Queue Integration — <task name>

### Architecture
Producer: <where jobs are dispatched> → Queue: <Redis/SQS> → Worker: <where jobs are processed>

### Producer Code
[show the .add() or apply_async() call in context]

### Worker Code
[show the complete job handler]

### Retry Strategy
- Max attempts: N
- Backoff: exponential / fixed
- DLQ: [configured / not configured]

### Monitoring
- Dashboard: BullBoard at /admin/queues / Flower at :5555
- Alerts: [configured / recommended]
```

---

## Constraints

- **ALWAYS pass serializable payloads** — IDs and primitive values only, not full ORM objects
- **Set `removeOnComplete` and `removeOnFail`** — otherwise Redis fills up with completed job data
- **Run workers as separate processes** — never in the same process as the web server
- **Never use `await` on a queue dispatch in a hot path** — use fire-and-forget for non-critical jobs