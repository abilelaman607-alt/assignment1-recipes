const fs = require("fs/promises");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DATA_FILE = path.join(DATA_DIR, "recipes.json");

async function ensureFileExists() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    if (err.code !== "ENOENT") {
      throw err;
    }
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readAll() {
  await ensureFileExists();
  const content = await fs.readFile(DATA_FILE, "utf8");
  const trimmed = content.trim();

  if (!trimmed) {
    return [];
  }

  const parsed = JSON.parse(trimmed);
  if (!Array.isArray(parsed)) {
    throw new Error("Data file must contain a JSON array");
  }

  return parsed;
}

async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const serialized = JSON.stringify(records, null, 2) + "\n";
  await fs.writeFile(DATA_FILE, serialized, "utf8");
}

module.exports = {
  readAll,
  writeAll,
  DATA_FILE,
};
