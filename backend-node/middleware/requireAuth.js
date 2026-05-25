import jwt from "jsonwebtoken";

export function requireAuth(request, response, next) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return response.status(401).json({ error: "Missing bearer token." });
  }

  try {
    request.user = jwt.verify(token, process.env.JWT_SECRET || "development-secret");
    return next();
  } catch {
    return response.status(401).json({ error: "Invalid bearer token." });
  }
}

