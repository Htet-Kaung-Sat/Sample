import * as yup from "yup";
import { integerMsg, requiredMsg } from "../messages/ValidationMessages";

export const TopUpSchema = yup.object({
  amount: yup
    .number()
    .required(requiredMsg("金额"))
    .typeError(integerMsg("金额"))
    .moreThan(0, "金额不得小于零"),
  status: yup.string().required(requiredMsg("来源")),
  remark: yup.string().notRequired().default(""),
});
