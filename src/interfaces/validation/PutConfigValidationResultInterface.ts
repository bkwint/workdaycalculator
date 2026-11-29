import type { ConfigInterface } from '../ConfigInterface.js';

export interface PutConfigValidationResultInterface {
  ref: string;
  body: ConfigInterface;
}
