import z from "zod";

type Config = z.infer<typeof configModel>;

const configModel = z.object({
  AGENT_SOCKET: z.string(),
  AGENT_GROUP: z.string(),
  AGENT_GROUP_ID: z.number().or(z.string().transform((input) => Number(input))),
});

export type { Config };
export { configModel };
