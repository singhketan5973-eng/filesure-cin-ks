export const issue = (code, message, segment) =>
  segment ? { code, message, segment } : { code, message };
