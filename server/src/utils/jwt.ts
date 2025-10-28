import jwt from "jsonwebtoken";

export const signToken = (userId: string) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || "secret", { expiresIn: "7d" });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET || "secret");
};
