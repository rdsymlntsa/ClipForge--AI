import { Request, Response } from "express";

export const signup = async (req: Request, res: Response) => {
  res.status(200).json({ message: "Signup router" });
};

export const login = async (req: Request, res: Response) => {
  res.status(200).json({ message: "Login router" });
};
