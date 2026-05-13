// =============================================
// 🏁 Composition Root — склейка всех слоёв
// Здесь: .env, CORS, логирование, error handler, DI
// =============================================

import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { ZodError } from 'zod';
import { AppError } from './errors/index.js';
import { createTaskRepository } from './tasks/task.repository.js';
import { createTaskFileRepository } from './tasks/task.repository.file.js';
import { createTaskService } from './tasks/task.service.js';
import { createTaskController } from './tasks/task.controller.js';
import { registerTaskRoutes } from './tasks/task.routes.js';

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'development'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
  },
});

// ---- CORS ----
await fastify.register(cors, {
  origin: process.env.CORS_ORIGIN || '*',
});

// ---- DI: выбираем реализацию Repository через env ----
const STORAGE_TYPE = process.env.STORAGE_TYPE || 'memory';

const taskRepository = STORAGE_TYPE === 'file'
  ? createTaskFileRepository({ filePath: './data/tasks.json' })
  : createTaskRepository();

fastify.log.info(`Using ${STORAGE_TYPE} storage`);
const taskService = createTaskService({ taskRepository });
const taskController = createTaskController({ taskService });
registerTaskRoutes(fastify, taskController);

// ---- Глобальный error handler ----
fastify.setErrorHandler((error, request, reply) => {
  if (error instanceof AppError) {
    request.log.warn({ err: error, statusCode: error.statusCode }, error.message);
    return reply.status(error.statusCode).send({ error: error.message });
  }

  if (error instanceof ZodError) {
    const message = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
    request.log.warn({ err: error }, message);
    return reply.status(400).send({ error: message });
  }

  request.log.error({ err: error }, 'Unhandled error');
  return reply.status(500).send({ error: 'Internal Server Error' });
});

// ---- Graceful shutdown ----
const shutdown = async (signal) => {
  fastify.log.info(`Received ${signal}, closing server...`);
  await fastify.close();
  process.exit(0);
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// ---- Start ----
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';

try {
  await fastify.listen({ port, host });
  fastify.log.info(`Server running on http://${host}:${port}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
