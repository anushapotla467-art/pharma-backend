export const validateBatchInput = (req, res, next) => {
  const { batchId, drugName, manufactureDate, cid } = req.body;
  if (!batchId || !drugName || !manufactureDate || !cid) {
    return res.status(400).json({ error: "Missing required fields" });
  }
  next();
};
