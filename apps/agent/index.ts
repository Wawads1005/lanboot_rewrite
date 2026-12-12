import { fastifyConnectPlugin } from "@connectrpc/connect-fastify";
import { createValidateInterceptor } from "@connectrpc/validate";
import { ProcessService, StorageService } from "@lanboot/services";

import { createServer, startServer, stopServer } from "@/lib/server";
import { Storage } from "@/services/storage";
import { Process } from "@/services/process";

try {
  const app = await createServer();

  await app.register(fastifyConnectPlugin, {
    interceptors: [createValidateInterceptor()],
    routes: (router) => {
      router.service(StorageService, new Storage());
      router.service(ProcessService, new Process());
    },
    jsonOptions: {
      alwaysEmitImplicit: true,
    },
  });

  const address = await startServer(app);

  console.log(`[LOG]: Server listening on: unix://${address}`);

  const signals: NodeJS.Signals[] = ["SIGINT", "SIGTERM"];

  for (const signal of signals) {
    process.once(signal, stopServer(app));
  }
} catch (error) {
  if (error instanceof Error) {
    console.error(`[ERROR]: ${error.message}`);
  }
}
