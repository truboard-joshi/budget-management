export class CustomAPIResponseError extends Error {
  errorObj: { [key: string]: string | string[] };
  statusCode?: number;

  constructor(
    message: string,
    errorObj: { [key: string]: string | string[] } = {},
    statusCode?: number,
  ) {
    super(message);

    this.name = "CustomAPIResponseError";
    this.errorObj = errorObj;
    this.statusCode = statusCode;

    Object.setPrototypeOf(this, CustomAPIResponseError.prototype);
  }
}
