import { toast } from 'sonner';

const SUCCESS_CLASS = 'border-l-4 border-l-green-600';
const ERROR_CLASS = 'border-l-4 border-l-red-600';

export const notifySuccess = (message: string) => {
  toast.success(message, { className: SUCCESS_CLASS });
};

export const notifyError = (message: string) => {
  toast.error(message, { className: ERROR_CLASS });
};
