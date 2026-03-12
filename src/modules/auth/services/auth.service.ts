import jwt from "jsonwebtoken";
import { config } from "../../../config/env";
import { logger } from "../../../config/logger";
import { User, IUser } from "../../users/models/User";
import {
	AuthenticationError,
	ConflictError,
	NotFoundError,
	ValidationError,
} from "../../../utils/errors";
import { UserStatus } from "../../../utils/constants";
import {
	LoginPayload,
	RegisterPayload,
	AuthTokens,
	AuthUser,
} from "../types/auth.types";
import { CognitoService } from "../providers/oauth/cognito-service";

export class AuthService {
	private cognitoService: CognitoService;

	constructor() {
		this.cognitoService = new CognitoService();
	}

	async login(
		payload: LoginPayload,
	): Promise<{
		success: true;
		tokens: {
			idToken: string;
			accessToken: string;
			refreshToken: string;
			expiresIn: number;
		};
		user: AuthUser;
	}> {
		const { email, password } = payload;

		if (!email || !password) {
			throw new ValidationError("Email and password are required");
		}

		const normalizedEmail = email.trim().toLowerCase();

		const rawUser = await User.findOne({ email: normalizedEmail }).lean();

		if (!rawUser) {
			throw new AuthenticationError("Invalid email or password");
		}

		let user = await User.findOne({ email: normalizedEmail });
		if (!user) {
			throw new AuthenticationError("Invalid email or password");
		}

		if (!user._id) {
			user._id = normalizedEmail as any;
		}

		if (user.status === UserStatus.SUSPENDED) {
			throw new AuthenticationError("Your account has been suspended");
		}

		if (user.status === UserStatus.DELETED) {
			throw new AuthenticationError("Account not found");
		}

		const isVerified =
			(rawUser as any).isVerified || (rawUser as any).email_verified;
		if (!isVerified) {
			throw new AuthenticationError("EMAIL_NOT_VERIFIED");
		}

		logger.debug(`Attempting Cognito login for ${normalizedEmail}`);

		const cognitoResponse = await this.cognitoService.initiateAuth(
			normalizedEmail,
			password,
		);
		
		if (!cognitoResponse.AuthenticationResult) {
			if (cognitoResponse.ChallengeName) {
				logger.warn(
					`Cognito challenge required for ${normalizedEmail}: ${cognitoResponse.ChallengeName}`,
				);
				throw new AuthenticationError(
					`Additional authentication required: ${cognitoResponse.ChallengeName}`,
				);
			}
			logger.error(`Cognito auth failed for ${normalizedEmail}`);
			throw new AuthenticationError("Invalid email or password");
		}

		const authResult = cognitoResponse.AuthenticationResult;

		if (authResult.IdToken && !user.cognitoSub) {
			const cognitoSub = this.extractCognitoSub(authResult.IdToken);
			if (cognitoSub) {
				user.cognitoSub = cognitoSub;
				await user.save();
			}
		}

		const fullName = user.firstName && user.lastName
			? `${user.firstName} ${user.lastName}`
			: (rawUser as any).fullName || (rawUser as any).name || user.email;

		const authUser: AuthUser = {
			email: user.email,
			name: fullName,
			lastLoginAt: (rawUser as any).lastLoginAt || null,
			role: (rawUser as any).role || user.type,
			cognitoSub: user.cognitoSub,
			email_verified: isVerified,
		};

		logger.info(`User ${normalizedEmail} logged in successfully`);

		return {
			success: true,
			tokens: {
				idToken: authResult.IdToken || "",
				accessToken: authResult.AccessToken || "",
				refreshToken: authResult.RefreshToken || "",
				expiresIn: authResult.ExpiresIn || 3600,
			},
			user: authUser,
		};
	}

	async register(
		payload: RegisterPayload,
	): Promise<{ tokens: AuthTokens; user: AuthUser }> {
		if (config.COGNITO_USER_POOL_ID && config.COGNITO_CLIENT_ID) {
			return await this.registerWithCognito(payload);
		}

		return await this.registerWithMongoDB(payload);
	}

