import type ConfigInterface from '../ConfigInterface.js';

interface PutConfigValidationResultInterface {
  ref: string,
  body: ConfigInterface
};

export default PutConfigValidationResultInterface;