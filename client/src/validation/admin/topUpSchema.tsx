import * as yup from "yup";
import { integerMsg, requiredMsg } from "../messages/validationMessages";

export const TopUpSchema = yup.object({
  amount: yup
    .number()
    .required(requiredMsg("金额"))
    .typeError(integerMsg("金额"))
    .moreThan(0, "金额必须大于 0"),
  status: yup.string().required(requiredMsg("来源")),
  remark: yup.string().required(requiredMsg("备注")),
});
