import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET
export function generateToken(payload: object) {
  return jwt.sign(payload, SECRET, { expiresIn: "1" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, SECRET);
}
