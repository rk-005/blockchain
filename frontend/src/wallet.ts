import { BrowserProvider, Contract, JsonRpcSigner } from "ethers";
import { ABI, CONTRACT_ADDRESS } from "./contract";

export async function connectWallet(): Promise<{
  account: string; provider: BrowserProvider; signer: JsonRpcSigner; contract: Contract;
}> {
  const eth = (window as any).ethereum;
  if (!eth) throw new Error("Install MetaMask.");
  const [account] = await eth.request({ method: "eth_requestAccounts" });
  const provider = new BrowserProvider(eth);
  const signer = await provider.getSigner();
  const contract = new Contract(CONTRACT_ADDRESS, ABI, signer);
  return { account, provider, signer, contract };
}
