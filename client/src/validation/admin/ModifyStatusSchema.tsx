import * as yup from "yup";
import { requiredMsg } from "../messages/ValidationMessages";

export const ModifyStatusSchema = yup.object({
  account: yup.string().required(requiredMsg()),
  state: yup.string().required(requiredMsg()),
  locking: yup.string().required(requiredMsg()),
});
