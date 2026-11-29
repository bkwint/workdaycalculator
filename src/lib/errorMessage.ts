/** A readable message for anything that was thrown */
const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export default errorMessage;