	private async registerWithCognito(
		payload: RegisterPayload,
	): Promise<{ tokens: AuthTokens; user: AuthUser }> {
		const { email, password, firstName, lastName, type, phone } = payload;

		const existingUser = await User.findOne({ email });
		if (existingUser) {
			throw new ConflictError("Email already registered");
		}

		const cognitoUserExists = await this.cognitoService.getUserExists(email);
		if (cognitoUserExists) {
			throw new ConflictError("User with this email already exists");
		}

		try {
			const cognitoResponse = await this.cognitoService.signUp(
				email,
				password,
				`${firstName} ${lastName}`,
				{
					email_verified: "false",
					phone_number: phone || "",
				},
			);

			const user = new User({
				email,
				password,
				firstName,
				lastName,
				type,
				phone,
				status: UserStatus.ACTIVE,
				isVerified: false,
				cognitoSub: cognitoResponse.UserSub,
			});

			await user.save();

			const tokens = this.generateTokens(user);

			const fullName = `${user.firstName} ${user.lastName}`;
			const authUser: AuthUser = {
				email: user.email,
				name: fullName,
				lastLoginAt: null,
				role: user.type,
				cognitoSub: cognitoResponse.UserSub,
				email_verified: false,
			};

			logger.info(`New user ${email} registered successfully via Cognito`);

			return { tokens, user: authUser };
		} catch (error) {
			if (error instanceof ConflictError) {
				throw error;
			}
			logger.error("Cognito registration error:", error);
			throw new AuthenticationError("Registration failed. Please try again.");
		}
	}

	private async registerWithMongoDB(
		payload: RegisterPayload,
	): Promise<{ tokens: AuthTokens; user: AuthUser }> {
		const { email, password, firstName, lastName, type, phone } = payload;

		const existingUser = await User.findOne({ email });
		if (existingUser) {
			throw new ConflictError("Email already registered");
		}

		const user = new User({
			email,
			password,
			firstName,
			lastName,
			type,
			phone,
			status: UserStatus.ACTIVE,
			isVerified: false,
		});

		await user.save();

		const tokens = this.generateTokens(user);

		const fullName = `${user.firstName} ${user.lastName}`;
		const authUser: AuthUser = {
			email: user.email,
			name: fullName,
			lastLoginAt: null,
			role: user.type,
			email_verified: false,
		};

		logger.info(`New user ${email} registered successfully`);

		return { tokens, user: authUser };
	}

	async refreshAccessToken(
		refreshToken: string,
	): Promise<{ accessToken: string }> {
		try {
			const decoded = jwt.verify(
				refreshToken,
				config.JWT_REFRESH_SECRET,
			) as any;

			const user = await User.findById(decoded.userId);
			if (!user) {
				throw new NotFoundError("User not found");
			}

			const accessToken = this.generateAccessToken(user);

			logger.debug(`Access token refreshed for user ${user.email}`);

			return { accessToken };
		} catch (error) {
			if (error instanceof Error && error.name === "TokenExpiredError") {
				throw new AuthenticationError(
					"Refresh token expired. Please login again.",
				);
			}
			throw new AuthenticationError("Invalid refresh token");
		}
	}

	async verifyToken(token: string): Promise<any> {
		try {
			return jwt.verify(token, config.JWT_SECRET);
		} catch (error) {
			if (error instanceof jwt.TokenExpiredError) {
				throw new AuthenticationError("Token expired");
			}
			throw new AuthenticationError("Invalid token");
		}
	}

	async changePassword(
		email: string,
		oldPassword: string,
		newPassword: string,
	) {
		const user = await User.findOne({ email }).select("+password");

		if (!user) {
			throw new NotFoundError("User not found");
		}

		const isPasswordValid = await user.comparePassword(oldPassword);
		if (!isPasswordValid) {
			throw new AuthenticationError("Current password is incorrect");
		}

		user.password = newPassword;
		await user.save();

		if (config.COGNITO_USER_POOL_ID) {
			try {
				await this.cognitoService.setUserPassword(email, newPassword);
			} catch (error) {
				logger.warn(`Failed to update password in Cognito for ${email}`, error);
			}
		}

		logger.info(`Password changed for user ${email}`);
	}

