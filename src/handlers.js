const crypto = require("crypto");
const { readAll, writeAll } = require("./storage");
const { validateRecipe } = require("./validate");
const { HttpError, sendJson, sendNoContent, parseBody } = require("./utils");

const RESOURCE_PATH = "/api/recipes";
const FILTER_FIELD = "difficulty";

async function getInfo(_req, res) {
  sendJson(res, 200, {
    student: "Yelaman Abil",
    group: "SE-2530",
    variant: 3,
    resource: "recipes",
    endpoints: [
      { method: "GET", path: "/", description: "API information" },
      {
        method: "GET",
        path: `${RESOURCE_PATH}`,
        description: `List all recipes (optional ?${FILTER_FIELD}=<value>)`,
      },
      {
        method: "GET",
        path: `${RESOURCE_PATH}/:id`,
        description: "Get one recipe by id",
      },
      {
        method: "POST",
        path: `${RESOURCE_PATH}`,
        description: "Create a new recipe",
      },
      {
        method: "PUT",
        path: `${RESOURCE_PATH}/:id`,
        description: "Replace a recipe completely",
      },
      {
        method: "PATCH",
        path: `${RESOURCE_PATH}/:id`,
        description: "Partially update a recipe",
      },
      {
        method: "DELETE",
        path: `${RESOURCE_PATH}/:id`,
        description: "Delete a recipe",
      },
    ],
  });
}

async function listRecipes(_req, res, url) {
  const recipes = await readAll();
  const filterValue = url.searchParams.get(FILTER_FIELD);

  if (filterValue !== null && filterValue.trim() !== "") {
    const target = filterValue.trim().toLowerCase();
    const filtered = recipes.filter(
      (item) =>
        typeof item[FILTER_FIELD] === "string" &&
        item[FILTER_FIELD].toLowerCase() === target,
    );
    sendJson(res, 200, { count: filtered.length, data: filtered });
    return;
  }

  sendJson(res, 200, { count: recipes.length, data: recipes });
}

async function getRecipeById(_req, res, _url, id) {
  const recipes = await readAll();
  const recipe = recipes.find((item) => item.id === id);

  if (!recipe) {
    throw new HttpError(404, "Recipe not found");
  }

  sendJson(res, 200, { data: recipe });
}

async function createRecipe(req, res) {
  const body = await parseBody(req);
  const { errors, data } = validateRecipe(body, { partial: false });

  if (errors.length > 0) {
    throw new HttpError(400, "Validation failed", errors);
  }

  const now = new Date().toISOString();
  const newRecipe = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  const recipes = await readAll();
  recipes.push(newRecipe);
  await writeAll(recipes);

  sendJson(
    res,
    201,
    { data: newRecipe },
    { Location: `${RESOURCE_PATH}/${newRecipe.id}` },
  );
}

async function replaceRecipe(req, res, _url, id) {
  const recipes = await readAll();
  const index = recipes.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new HttpError(404, "Recipe not found");
  }

  const body = await parseBody(req);
  const { errors, data } = validateRecipe(body, { partial: false });

  if (errors.length > 0) {
    throw new HttpError(400, "Validation failed", errors);
  }

  const existing = recipes[index];
  const replaced = {
    id: existing.id,
    ...data,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  recipes[index] = replaced;
  await writeAll(recipes);

  sendJson(res, 200, { data: replaced });
}

async function updateRecipe(req, res, _url, id) {
  const recipes = await readAll();
  const index = recipes.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new HttpError(404, "Recipe not found");
  }

  const body = await parseBody(req);
  const { errors, data } = validateRecipe(body, { partial: true });

  if (errors.length > 0) {
    throw new HttpError(400, "Validation failed", errors);
  }

  const existing = recipes[index];
  const updated = {
    ...existing,
    ...data,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  recipes[index] = updated;
  await writeAll(recipes);

  sendJson(res, 200, { data: updated });
}

async function deleteRecipe(_req, res, _url, id) {
  const recipes = await readAll();
  const index = recipes.findIndex((item) => item.id === id);

  if (index === -1) {
    throw new HttpError(404, "Recipe not found");
  }

  recipes.splice(index, 1);
  await writeAll(recipes);

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listRecipes,
  getRecipeById,
  createRecipe,
  replaceRecipe,
  updateRecipe,
  deleteRecipe,
};
