import { Request, Response, NextFunction } from "express";
import { ResponseHandler } from "../../../utils/response";
import { ValidationError } from "../../../utils/errors";
import AuthService from "../services/auth.service";
import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  setPasswordSchema,
  LoginInput,
  RegisterInput,
  RefreshTokenInput,
  SetPasswordInput,
} from "../validations/auth.validation";

export class AuthController {
  /**
   * POST /auth/login
   */
  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const validation = loginSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = validation.error.errors.map((e) => e.message).join(", ");
        throw new ValidationError(errors);
      }

      const payload = validation.data as LoginInput;

      const result = await AuthService.login({
        email: payload.email,
        password: payload.password,
      });

      ResponseHandler.ok(res, "Login successful", result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/register
   */
  async register(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const validation = registerSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = validation.error.errors.map((e) => e.message).join(", ");
        throw new ValidationError(errors);
      }

      const payload = validation.data as RegisterInput;

      const result = await AuthService.register({
        email: payload.email,
        password: payload.password,
        firstName: payload.firstName,
        lastName: payload.lastName,
        type: payload.type as any,
        phone: payload.phone,
      });

      ResponseHandler.created(res, "Registration successful", {
        accessToken: result.tokens.accessToken,
        refreshToken: result.tokens.refreshToken,
        user: result.user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/refresh
   */
  async refreshToken(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const validation = refreshTokenSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = validation.error.errors.map((e) => e.message).join(", ");
        throw new ValidationError(errors);
      }

      const payload = validation.data as RefreshTokenInput;

      const result = await AuthService.refreshAccessToken(payload.refreshToken);

      ResponseHandler.ok(res, "Token refreshed successfully", {
        accessToken: result.accessToken,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/logout
   */
  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      ResponseHandler.ok(res, "Logout successful");
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /auth/set-password
   */
  async setPassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const validation = setPasswordSchema.safeParse(req.body);
      if (!validation.success) {
        const errors = validation.error.errors.map((e) => e.message).join(", ");
        throw new ValidationError(errors);
      }

      const payload = validation.data as SetPasswordInput;

      const result = await AuthService.setPassword(
        payload.email,
        payload.password,
      );

      ResponseHandler.ok(res, "Password set successfully", result);
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
