const validateObjectId = (paramName) => {
  return (req, res, next) => {
    const id = req.params[paramName];

    if (typeof id !== "string" || !/^[a-fA-F0-9]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid URL ID",
      });
    }

    next();
  };
};

export { validateObjectId };
