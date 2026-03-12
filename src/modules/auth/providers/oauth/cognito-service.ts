import crypto from 'crypto';
import {
  CognitoIdentityProviderClient,
  InitiateAuthCommand,
  SignUpCommand,
  AdminGetUserCommand,
  AdminListGroupsForUserCommand,
  ResendConfirmationCodeCommand,
  AdminSetUserPasswordCommand,
  AdminConfirmSignUpCommand,
  GlobalSignOutCommand,
  ChangePasswordCommand,
} from '@aws-sdk/client-cognito-identity-provider';
import { config } from '../../../../config/env';
import { logger } from '../../../../config/logger';
import { AuthenticationError, ValidationError } from '../../../../utils/errors';

export class CognitoService {
  private cognitoClient: CognitoIdentityProviderClient;

  constructor() {
    this.cognitoClient = new CognitoIdentityProviderClient({
      region: config.COGNITO_REGION,
    });
  }

  private generateSecretHash(username: string): string | undefined {
    if (!config.COGNITO_CLIENT_SECRET) {
      return undefined;
    }
    return crypto
      .createHmac('sha256', config.COGNITO_CLIENT_SECRET)
      .update(username + config.COGNITO_CLIENT_ID)
      .digest('base64');
  }

  async initiateAuth(username: string, password: string) {
    try {
      if (!config.COGNITO_CLIENT_ID) {
        throw new Error('COGNITO_CLIENT_ID is not configured');
      }

      const secretHash = this.generateSecretHash(username);
      const authParameters: Record<string, string> = {
        USERNAME: username,
        PASSWORD: password,
      };

      if (secretHash) {
        authParameters['SECRET_HASH'] = secretHash;
      }

      const command = new InitiateAuthCommand({
        AuthFlow: 'USER_PASSWORD_AUTH',
        ClientId: config.COGNITO_CLIENT_ID,
        AuthParameters: authParameters,
      });

      return await this.cognitoClient.send(command);
    } catch (error) {
      console.log('22222222222222', error);
      throw this.handleCognitoError(error);
    }
  }

