export const generateDescription = (template, data) => {

  if (!template) return "";

  let result = template;

  Object.keys(data).forEach((key) => {

    const value = data[key] ?? "";

    const regex = new RegExp(`{${key}}`, "g");

    result = result.replace(regex, value);

  });

  return result;

};