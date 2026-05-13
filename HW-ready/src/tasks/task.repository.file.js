// =============================================
// 📦 FILE REPOSITORY — хранит задачи в JSON-файле
// Тот же интерфейс что и task.repository.js (memory).
// Service не знает какая реализация используется.
// =============================================

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export function createTaskFileRepository({ filePath = './data/tasks.json' }) {
  let idCounter = 1;

  async function readData() {
    try {
      const raw = await readFile(filePath, 'utf-8');
      const data = JSON.parse(raw);
      idCounter = data.idCounter || 1;
      return new Map(Object.entries(data.tasks));
    } catch {
      return new Map();
    }
  }

  async function writeData(tasks, counter) {
    const dir = dirname(filePath);
    await mkdir(dir, { recursive: true });
    const data = { tasks: Object.fromEntries(tasks), idCounter: counter };
    await writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
  }

  return {
    async findAll() {
      const tasks = await readData();
      return Array.from(tasks.values());
    },

    async findById(id) {
      const tasks = await readData();
      return tasks.get(id) || null;
    },

    async create(task) {
      const tasks = await readData();
      const now = new Date().toISOString();
      const record = {
        ...task,
        id: String(idCounter++),
        status: task.status || 'todo',
        createdAt: now,
        updatedAt: now,
      };
      tasks.set(record.id, record);
      await writeData(tasks, idCounter);
      return record;
    },

    async update(id, data) {
      const tasks = await readData();
      const existing = tasks.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...data, updatedAt: new Date().toISOString() };
      tasks.set(id, updated);
      await writeData(tasks, idCounter);
      return updated;
    },

    async delete(id) {
      const tasks = await readData();
      const deleted = tasks.delete(id);
      if (deleted) await writeData(tasks, idCounter);
      return deleted;
    },
  };
}
