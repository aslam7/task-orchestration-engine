const service = require("../services/task.service");
const { sendResponseByResult } = require("../utils");

const createTask = async (req, res) => {
  const result = await service.createTask(req.body || {});
  return sendResponseByResult(res, result);
};

const getTaskStatus = async (req, res) => {
  const taskId = req.params.taskId;
  const result = await service.getTaskStatus({ taskId });
  return sendResponseByResult(res, result);
};

const getAllTask = async (req, res) => {
  const { pageNumber, limit } = req.query;
  const result = await service.getAllTask({ pageNumber, limit });
  return sendResponseByResult(res, result);
};

module.exports = {
  createTask,
  getTaskStatus,
  getAllTask,
};
