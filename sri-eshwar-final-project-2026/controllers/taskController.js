const User = require("../models/user");
const Task = require("../models/tasks");

const getTaskFilter = (user) =>
  user.role === "admin"
    ? { assignedBy: user._id }
    : { assignedTo: user._id };

exports.createTask = async (req, res) => {
  try {
    let checkUserDetails = req.user;
    const taskName = req.body.taskName || req.body.title;
    const taskDescription = req.body.taskDescription || req.body.description;
    const priority = req.body.priority;
    const assignTo = req.body.assignTo || req.body.assignedTo;
    if (!taskName || !taskDescription || !priority || !assignTo) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the required fields",
      });
    }
    const checkUser = await User.findOne({ _id: assignTo });
    if (!checkUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if (checkUser.status === false) {
      return res.status(400).json({
        success: false,
        message: "User is inactive",
      });
    }
    const createTask = await Task.create({
      title: taskName,
      description: taskDescription,
      priority: priority,
      assignedTo: assignTo,
      assignedBy: checkUserDetails._id,
    });
    return res.status(200).json({
      success: true,
      message: "Task created successfully",
      data: createTask,
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
exports.getTask = async (req, res) => {
  try {
    const getAllTasks = await Task.find(getTaskFilter(req.user)).populate(
      "assignedTo",
      "name email",
    );
    return res.status(200).json({
      success: true,
      data: getAllTasks,
      totalTasks: getAllTasks.length,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getRecentTasks = async (req, res) => {
  try {
    const recentTasks = await Task.find(getTaskFilter(req.user))
      .sort({ _id: -1 })
      .limit(5)
      .populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      data: recentTasks,
      totalTasks: recentTasks.length,
      message: "Recent tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getTaskByStatus = async (req, res) => {
  try {
    const requestedStatus =
      typeof req.query.status === "string"
        ? req.query.status.trim().toLowerCase()
        : "";
    const status =
      requestedStatus === "inprogress" ? "in-progress" : requestedStatus;
    const validStatuses = ["pending", "in-progress", "completed"];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Please provide a valid status: pending, in-progress, or completed",
      });
    }

    const tasks = await Task.find({
      ...getTaskFilter(req.user),
      status,
    }).populate("assignedTo", "name email");

    return res.status(200).json({
      success: true,
      data: tasks,
      totalTasks: tasks.length,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "in-progress", "completed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid task status",
      });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }
    if (String(task.assignedTo) !== String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You can only update tasks assigned to you",
      });
    }

    task.status = status;
    await task.save();
    return res.status(200).json({
      success: true,
      data: task,
      message: "Task status updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    console.log("Check function");
    const { id } = req.body;

    const deleteTask = await Task.findOneAndDelete({
      _id: id,
      assignedBy: req.user._id,
    });
    if (!deleteTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAllTaskStats = async (req, res) => {
  try {
    const filter = getTaskFilter(req.user);
    const [
      totalTasks,
      totalPendingTasks,
      totalInProgressTasks,
      totalCompletedTasks,
    ] = await Promise.all([
      Task.countDocuments(filter),
      Task.countDocuments({ ...filter, status: "pending" }),
      Task.countDocuments({ ...filter, status: "in-progress" }),
      Task.countDocuments({ ...filter, status: "completed" }),
    ]);
    return res.status(200).json({
      success: true,
      data: {
        totalTasks,
        totalPendingTasks,
        totalInProgressTasks,
        totalCompletedTasks,
      },
      message: "Task stats fetched successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