  async signUp(
    email: string,
    password: string,
    userName: string,
    attributes: Record<string, string> = {}
  ) {
    try {
      const command = new SignUpCommand({
        ClientId: config.COGNITO_CLIENT_ID,
        Username: email,
        Password: password,
        SecretHash: this.generateSecretHash(email),
        UserAttributes: [
          { Name: 'email', Value: email },
          { Name: 'name', Value: userName },
          { Name: 'picture', Value: 'https://picsum.photos/150/150' },
          ...Object.entries(attributes).map(([key, value]) => ({
            Name: key,
            Value: value,
          })),
        ],
      });

      const response = await this.cognitoClient.send(command);
      logger.info(`User ${email} signed up in Cognito`);
      return response;
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async getUserExists(username: string): Promise<boolean> {
    if (!config.COGNITO_USER_POOL_ID) {
      return false;
    }

    try {
      const command = new AdminGetUserCommand({
        UserPoolId: config.COGNITO_USER_POOL_ID,
        Username: username,
      });
      await this.cognitoClient.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'UserNotFoundException') {
        return false;
      }
      logger.warn(`Error checking if user exists: ${error.message}`);
      return false;
    }
  }

  async getUser(username: string) {
    if (!config.COGNITO_USER_POOL_ID) {
      throw new ValidationError('COGNITO_USER_POOL_ID not configured');
    }

    try {
      const command = new AdminGetUserCommand({
        UserPoolId: config.COGNITO_USER_POOL_ID,
        Username: username,
      });
      return await this.cognitoClient.send(command);
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async getUserGroups(username: string) {
    if (!config.COGNITO_USER_POOL_ID) {
      throw new ValidationError('COGNITO_USER_POOL_ID not configured');
    }

    try {
      const command = new AdminListGroupsForUserCommand({
        UserPoolId: config.COGNITO_USER_POOL_ID,
        Username: username,
      });
      const response = await this.cognitoClient.send(command);
      return response.Groups || [];
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async isUserAdmin(username: string): Promise<boolean> {
    try {
      const groups = await this.getUserGroups(username);
      return groups.some((g) => {
        const name = (g.GroupName || '').toLowerCase();
        return name === 'admins' || name === 'admin' || name === 'manager' || name === 'managers';
      });
    } catch (error) {
      logger.warn(`Error checking admin status for user ${username}`);
      return false;
    }
  }

  async confirmSignUp(username: string, confirmationCode: string) {
    try {
      const command = new AdminConfirmSignUpCommand({
        UserPoolId: config.COGNITO_USER_POOL_ID!,
        Username: username,
      });
      await this.cognitoClient.send(command);
      logger.info(`User ${username} confirmed in Cognito`);
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async resendConfirmationCode(username: string) {
    try {
      const command = new ResendConfirmationCodeCommand({
        ClientId: config.COGNITO_CLIENT_ID,
        Username: username,
        SecretHash: this.generateSecretHash(username),
      });
      await this.cognitoClient.send(command);
      logger.info(`Confirmation code resent for ${username}`);
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async setUserPassword(username: string, password: string, permanent: boolean = true) {
    if (!config.COGNITO_USER_POOL_ID) {
      throw new ValidationError('COGNITO_USER_POOL_ID not configured');
    }

    try {
      const command = new AdminSetUserPasswordCommand({
        UserPoolId: config.COGNITO_USER_POOL_ID,
        Username: username,
        Password: password,
        Permanent: permanent,
      });
      await this.cognitoClient.send(command);
      logger.info(`Password set for user ${username}`);
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async changePassword(accessToken: string, oldPassword: string, newPassword: string) {
    try {
      const command = new ChangePasswordCommand({
        AccessToken: accessToken,
        PreviousPassword: oldPassword,
        ProposedPassword: newPassword,
      });
      await this.cognitoClient.send(command);
      logger.info('User password changed successfully');
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  async globalSignOut(accessToken: string) {
    try {
      const command = new GlobalSignOutCommand({
        AccessToken: accessToken,
      });
      await this.cognitoClient.send(command);
      logger.info('User signed out globally from all devices');
    } catch (error) {
      throw this.handleCognitoError(error);
    }
  }

  extractUserInfo(cognitoUser: any) {
    const attributes: Record<string, string> = {};
    if (cognitoUser.UserAttributes) {
      cognitoUser.UserAttributes.forEach((attr: any) => {
        attributes[attr.Name] = attr.Value;
      });
    }
    return attributes;
  }

  private handleCognitoError(error: any): Error {
    const errorMap: Record<string, { message: string; statusCode: number }> = {
      NotAuthorizedException: {
        message: 'Invalid email or password',
        statusCode: 401,
      },
      UserNotConfirmedException: {
        message: 'Please verify your email address before signing in',
        statusCode: 401,
      },
      UserNotFoundException: {
        message: 'User not found',
        statusCode: 404,
      },
      UsernameExistsException: {
        message: 'User with this email already exists',
        statusCode: 409,
      },
      InvalidPasswordException: {
        message: 'Password does not meet requirements',
        statusCode: 400,
      },
      TooManyRequestsException: {
        message: 'Too many attempts. Please try again later.',
        statusCode: 429,
      },
      InvalidParameterException: {
        message: 'Invalid parameter provided',
        statusCode: 400,
      },
      CodeMismatchException: {
        message: 'Invalid or expired confirmation code',
        statusCode: 400,
      },
      LimitExceededException: {
        message: 'Attempt limit exceeded',
        statusCode: 429,
      },
    };

    const errorName = error.name || 'UnknownError';
    const mappedError = errorMap[errorName];

    if (mappedError) {
      return new AuthenticationError(mappedError.message);
    }

    logger.error(`Cognito error: ${errorName} - ${error.message}`);
    return new AuthenticationError('Authentication failed. Please try again.');
  }
}

export const cognitoService = new CognitoService();
export default CognitoService;
