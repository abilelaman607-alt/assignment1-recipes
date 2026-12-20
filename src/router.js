const {
  getInfo,
  listRecipes,
  getRecipeById,
  createRecipe,
  replaceRecipe,
  updateRecipe,
  deleteRecipe,
} = require("./handlers");
const { HttpError, sendJson } = require("./utils");

const BASE_PATH = "/api/recipes";
const ITEM_PATH_REGEX = /^\/api\/recipes\/([^/]+)$/;

const ROUTES = {
  info: {
    GET: getInfo,
  },
  collection: {
    GET: listRecipes,
    POST: createRecipe,
  },
  item: {
    GET: getRecipeById,
    PUT: replaceRecipe,
    PATCH: updateRecipe,
    DELETE: deleteRecipe,
  },
};

function sendMethodNotAllowed(res, methodMap) {
  const allowedMethods = Object.keys(methodMap).join(", ");
  sendJson(
    res,
    405,
    { error: { status: 405, message: "Method not allowed" } },
    { Allow: allowedMethods },
  );
}

async function routeRequest(req, res, url) {
  const rawPath = url.pathname;
  const pathname =
    rawPath.length > 1 && rawPath.endsWith("/")
      ? rawPath.slice(0, -1)
      : rawPath;
  const method = req.method;

  if (pathname === "/") {
    const handler = ROUTES.info[method];
    if (!handler) {
      sendMethodNotAllowed(res, ROUTES.info);
      return;
    }
    await handler(req, res, url);
    return;
  }

  if (pathname === BASE_PATH) {
    const handler = ROUTES.collection[method];
    if (!handler) {
      sendMethodNotAllowed(res, ROUTES.collection);
      return;
    }
    await handler(req, res, url);
    return;
  }

  const match = pathname.match(ITEM_PATH_REGEX);
  if (match) {
    let id;
    try {
      id = decodeURIComponent(match[1]);
    } catch {
      throw new HttpError(400, "Invalid resource ID encoding");
    }

    const handler = ROUTES.item[method];
    if (!handler) {
      sendMethodNotAllowed(res, ROUTES.item);
      return;
    }
    await handler(req, res, url, id);
    return;
  }

  throw new HttpError(404, "Route not found");
}

module.exports = {
  routeRequest,
};
