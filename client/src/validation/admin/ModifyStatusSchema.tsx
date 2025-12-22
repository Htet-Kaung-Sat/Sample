import * as yup from "yup";
import { requiredMsg } from "../messages/validationMessages";

export const ModifyStatusSchema = yup.object({
  account: yup.string().required(requiredMsg("帐户")),
  state: yup.string().required(requiredMsg("来源")),
  locking: yup.string().required(requiredMsg("来源")),
});
