import "server-only";

import net from "node:net";
import { createConnectTransport } from "@connectrpc/connect-node";
import { createClient } from "@connectrpc/connect";
import { ProcessService, StorageService } from "@lanboot/services";

import { config } from "@/lib/config";

const transport = createConnectTransport({
  baseUrl: "http://127.0.0.1",
  httpVersion: "1.1",
  nodeOptions: {
    createConnection: () => net.createConnection({ path: config.AGENT_SOCKET }),
  },
});

const storage = createClient(StorageService, transport);
const process = createClient(ProcessService, transport);

export { storage, process };
