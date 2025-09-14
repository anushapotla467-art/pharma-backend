import jwt from "jsonwebtoken";
import Web3 from "web3";
const web3 = new Web3(process.env.SEPOLIA_RPC);

const roleMap = {
  "0x3c0b97c0a8e5d5f1e7183772b0a578f65809e481": "Distributor",
  "0x1cfb14a7001ad8c8b54f2b00ccba078af4fb7fb5": "Manufacturer",
  "0x831aba4aa13bac6639a73b41bd9d02c4bd27ff02": "Pharmacy"
};


export const walletLogin = async (req, res) => {
  try {
    const { address, signature } = req.body;
    const message = `Login request for ${address}`;
    const signer = await web3.eth.accounts.recover(message, signature);

    if (signer.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({ error: "Signature verification failed" });
    }

    const role = roleMap[address.toLowerCase()] || "Viewer";
    const token = jwt.sign({ address, role }, process.env.JWT_SECRET, { expiresIn: "1h" });

    res.json({ token, role });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};
