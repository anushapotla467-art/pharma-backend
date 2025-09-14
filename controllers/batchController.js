import { contract, wallet } from "../services/contractService.js";
import { ethers } from "ethers";

const statusMap = {
  "Created": 0,
  "In Transit": 1,
  "Delivered": 2,
  "Expired": 3
};

export const registerBatch = async (req, res) => {
  const { batchId, drugName, manufactureDate, cid } = req.body;
  try {
    const tx = await contract.registerBatch(
      ethers.encodeBytes32String(batchId),
      drugName,
      manufactureDate,
      cid
    );
    await tx.wait();

    res.json({
      type: "success",
      message: `Batch "${batchId}" registered successfully.`,
      txHash: tx.hash
    });
  } catch (err) {
    console.error("Batch registration error:", err);
    res.status(500).json({
      type: "error",
      message: "Failed to register batch. Please try again."
    });
  }
};

export const transferBatch = async (req, res) => {
  const { batchId, to } = req.body;

  try {
    if (!ethers.isAddress(to)) {
      return res.status(400).json({
        type: "error",
        message: "Invalid recipient address"
      });
    }

    const encodedId = ethers.encodeBytes32String(batchId);
    const batch = await contract.getBatch(encodedId);
    const currentHolder = batch[5];
    const signerAddress = await wallet.getAddress(); // ✅ fixed

    if (currentHolder.toLowerCase() !== signerAddress.toLowerCase()) {
      return res.status(403).json({
        type: "error",
        message: "Signer is not the current holder of this batch"
      });
    }

    const tx = await contract.transferToPharmacy(encodedId, to);
    await tx.wait();

    res.json({
      type: "success",
      message: `Batch transferred to ${to} successfully.`,
      txHash: tx.hash
    });
  } catch (err) {
    const reason =
      err?.error?.data?.message ||
      err?.reason ||
      err?.message ||
      "Transfer failed";

    console.error("Transfer error:", reason);
    res.status(500).json({
      type: "error",
      message: reason
    });
  }
};

export const updateStatus = async (req, res) => {
  const { batchId, status } = req.body;
  try {
    const encodedId = ethers.encodeBytes32String(batchId);
    const statusCode = statusMap[status];

    if (statusCode === undefined) {
      return res.status(400).json({
        type: "error",
        message: "Invalid status. Please choose a valid option."
      });
    }

    const tx = await contract.updateStatus(encodedId, statusCode);
    await tx.wait();

    res.json({
      type: "success",
      message: `Status updated to "${status}" successfully.`,
      txHash: tx.hash
    });
  } catch (err) {
    const revertReason =
      err?.error?.data?.message ||
      err?.reason ||
      err?.message ||
      "Transaction failed";

    if (revertReason.includes("Not current holder")) {
      return res.status(403).json({
        type: "error",
        message: "You're not the current holder of this batch. Transfer it first to proceed."
      });
    }

    console.error("updateStatus error:", revertReason);
    res.status(500).json({
      type: "error",
      message: "Status update failed. Please try again or contact support."
    });
  }
};

export const getBatch = async (req, res) => {
  try {
    const encodedId = ethers.encodeBytes32String(req.params.batchId);
    const data = await contract.getBatch(encodedId);

    const batch = {
      batchId: ethers.decodeBytes32String(data[0]),
      drugName: data[1],
      manufacturer: data[2],
      manufactureDate: data[3]?.toString?.() ?? data[3],
      cid: data[4],
      holder: data[5],
      status: data[6]?.toString?.() ?? data[6],
      manufactureDateFormatted: new Date(Number(data[3]) * 1000).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    };

    res.json({ type: "success", batch });
  } catch (err) {
    console.error("getBatch error:", err);
    res.status(500).json({
      type: "error",
      message: "Failed to fetch batch details. Please try again."
    });
  }
};

export const listBatches = async (req, res) => {
  try {
    const ids = await contract.getAllBatchIds();
    res.json({ type: "success", batchIds: ids });
  } catch (err) {
    console.error("listBatches error:", err);
    res.status(500).json({
      type: "error",
      message: "Unable to retrieve batch list. Please try again later."
    });
  }
};

export const whitelistPharmacy = async (req, res) => {
  const { address } = req.body;

  try {
    if (!ethers.isAddress(address)) {
      return res.status(400).json({ type: "error", message: "Invalid address" });
    }

    const tx = await contract.addPharmacy(address);
    await tx.wait();

    res.json({
      type: "success",
      message: `Pharmacy ${address} whitelisted successfully.`,
      txHash: tx.hash
    });
  } catch (err) {
    console.error("Whitelist error:", err);
    res.status(500).json({
      type: "error",
      message: "Failed to whitelist pharmacy"
    });
  }
};
