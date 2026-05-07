const apiResponse = (req, res, next) => {
  res.apiSuccess = (data = {}, message = 'success', code = 200) => {
    return res.status(code).json({
      code,
      message,
      data: data === undefined || data === null ? {} : data
    });
  };

  res.apiError = (message = 'Internal Server Error', code = 500, data = {}) => {
    return res.status(code).json({
      code,
      message,
      data: data === undefined || data === null ? {} : data
    });
  };

  next();
};

module.exports = apiResponse;
