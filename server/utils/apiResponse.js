export const sendResponse = (res, statusCode, data, message = 'Success', meta = null) => {
  const payload = {
    success: statusCode >= 200 && statusCode < 400,
    message,
    data,
  };
  if (meta) {
    payload.meta = meta;
  }
  return res.status(statusCode).json(payload);
};
