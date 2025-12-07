const TaskModel = require("../models/task.model");
const logger = require("../modules/logger");
const { sleep } = require("../utils");
const { TASK_STATUS } = require("../enums");
const config = require("../config");

const MAX_CONCURRENT_TASKS = config.MAX_CONCURRENT_TASKS;

let runningCount = 0;
let availableTasks = [];

async function resetStuckTasks() {
  logger.info("Resetting stuck tasks...");
  await TaskModel.updateMany(
    { status: { $in: [TASK_STATUS.RUNNING, TASK_STATUS.WAITING] } },
    {
      $set: {
        status: TASK_STATUS.QUEUED,
        startedAt: null,
      },
    }
  );
}

async function getReadyToExecuteTasks() {
  const tasks = await TaskModel.find({
    status: TASK_STATUS.QUEUED,
    unresolvedDeps: 0,
  })
    .select({ _id: 0, createdAt: 1, taskId: 1, durationMs: 1 })
    .sort({ createdAt: 1 })
    .limit(MAX_CONCURRENT_TASKS)
    .lean();
  if (tasks.length) {
    await TaskModel.updateMany(
      { taskId: { $in: tasks.map((x) => x.taskId) } },
      {
        $set: {
          status: TASK_STATUS.WAITING,
        },
      }
    );
  }
  return tasks;
}

const executeTask = async (task) => {
  await TaskModel.findOneAndUpdate(
    { taskId: task.taskId },
    {
      $set: {
        status: TASK_STATUS.RUNNING,
        startedAt: new Date(),
      },
    }
  );
  await sleep(task.durationMs);
};

async function runTask(task) {
  const taskId = task?.taskId;
  let status, error;
  try {
    logger.info(`Running Task: ${taskId}`);
    await executeTask(task);
    status = TASK_STATUS.COMPLETED;
  } catch (err) {
    logger.error(`ERR Running Task", ${taskId}, ${err}`);
    status = TASK_STATUS.FAILED;
    error = err?.message;
  } finally {
    runningCount -= 1;
    await TaskModel.findOneAndUpdate(
      { taskId },
      {
        $set: {
          status,
          error,
          completedAt: new Date(),
        },
      }
    );
    if (status === TASK_STATUS.COMPLETED) {
      await TaskModel.updateMany(
        { dependencies: taskId },
        { $inc: { unresolvedDeps: -1 } }
      );
    }
  }
}

async function workerLoop() {
  while (true) {
    try {
      if (availableTasks.length === 0) {
        availableTasks = await getReadyToExecuteTasks();
      }
      if (availableTasks.length !== 0 && runningCount < MAX_CONCURRENT_TASKS) {
        const availableWorkers = MAX_CONCURRENT_TASKS - runningCount;
        for (let i = 0; i < availableWorkers; i++) {
          const task = availableTasks.shift();
          if (!task) break;
          runningCount++;
          runTask(task);
        }
      }
    } catch (err) {
      logger.error(`Worker loop error:  ${err}`);
    }
    await sleep(100);
  }
}

async function startWorker() {
  logger.info("Starting Workers");
  await resetStuckTasks();
  workerLoop();
}

module.exports = {
  startWorker,
};
