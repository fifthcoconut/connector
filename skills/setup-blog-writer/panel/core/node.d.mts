// Types for node.mjs. Do not edit: updates replace this file.
import type { BlogPanel } from "./server.mjs";
export function toNode(panel: BlogPanel): (req: any, res: any) => Promise<void>;
