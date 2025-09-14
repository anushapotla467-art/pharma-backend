import express from "express";
import {
  registerBatch,
  transferBatch,
  whitelistPharmacy,
  updateStatus,
  getBatch,
  listBatches
} from "../controllers/batchController.js";

const router = express.Router();

router.post("/register", registerBatch);
router.post("/transfer", transferBatch); // ✅ simpler and cleaner
router.post("/whitelist", whitelistPharmacy);

router.post("/status", updateStatus);
router.get("/:batchId", getBatch);
router.get("/", listBatches);

export default router;
