import { Response } from 'express';

export enum ResponseCode {
  SUCCESS = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
  timestamp: string;
  path?: string;
}

/**
 * Utility class for standardized API response handling
 */
export class ResponseHandler {
  /**
   * Send a success response with custom status code and data
   * @template T - Type of the response data
   * @param {Response} res - Express response object
   * @param {number} statusCode - HTTP status code to return
   * @param {string} message - Success message to include in response
   * @param {T} data - Optional data payload to include in response
   * @returns {Response<ApiResponse<T>>} Express response with JSON body
   */
  static success<T>(
    res: Response,
    statusCode: number,
    message: string,
    data?: T
  ): Response<ApiResponse<T>> {
    return res.status(statusCode).json({
      success: true,
      statusCode,
      message,
      data,
      timestamp: new Date().toISOString(),
      path: res.req?.path,
    });
  }

  /**
   * Send an error response with status code and error message
   * @param {Response} res - Express response object
   * @param {number} statusCode - HTTP status code to return
   * @param {string} message - Error message to include in response
   * @param {string} path - Optional request path for error context
   * @returns {Response<ApiResponse<null>>} Express response with JSON error body
   */
  static error(
    res: Response,
    statusCode: number,
    message: string,
    path?: string
  ): Response<ApiResponse<null>> {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      data: null,
      timestamp: new Date().toISOString(),
      path: path || res.req?.path,
    });
  }

  /**
   * Send a 201 Created response with optional data
   * @template T - Type of the response data
   * @param {Response} res - Express response object
   * @param {string} message - Success message
   * @param {T} data - Optional created resource data
   * @returns {Response<ApiResponse<T>>} Express response with 201 status
   */
  static created<T>(res: Response, message: string, data?: T): Response<ApiResponse<T>> {
    return this.success(res, ResponseCode.CREATED, message, data);
  }

  /**
   * Send a 200 OK response with optional data
   * @template T - Type of the response data
   * @param {Response} res - Express response object
   * @param {string} message - Success message
   * @param {T} data - Optional response data
   * @returns {Response<ApiResponse<T>>} Express response with 200 status
   */
  static ok<T>(res: Response, message: string, data?: T): Response<ApiResponse<T>> {
    return this.success(res, ResponseCode.SUCCESS, message, data);
  }

  /**
   * Send a 400 Bad Request error response
   * @param {Response} res - Express response object
   * @param {string} message - Error message describing invalid request
   * @returns {Response<ApiResponse<null>>} Express response with 400 status
   */
  static badRequest(res: Response, message: string): Response<ApiResponse<null>> {
    return this.error(res, ResponseCode.BAD_REQUEST, message);
  }

  /**
   * Send a 401 Unauthorized error response
   * @param {Response} res - Express response object
   * @param {string} message - Error message describing authentication failure
   * @returns {Response<ApiResponse<null>>} Express response with 401 status
   */
  static unauthorized(res: Response, message: string): Response<ApiResponse<null>> {
    return this.error(res, ResponseCode.UNAUTHORIZED, message);
  }

  /**
   * Send a 403 Forbidden error response
   * @param {Response} res - Express response object
   * @param {string} message - Error message describing access denial
   * @returns {Response<ApiResponse<null>>} Express response with 403 status
   */
  static forbidden(res: Response, message: string): Response<ApiResponse<null>> {
    return this.error(res, ResponseCode.FORBIDDEN, message);
  }

  /**
   * Send a 404 Not Found error response
   * @param {Response} res - Express response object
   * @param {string} message - Error message describing missing resource
   * @returns {Response<ApiResponse<null>>} Express response with 404 status
   */
  static notFound(res: Response, message: string): Response<ApiResponse<null>> {
    return this.error(res, ResponseCode.NOT_FOUND, message);
  }

  /**
   * Send a 409 Conflict error response
   * @param {Response} res - Express response object
   * @param {string} message - Error message describing resource conflict
   * @returns {Response<ApiResponse<null>>} Express response with 409 status
   */
  static conflict(res: Response, message: string): Response<ApiResponse<null>> {
    return this.error(res, ResponseCode.CONFLICT, message);
  }

  /**
   * Send a 500 Internal Server Error response
   * @param {Response} res - Express response object
   * @param {string} message - Error message describing server error
   * @returns {Response<ApiResponse<null>>} Express response with 500 status
   */
  static serverError(res: Response, message: string): Response<ApiResponse<null>> {
    return this.error(res, ResponseCode.INTERNAL_SERVER_ERROR, message);
  }
}
