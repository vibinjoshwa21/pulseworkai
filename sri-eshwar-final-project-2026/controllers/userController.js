const User = require("../models/user");
const bcrypt = require("bcrypt");
exports.createUser = async (req, res) => {
  try {
    const { email, name, password } = req.body;
    if (!email || !name || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the required fields",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const createUser = await User.create({
      email,
      name,
      password: hashedPassword,
    });
    return res.status(200).json({
      success: true,
      message: "User created successfully",
      data: {
        id: createUser._id,
        name: createUser.name,
        email: createUser.email,
        role: createUser.role,
        status: createUser.status,
      },
    });
  } catch (err) {
    console.log("Error", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
exports.getAllUsers = async (req, res) => {
  try {
    const getAllUsers = await User.find({ role: "user" }).select(
      "name email role status",
    );
    return res.status(200).json({
      success: true,
      data: getAllUsers,
      message: "Users fetched successfully",
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
exports.blockUsers = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId",
      });
    }
    console.log("First place");
    const checkUser = await User.findById(userId);

    if (!checkUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const updateUser = await User.findByIdAndUpdate(
      userId,
      { status: !checkUser.status },
      { new: true },
    );
    return res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err,
    });
  }
};
exports.deleteUsers = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Please provide user id",
      });
    }
    const deleteUser = await User.findByIdAndDelete(id);
    if (!deleteUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "User is deleted",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err,
    });
  }
};
