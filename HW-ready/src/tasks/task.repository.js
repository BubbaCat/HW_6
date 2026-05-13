// =============================================
// 📦 REPOSITORY — слой работы с данными
// Только CRUD. Не знает про HTTP и бизнес-логику.
// =============================================

export function createTaskRepository() {
  const tasks = new Map();
  let idCounter = 1;

  return {
    async findAll() {
      return Array.from(tasks.values());
    },

    async findById(id) {
      return tasks.get(id) || null;
    },

    async create(task) {
      const now = new Date().toISOString();
      const record = {
        ...task,
        id: String(idCounter++),
        status: task.status || 'todo',
        createdAt: now,
        updatedAt: now,
      };
      tasks.set(record.id, record);
      return record;
    },

    async update(id, data) {
      const existing = tasks.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
      tasks.set(id, updated);
      return updated;
    },

    async delete(id) {
      return tasks.delete(id);
    },
  };
}
