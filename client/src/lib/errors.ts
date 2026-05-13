type ErrorLike = {
  data?: {
    message?: string;
  };
  response?: {
    data?: {
      message?: string;
    };
  };
  message?: string;
};

export const getErrorMessage = (error: unknown, fallback: string) => {
  const value = error as ErrorLike;

  return value?.response?.data?.message ?? value?.data?.message ?? value?.message ?? fallback;
};
