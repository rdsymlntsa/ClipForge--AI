import bcrypt from "bcrypt";
import User from "../models/User.js";
import { LoginBody, SignupBody } from "../types/authTypes.js";
import { generateToken } from "../utils/jwt.js";

export const signup = async ({ name, email, password }: SignupBody) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  const token = generateToken(user._id.toString());

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

export const login = async ({ email, password }: LoginBody) => {
  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken(user._id.toString());

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

export const getMe = async (userId: string) => {
  // const user = await User.findById({ userId }).select("-password");

  // if (!user) {
  //   throw new Error("User not found");
  // }

  // return user;
  return;
};

export const logout = async () => {
  return;
};
