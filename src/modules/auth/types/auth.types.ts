import { UserType } from '../../../utils/constants';

export interface AuthTokens {
	accessToken: string;
	refreshToken: string;
	idToken?: string;
	expiresIn?: number;
}

export interface CognitoAuthTokens {
	idToken: string;
	accessToken: string;
	refreshToken?: string;
	expiresIn: number;
}

export interface AuthUser {
	email: string;
	name: string;
	lastLoginAt?: Date | null;
	role?: string;
	cognitoSub?: string;
	profile_picture?: string;
	email_verified?: boolean;
	type?: UserType;
}

export interface LoginPayload {
	email: string;
	password: string;
}

export interface RegisterPayload {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	type: UserType;
	phone?: string;
}

export interface LoginResponse {
	success: true;
	tokens: {
		idToken: string;
		accessToken: string;
		refreshToken: string;
		expiresIn: number;
	};
	user: AuthUser;
	permissions?: any;
}

export interface RefreshResponse {
	accessToken: string;
}

export interface CognitoLoginResponse {
	success: boolean;
	tokens: CognitoAuthTokens;
	user: AuthUser;
	permissions?: any;
	challenge?: string;
	session?: string;
	needsFirstTimePassword?: boolean;
}

export interface CognitoSignUpResponse {
	success: boolean;
	message: string;
	userSub?: string;
	needsEmailVerification?: boolean;
}

export interface AuthChallenge {
	challenge: string;
	session: string;
	message: string;
}

export interface TokenPayload {
	userId: string;
	email: string;
	type: string;
	iat: number;
	exp: number;
}


