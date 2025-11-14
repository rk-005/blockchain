import { useEffect, useState } from "react";
import { connectWallet } from "./wallet";
import { CONTRACT_ADDRESS } from "./contract";
import { ethers } from "ethers";

type Seal = {
  identityHash: string;
  initialIssuer: string;
  verificationDate: number;
} | null;

export default function App() {
  const [account, setAccount] = useState("");
  const [status, setStatus] = useState("");
  const [api, setApi] = useState<Awaited<ReturnType<typeof connectWallet>> | null>(null);

  const [userAddr, setUserAddr] = useState("");
  const [hash, setHash] = useState("");
  const [queryAddr, setQueryAddr] = useState("");
  const [seal, setSeal] = useState<Seal>(null);

  const onConnect = async () => {
    try {
      const res = await connectWallet();
      setApi(res);
      setAccount(res.account);
      setStatus(`Connected: ${res.account}`);
    } catch (e: any) {
      setStatus(e?.message || String(e));
    }
  };

  const createSeal = async () => {
    if (!api) return;
    try {
      setStatus("Sending transaction...");

      if (!userAddr.startsWith("0x") || userAddr.length !== 42) {
        return setStatus("Invalid user address (must start with 0x and be 42 chars)");
      }
      if (!hash.startsWith("0x") || hash.length !== 66) {
        return setStatus("Invalid hash (must be 0x + 64 hex chars)");
      }

      console.log("Creating seal for", userAddr, "hash:", hash);

      const tx = await api.contract.createIdentitySeal(userAddr.trim(), hash.trim());
      setStatus(`Tx sent: ${tx.hash}`);
      await tx.wait();

      setStatus("✅ Seal successfully created!");
    } catch (e: any) {
      console.error("createIdentitySeal error:", e);
      setStatus(
        e?.reason || e?.shortMessage || e?.message || "Transaction failed (check console)"
      );
    }
  };

  const getSeal = async () => {
    if (!api) return;
    try {
      setStatus("Fetching seal...");
      const s = await api.contract.userSeals(queryAddr.trim());
      setSeal({
        identityHash: s.identityHash,
        initialIssuer: s.initialIssuer,
        verificationDate: Number(s.verificationDate),
      });
      setStatus("✅ Seal retrieved.");
    } catch (e: any) {
      console.error("getSeal error:", e);
      setSeal(null);
      setStatus(e?.reason || e?.message || "Failed to fetch seal");
    }
  };

  const sampleHash = () => {
    const h = ethers.keccak256(ethers.toUtf8Bytes("rk-kyc-001"));
    setHash(h);
  };

  useEffect(() => {
    console.log("Contract Address:", CONTRACT_ADDRESS);
  }, []);

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 820, margin: "24px auto", padding: 16 }}>
      <h2>IdentityRegistry UI (React + ethers v6)</h2>

      <button onClick={onConnect}>Connect Wallet</button>
      <div style={{ marginTop: 8 }}>Account: {account || "—"}</div>
      <div>Contract: {CONTRACT_ADDRESS}</div>

      <hr />
      <h3>Create Identity Seal (requires ISSUER_ROLE)</h3>
      <input
        placeholder="User address 0x..."
        value={userAddr}
        onChange={(e) => setUserAddr(e.target.value)}
      />
      <div style={{ display: "flex", gap: 8 }}>
        <input
          style={{ flex: 1 }}
          placeholder="Identity hash (32-byte 0x...)"
          value={hash}
          onChange={(e) => setHash(e.target.value)}
        />
        <button onClick={sampleHash}>Sample</button>
      </div>
      <button onClick={createSeal}>createIdentitySeal</button>

      <hr />
      <h3>Get Seal</h3>
      <input
        placeholder="User address 0x..."
        value={queryAddr}
        onChange={(e) => setQueryAddr(e.target.value)}
      />
      <button onClick={getSeal}>getSeal</button>
      <pre style={{ background: "#f7f7f7", padding: 12, borderRadius: 8 }}>
        {seal ? JSON.stringify(seal, null, 2) : "—"}
      </pre>

      <hr />
      <div style={{ color: "#555" }}>{status}</div>
    </div>
  );
}
