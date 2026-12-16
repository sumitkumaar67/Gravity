function ErrorMessage({ message }) {
  if (!message) {
    return null;
  }

  return (
    <p
      className="my-2 rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
      role="alert"
    >
      {message}
    </p>
  );
}

export default ErrorMessage;