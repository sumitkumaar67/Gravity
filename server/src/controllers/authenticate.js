import User from "../models/users.js";
import jwt from "jsonwebtoken";

const createToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  exam: user.exam,
  isApproved: user.isApproved,
});

export const registerUser = async (req, res) => {
  const { name, email, password, role, exam } = req.body;

  if (await User.exists({ email })) {
    return res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
  }

  const newUser = await User.create({ name, email, password, role, exam });

  return res.status(201).json({
    success: true,
    token: createToken(newUser),
    user: publicUser(newUser),
  });
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const foundUser = await User.findOne({ email }).select("+password");

  if (!foundUser || !(await foundUser.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
  }

  if (foundUser.role === "mentor" && !foundUser.isApproved) {
    return res.status(403).json({
      success: false,
      message: "Mentor account is awaiting approval",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Login successful",
    token: createToken(foundUser),
    user: publicUser(foundUser),
  });
};

export const me = (req, res) => {
  const { _id, name, email, role, exam, isApproved } = req.user;

  res.json({
    success: true,
    user: { id: _id, name, email, role, exam, isApproved },
  });
};