function SuccessMessage({ message }) {
  if (!message) {
    return null;
  }

  return (
    <p
      className="my-2 rounded-btn border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800"
      role="status"
    >
      {message}
    </p>
  );
}

export default SuccessMessage;
