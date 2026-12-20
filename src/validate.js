const ALLOWED_DIFFICULTIES = ["easy", "medium", "hard"];

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function validateRecipe(payload, { partial = false } = {}) {
  const errors = [];
  const data = {};

  // name: string (обязательное)
  if (!partial || hasOwn(payload, "name")) {
    const value = payload.name;
    if (
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "")
    ) {
      errors.push("name is required");
    } else if (typeof value !== "string") {
      errors.push("name must be a string");
    } else {
      data.name = value.trim();
    }
  }

  // cuisine: string (необязательное; если в PDF выделено жирным — замени условие на (!partial || hasOwn(payload, 'cuisine')) и добавь проверку на пустое значение, как у name)
  if (hasOwn(payload, "cuisine") && payload.cuisine !== undefined) {
    if (typeof payload.cuisine !== "string") {
      errors.push("cuisine must be a string");
    } else {
      data.cuisine = payload.cuisine.trim();
    }
  }

  // difficulty: "easy" | "medium" | "hard" (обязательное; сверь жирное в PDF)
  if (!partial || hasOwn(payload, "difficulty")) {
    const value = payload.difficulty;
    if (value === undefined || value === null || value === "") {
      errors.push("difficulty is required");
    } else if (
      typeof value !== "string" ||
      !ALLOWED_DIFFICULTIES.includes(value)
    ) {
      errors.push(
        `difficulty must be one of: ${ALLOWED_DIFFICULTIES.join(", ")}`,
      );
    } else {
      data.difficulty = value;
    }
  }

  // cookingTime: integer minutes, > 0 (обязательное; сверь жирное в PDF)
  if (!partial || hasOwn(payload, "cookingTime")) {
    const value = payload.cookingTime;
    if (value === undefined || value === null) {
      errors.push("cookingTime is required");
    } else if (!Number.isInteger(value) || value <= 0) {
      errors.push("cookingTime must be a positive integer (minutes)");
    } else {
      data.cookingTime = value;
    }
  }

  return { errors, data };
}

module.exports = {
  ALLOWED_DIFFICULTIES,
  hasOwn,
  validateRecipe,
};
