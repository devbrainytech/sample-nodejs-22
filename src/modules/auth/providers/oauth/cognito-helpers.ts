import jwt from 'jsonwebtoken';
import {
	extractTokenClaims,
	extractEmailFromToken,
	isValidEmail,
	validatePassword,
	isTokenExpired,
	getTokenExpirationTime,
} from '../../../../utils/utils';

export {
	extractTokenClaims,
	extractEmailFromToken,
	isValidEmail,
	validatePassword,
	isTokenExpired,
	getTokenExpirationTime,
};

export function extractCognitoSub(token: string): string {
	try {
		const decoded = jwt.decode(token) as any;
		return decoded?.sub || '';
	} catch (error) {
		return '';
	}
}

export function isAdminFromGroups(groups: string[]): boolean {
	return groups.some((group) => {
		const normalizedGroup = (group || '').toLowerCase();
		return (
			normalizedGroup === 'admin' ||
			normalizedGroup === 'admins' ||
			normalizedGroup === 'manager' ||
			normalizedGroup === 'managers'
		);
	});
}


export function mapCognitoUserStatus(status: string): string {
	const statusMap: Record<string, string> = {
		UNCONFIRMED: 'Pending Email Verification',
		CONFIRMED: 'Verified',
		ARCHIVED: 'Archived',
		COMPROMISED: 'Compromised',
		UNKNOWN: 'Unknown',
		RESET_REQUIRED: 'Password Reset Required',
		FORCE_CHANGE_PASSWORD: 'Force Change Password',
		ADMIN_CONFIRMED: 'Admin Confirmed',
		EXTERNAL_PROVIDER: 'External Provider',
	};

	return statusMap[status] || status;
}

export function extractCognitoUserAttributes(
	userAttributes: any[],
): Record<string, string> {
	const attributes: Record<string, string> = {};

	if (Array.isArray(userAttributes)) {
		userAttributes.forEach((attr) => {
			attributes[attr.Name] = attr.Value;
		});
	}

	return attributes;
}

export function formatCognitoErrorMessage(error: any): string {
	const errorName = error.name || 'UnknownError';

	const errorMessages: Record<string, string> = {
		NotAuthorizedException: 'Invalid credentials. Please check your email and password.',
		UserNotConfirmedException:
			'Your email address has not been verified. Please check your email for a verification link.',
		UserNotFoundException: 'No account found with this email address.',
		UsernameExistsException: 'An account with this email already exists.',
		InvalidPasswordException:
			'Password does not meet the required complexity requirements.',
		TooManyRequestsException:
			'Too many failed login attempts. Please try again later.',
		InvalidParameterException: 'Invalid parameter provided.',
		CodeMismatchException: 'Invalid or expired verification code.',
		LimitExceededException: 'Too many attempts. Please try again later.',
		ExpiredCodeException: 'The verification code has expired.',
		UserLambdaValidationException:
			'Validation failed. Please check your input and try again.',
		InvalidLambdaResponseException: 'An error occurred during authentication.',
		AliasExistsException: 'This email is already associated with another account.',
		softwareTokenMFANotEnabled:
			'MFA is not enabled for this account. Please contact support.',
		passwordResetRequired: 'You are required to reset your password.',
	};

	const customMessage = error.message || '';

	for (const [key, message] of Object.entries(errorMessages)) {
		if (customMessage.includes(key) || errorName.includes(key)) {
			return message;
		}
	}

	return (
		errorMessages[errorName] ||
		'Authentication failed. Please try again later.'
	);
}

export function generateCognitoUsername(email: string): string {
	return email.toLowerCase();
}

