import { configModel } from "@lanboot/validator";

const config = configModel.parse(process.env);

export { config };
