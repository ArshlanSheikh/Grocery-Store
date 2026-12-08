export const sendResponse = (res, statusCode, data, message = 'Success', meta = null) => {
  const isSuccess = statusCode >= 200 && statusCode < 400;
  const payload = {
    success: isSuccess,
    message,
    data: isSuccess ? data : null,
    error: isSuccess ? null : data,
  };
  if (meta) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
};