	async setPassword(email: string, newPassword: string) {
		const user = await User.findOne({ email }).select("+password");

		if (!user) {
			throw new NotFoundError("User not found");
		}

		if (user.password) {
			throw new ValidationError(
				"This account already has a password. Use 'Change Password' instead.",
			);
		}

		user.password = newPassword;
		await user.save();

		if (config.COGNITO_USER_POOL_ID) {
			try {
				await this.cognitoService.setUserPassword(email, newPassword);
			} catch (error) {
				logger.warn(`Failed to set password in Cognito for ${email}`, error);
			}
		}

		logger.info(`Password set for Google OAuth user ${email}`);

		return {
			message:
				"Password set successfully. You can now login with email and password.",
		};
	}

	async validateUserWithCognito(email: string) {
		if (!config.COGNITO_USER_POOL_ID) {
			return null;
		}

		try {
			const cognitoUser = await this.cognitoService.getUser(email);
			const userAttributes = this.cognitoService.extractUserInfo(cognitoUser);
			const isAdmin = await this.cognitoService.isUserAdmin(email);

			return {
				cognitoStatus: cognitoUser.UserStatus,
				isEmailVerified:
					userAttributes.email_verified === "true" ||
					cognitoUser.UserStatus === "CONFIRMED",
				attributes: userAttributes,
				isAdmin,
			};
		} catch (error) {
			logger.debug(`User ${email} not found in Cognito`);
			return null;
		}
	}

	private extractCognitoSub(idToken: string): string {
		try {
			const decoded = jwt.decode(idToken) as any;
			return decoded?.sub || "";
		} catch (error) {
			logger.warn("Failed to extract cognito sub from token");
			return "";
		}
	}

	private generateTokens(user: IUser): AuthTokens {
		const accessToken = this.generateAccessToken(user);
		const refreshToken = this.generateRefreshToken(user);

		return { accessToken, refreshToken };
	}

	private generateAccessToken(user: IUser): string {
		try {
			const expiresIn = config.JWT_EXPIRE || "7d";
			const secret = config.JWT_SECRET;

			if (!secret) {
				throw new Error("JWT_SECRET is not configured");
			}

			logger.debug(`Generating access token with expiresIn: ${expiresIn}`);

			const userId =
				user._id && typeof user._id === "object"
					? user._id.toString()
					: String(user._id || user.email);

			return jwt.sign(
				{
					userId,
					email: user.email,
					type: user.type,
				},
				secret,
				{ expiresIn },
			);
		} catch (error) {
			logger.error("Error generating access token:", {
				message: error instanceof Error ? error.message : String(error),
				secret: config.JWT_SECRET ? "defined" : "undefined",
				expire: config.JWT_EXPIRE || "undefined",
			});
			throw error;
		}
	}

	private generateRefreshToken(user: IUser): string {
		try {
			const expiresIn = config.JWT_REFRESH_EXPIRE || "30d";
			const secret = config.JWT_REFRESH_SECRET;

			if (!secret) {
				throw new Error("JWT_REFRESH_SECRET is not configured");
			}

			logger.debug(`Generating refresh token with expiresIn: ${expiresIn}`);

			const userId =
				user._id && typeof user._id === "object"
					? user._id.toString()
					: String(user._id || user.email);

			return jwt.sign(
				{
					userId,
					email: user.email,
					type: user.type,
				},
				secret,
				{ expiresIn },
			);
		} catch (error) {
			logger.error("Error generating refresh token:", {
				message: error instanceof Error ? error.message : String(error),
				secret: config.JWT_REFRESH_SECRET ? "defined" : "undefined",
				expire: config.JWT_REFRESH_EXPIRE || "undefined",
			});
			throw error;
		}
	}
}

export default new AuthService();
