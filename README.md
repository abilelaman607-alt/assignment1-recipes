# Assignment 1 — Recipes REST API (Pure Node.js)

- **Student:** Yelaman Abil
- **Group:** SE-2530
- **Student ID:** 254383 (last digit: `3`)
- **Variant:** 3 — Recipes (`/api/recipes`)

## Installation & Running

Requires Node.js LTS 22+ and npm. Zero runtime dependencies.

```bash
npm install
npm start       # run the server (node src/server.js)
npm run dev     # run with auto-reload (node --watch src/server.js)
```

By default the server listens on port `3000`. Override with `PORT`:

```bash
PORT=4000 npm start
```

## Endpoints

| Method   | Path               | Description                                    | `curl` Example                                                                                                                                                                                                    |
| -------- | ------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`    | `/`                | API information and list of routes             | `curl http://localhost:3000/`                                                                                                                                                                                     |
| `GET`    | `/api/recipes`     | List all recipes (optional `?difficulty=easy`) | `curl "http://localhost:3000/api/recipes?difficulty=easy"`                                                                                                                                                        |
| `GET`    | `/api/recipes/:id` | Get one recipe by ID                           | `curl http://localhost:3000/api/recipes/3f1c2a9e-7b4d-4c1e-9a2f-5d8e6b7c0a11`                                                                                                                                     |
| `POST`   | `/api/recipes`     | Create a new recipe (`201` + `Location`)       | `curl -i -X POST http://localhost:3000/api/recipes -H "Content-Type: application/json" -d '{"name":"Ramen","cuisine":"Japanese","difficulty":"medium","cookingTime":40}'`                                         |
| `PUT`    | `/api/recipes/:id` | Replace an existing recipe (`200`)             | `curl -X PUT http://localhost:3000/api/recipes/3f1c2a9e-7b4d-4c1e-9a2f-5d8e6b7c0a11 -H "Content-Type: application/json" -d '{"name":"Classic Omelette","cuisine":"French","difficulty":"easy","cookingTime":12}'` |
| `PATCH`  | `/api/recipes/:id` | Partially update provided fields (`200`)       | `curl -X PATCH http://localhost:3000/api/recipes/3f1c2a9e-7b4d-4c1e-9a2f-5d8e6b7c0a11 -H "Content-Type: application/json" -d '{"difficulty":"medium","cookingTime":20}'`                                          |
| `DELETE` | `/api/recipes/:id` | Delete a recipe (`204`, empty body)            | `curl -i -X DELETE http://localhost:3000/api/recipes/3f1c2a9e-7b4d-4c1e-9a2f-5d8e6b7c0a11`                                                                                                                        |

## AI Usage Statement

Gemini was used to break down assignment requirements, scaffold the project structure and boilerplate code for the Recipes variant, and prepare the Postman collection and README. All code was reviewed and tested by the student.
