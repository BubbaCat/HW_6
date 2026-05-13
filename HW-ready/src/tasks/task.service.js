// =============================================
// 🧠 SERVICE — бизнес-логика
// НЕ знает про HTTP. Принимает данные, возвращает данные.
// =============================================

import { NotFoundError } from '../errors/index.js';

export function createTaskService({ taskRepository }) {
  return {
    async createTask(data) {
      return taskRepository.create(data);
    },

    async getTasks({ status, priority, page = 1, limit = 20 }) {
      let tasks = await taskRepository.findAll();

      if (status) {
        tasks = tasks.filter((t) => t.status === status);
      }
      if (priority) {
        tasks = tasks.filter((t) => t.priority === priority);
      }

      const total = tasks.length;
      const offset = (page - 1) * limit;
      const items = tasks.slice(offset, offset + limit);

      return { items, total, page, limit };
    },

    async getTask(id) {
      const task = await taskRepository.findById(id);
      if (!task) {
        throw new NotFoundError('Task not found');
      }
      return task;
    },

    async updateTask(id, data) {
      const updated = await taskRepository.update(id, data);
      if (!updated) {
        throw new NotFoundError('Task not found');
      }
      return updated;
    },

    async deleteTask(id) {
      const deleted = await taskRepository.delete(id);
      if (!deleted) {
        throw new NotFoundError('Task not found');
      }
    },
  };
}
