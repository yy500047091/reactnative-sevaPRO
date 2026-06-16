import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    phone: string;
    role: 'customer' | 'worker' | 'admin';
  };
}

export const authenticateJWT = (roles?: ('customer' | 'worker' | 'admin')[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ error: 'Authorization header is missing.' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Bearer token format invalid.' });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'serveease_access_secret_key_12345') as {
        id: string;
        phone: string;
        role: 'customer' | 'worker' | 'admin';
      };

      req.user = decoded;

      if (roles && !roles.includes(decoded.role)) {
        return res.status(403).json({ error: 'Access forbidden: Insufficient permissions.' });
      }

      next();
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
      }
      return res.status(403).json({ error: 'Invalid or forged authorization token.' });
    }
  };
};

export const generateTokens = (payload: { id: string; phone: string; role: 'customer' | 'worker' | 'admin' }) => {
  const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET || 'serveease_access_secret_key_12345', {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
  });

  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'serveease_refresh_secret_key_54321', {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '30d',
  });

  return { accessToken, refreshToken };
};
