# Personal Portfolio Management System

- **Name:** Ramil Zhunussov
- **Group:** SE-2510
- **Assignment 2:** Web Application Architecture with Express

## Objective

Build a backend API with Node.js and Express that stores portfolio profiles and lets a client read, create, update and delete them. The project uses the MVC structure, a separate route module made with `express.Router()`, validation middleware and a central error handler. There is no frontend: all requests were tested in Postman.

## How to run

```bash
npm install
npm start
```

The API runs at http://localhost:3000. The profiles are stored in an array, so after a restart only the two starting profiles are left.

## Project structure

```
portfolio-api/
├── app.js                            server on port 3000, middleware, routes, error handling
├── routes/profileRoutes.js           the endpoints, made with express.Router()
├── controllers/profileController.js  reads the request and sends the JSON response
├── models/profileModel.js            the profiles array and functions to work with it
├── middleware/validateProfile.js     checks the required fields before POST and PUT
├── postman/                          Postman collection with all the requests
└── screenshots/
```

## API endpoints

| Method | Endpoint | What it does | Success | Errors |
|---|---|---|---|---|
| GET | `/api/profiles` | Returns all profiles | 200 | |
| GET | `/api/profiles/:id` | Returns one profile | 200 | 404 |
| POST | `/api/profiles` | Creates a profile | 201 | 400 |
| PUT | `/api/profiles/:id` | Updates a profile | 200 | 400, 404 |
| DELETE | `/api/profiles/:id` | Deletes a profile | 200 | 404 |

An unknown route returns 404, invalid JSON returns 400, and an unexpected server error returns 500. Every error is JSON with an `error` message, for example:

```json
{ "error": "name, email, title and bio are required" }
```

### Profile fields

| Field | Required | Description |
|---|---|---|
| `id` | set by the server | Unique ID |
| `name` | yes | Name |
| `email` | yes | Email, must contain `@` |
| `title` | yes | Professional title |
| `bio` | yes | Biography |
| `skills` | no | List of skills, an empty list by default |

## Steps

### Step 1. Create the Node.js project

```bash
npm init -y
```

![npm init](screenshots/01-npm-init.png)

### Step 2. Install Express

```bash
npm install express
```

![Installing Express](screenshots/02-install-express.png)

### Step 3. Create the Express server

`app.js` creates the server on port 3000. `express.json()` parses JSON request bodies into `req.body`. A small logger middleware prints every request to the console.

```js
app.use(express.json());

app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});
```

![Server running](screenshots/03-server-running.png)

### Step 4. MVC structure and modular routing

- **Model** (`models/profileModel.js`) stores the profiles and has functions to find, create, update and delete them.
- **Controller** (`controllers/profileController.js`) calls the model and sends the response with the right status code.
- **Routes** (`routes/profileRoutes.js`) connect each endpoint to a controller function.

The API has no pages, so the JSON response plays the role of the view.

```js
router.get('/', controller.getAllProfiles);
router.get('/:id', controller.getProfile);
router.post('/', validateProfile, controller.createProfile);
router.put('/:id', validateProfile, controller.updateProfile);
router.delete('/:id', controller.deleteProfile);
```

`app.js` connects the routes with one line:

```js
app.use('/api/profiles', profileRoutes);
```

### Step 5. CRUD operations

**GET /api/profiles** returns all profiles.

![Get all profiles](screenshots/04-get-all.png)

**GET /api/profiles/1** returns one profile.

![Get one profile](screenshots/05-get-one.png)

**POST /api/profiles** creates a profile and returns 201 Created.

![Create a profile](screenshots/06-post-created.png)

**PUT /api/profiles/3** updates the new profile.

![Update a profile](screenshots/07-put-updated.png)

**DELETE /api/profiles/3** deletes it.

![Delete a profile](screenshots/08-delete.png)

### Step 6. Validation middleware

`validateProfile` runs before POST and PUT. If `name`, `email`, `title` or `bio` is missing, or the email has no `@`, it answers 400 and the controller does not run.

```js
function validateProfile(req, res, next) {
  const { name, email, title, bio } = req.body || {};
  if (!name || !email || !title || !bio) {
    return res.status(400).json({ error: 'name, email, title and bio are required' });
  }
  ...
  next();
}
```

**POST with missing fields**

![Missing fields](screenshots/09-post-missing-fields.png)

**PUT with an empty name**

![Invalid update](screenshots/10-put-invalid.png)

### Step 7. Error handling

At the end of `app.js` there are two handlers. The first answers 404 for unknown routes. The second is the central error handler: Express knows it by its four parameters. It returns 400 for invalid JSON and 500 for any other error.

```js
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body is not valid JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});
```

**400: invalid JSON**

![Malformed JSON](screenshots/11-malformed-json.png)

**404: the profile does not exist**

![Profile not found](screenshots/13-profile-not-found.png)

**404: unknown route**

![Unknown route](screenshots/14-unknown-route.png)

**500: server error.** A normal request does not cause it, so for the screenshot `findAll` in the model was changed for a moment to throw an error.

![Server error](screenshots/15-server-error.png)

### Step 8. Testing in Postman

All requests were sent from Postman, both valid and invalid, and the status codes and JSON responses were checked. The requests are saved in `postman/portfolio-api.postman_collection.json` and can be imported into Postman.

## Summary

I created the project, installed Express, then split the code into model, controller and routes. After that I added the CRUD endpoints, the validation middleware and the error handlers, and tested everything in Postman. The main thing I learned is how MVC keeps the code organised: the routes only map URLs, the controller handles the request, and the model only works with the data.
