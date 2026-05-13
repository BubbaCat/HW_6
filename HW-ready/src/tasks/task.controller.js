// =============================================
// 🌐 CONTROLLER — HTTP in/out
// Берёт данные из req → вызывает Service → формирует ответ.
// Не содержит бизнес-логику.
// =============================================

export function createTaskController({ taskService }) {
  return {
    async create(request, reply) {
      request.log.info({ action: 'createTask', body: request.body });
      const task = await taskService.createTask(request.body);
      return reply.status(201).send(task);
    },

    async list(request, reply) {
      request.log.info({ action: 'listTasks', query: request.query });
      const result = await taskService.getTasks(request.query);
      return reply.send(result);
    },

    async get(request, reply) {
      request.log.info({ action: 'getTask', id: request.params.id });
      const task = await taskService.getTask(request.params.id);
      return reply.send(task);
    },

    async update(request, reply) {
      request.log.info({ action: 'updateTask', id: request.params.id, body: request.body });
      const task = await taskService.updateTask(request.params.id, request.body);
      return reply.send(task);
    },

    async remove(request, reply) {
      request.log.info({ action: 'deleteTask', id: request.params.id });
      await taskService.deleteTask(request.params.id);
      return reply.status(204).send();
    },
  };
}
