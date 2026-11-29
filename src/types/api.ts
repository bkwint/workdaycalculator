export interface ApiSuccess<T> {
  status: 'SUCCESS';
  result: T;
}

export interface ApiFailure {
  status: 'FAILED';
  message: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;
