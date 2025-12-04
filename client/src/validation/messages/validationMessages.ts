const requiredMsg = (field: string) => `${field} 是必填栏位`;
const mismatchMsg = (field1: string, field2: string) =>
  `${field1} 与 ${field2} 不相符`;
const minLengthMsg = (field: string, len: number) =>
  `${field} 最少需要 ${len} 个字`;
const maxLengthMsg = (field: string, len: number) =>
  `${field} 最多只能有 ${len} 个字`;
const passwordMatchMsg = (field1: string, field2: string) =>
  `${field1} 与 ${field2} 不相符`;

export {
  maxLengthMsg,
  minLengthMsg,
  mismatchMsg,
  passwordMatchMsg,
  requiredMsg,
};
