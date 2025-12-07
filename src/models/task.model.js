const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema(
  {
    taskId: { type: String, required: true },
    type: { type: String, required: true },
    durationMs: { type: Number, required: true, min: 0 },
    dependencies: { type: [String], default: [] },
    unresolvedDeps: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["WAITING", "QUEUED", "RUNNING", "COMPLETED", "FAILED"],
      default: "QUEUED",
    },
    error: {
      type: String,
    },
    startedAt: {
      type: Date,
    },
    completedAt: {
      type: Date,
    },
  },
  {
    versionKey: false,
    timestamps: true,
  }
);

// Index for finding runnable tasks efficiently
TaskSchema.index({ status: 1, unresolvedDeps: 1, createdAt: 1 });

// Index for dependency resolution
TaskSchema.index({ dependencies: 1 });

const TaskModel = mongoose.model("Task", TaskSchema);

module.exports = TaskModel;
