// =============================================
// 🎯 ДЕМО: Service работает БЕЗ HTTP
// Главная фишка слоённой архитектуры.
// =============================================

import { createTaskRepository } from './tasks/task.repository.js';
import { createTaskService } from './tasks/task.service.js';

const repo = createTaskRepository();
const taskService = createTaskService({ taskRepository: repo });

async function demo() {
  console.log('=== ДЕМО: Service без HTTP ===\n');

  // Создаём задачи
  const task1 = await taskService.createTask({
    title: 'Изучить слоённую архитектуру',
    description: 'Разобрать Controller/Service/Repository',
    priority: 'high',
  });
  console.log('Создана задача:', task1);

  const task2 = await taskService.createTask({
    title: 'Написать ДЗ',
    priority: 'medium',
  });
  console.log('Создана задача:', task2);

  const task3 = await taskService.createTask({
    title: 'Отправить PR',
    priority: 'low',
  });
  console.log('Создана задача:', task3);

  // Обновляем статус
  const updated = await taskService.updateTask(task1.id, { status: 'in_progress' });
  console.log('\nОбновлена задача:', updated);

  // Получаем все задачи с фильтрацией
  const highPriority = await taskService.getTasks({ priority: 'high' });
  console.log('\nЗадачи с высоким приоритетом:', highPriority);

  // Пагинация
  const page1 = await taskService.getTasks({ page: 1, limit: 2 });
  console.log('\nСтраница 1 (limit=2):', page1);

  // Получаем одну задачу
  const found = await taskService.getTask(task2.id);
  console.log('\nЗадача по ID:', found);

  // Ошибка: не найдено
  try {
    await taskService.getTask('999');
  } catch (err) {
    console.log('\nОжидаемая ошибка:', err.message);
  }

  // Удаляем
  await taskService.deleteTask(task3.id);
  const remaining = await taskService.getTasks({});
  console.log('\nПосле удаления:', remaining);

  console.log('\n=== ДЕМО завершено ===');
  console.log('Ни одного HTTP-запроса — Service работает автономно!');
  process.exit(0);
}

demo();
