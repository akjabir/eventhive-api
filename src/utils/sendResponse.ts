import type { Response } from "express";

type TSendResponse<T> = {
  statusCode: number;
  success: boolean;
  message?: string;
  data?: T;
  error?: unknown;
};

const sendResponse = <T>(res: Response, payload: TSendResponse<T>) => {
  const { statusCode, success, message, data, error } = payload;

  return res.status(statusCode).json({
    success,
    ...(message !== undefined ? { message } : {}),
    ...(data !== undefined ? { data } : {}),
    ...(error !== undefined
      ? {
          error:
            error instanceof Error
              ? { name: error.name, message: error.message }
              : error,
        }
      : {}),
  });
};

export default sendResponse;