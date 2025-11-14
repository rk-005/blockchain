import artifact from "./abi/IdentityRegistry.json";

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS as string;

export const ABI = artifact.abi;
