const logger = require("./modules/logger");
function getMissingParams(params, args) {
  const missingParams = [];
  for (const param of params) {
    if (!args[param]) {
      missingParams.push(param);
    }
  }
  return missingParams;
}

function mandetoryParams(params = [], args) {
  const missingParams = getMissingParams(params, args);
  if (missingParams.length) {
    return errorObj(`required ${missingParams.join(",")}`, null, 400);
  }
  return successObj();
}

function successObj(data, statusCode, statusMessage) {
  return {
    error: false,
    errorMessage: null,
    data,
    statusCode,
    statusMessage,
  };
}

function errorObj(errorMessage, data, statusCode, statusMessage) {
  return {
    error: true,
    errorMessage,
    data,
    statusCode,
    statusMessage,
  };
}

function sendErrorResponse(res, errorMessage, statusCode, statusMessage) {
  if (!errorMessage) errorMessage = "Something went wrong!";
  const resObj = {
    error: true,
    errorMessage,
    data: null,
  };
  if (statusMessage) res.statusMessage = statusMessage;
  if (!statusCode) statusCode = 500;
  return res.status(statusCode).json(resObj);
}

function sendSuccessResponse(res, data, statusCode) {
  const resObj = {
    error: false,
    errorMessage: null,
    data,
  };
  return res.status(statusCode || 200).json(resObj);
}

const sendResponseByResult = (res, result) => {
  if (result.error) {
    return sendErrorResponse(res, result?.errorMessage, result?.statusCode);
  }
  return sendSuccessResponse(res, result?.data, result?.statusCode);
};

async function sleep(ms) {
  if (ms >= 2000) logger.info(`Sleeping:: ms = ${ms}`);
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(true);
    }, ms);
  });
}

module.exports = {
  mandetoryParams,
  successObj,
  errorObj,
  sleep,
  sendResponseByResult,
};
