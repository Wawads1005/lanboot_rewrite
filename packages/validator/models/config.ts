import z from "zod";

type Config = z.infer<typeof configModel>;

const configModel = z.object({
  AGENT_SOCKET: z.string(),
});

export type { Config };
export { configModel };
