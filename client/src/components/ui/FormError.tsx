type FormErrorProps = {
  message?: string;
};

export const FormError = ({ message }: FormErrorProps) => {
  if (!message) {
    return null;
  }

  return (
    <p className="text-sm font-semibold text-red-600" role="alert">
      {message}
    </p>
  );
};
