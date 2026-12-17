# Personal Portfolio Management System

- **Name:** Ramil Zhunussov
- **Group:** SE-2510
- **Assignment 2:** Web Application Architecture with Express

## Objective

Build a backend API with Node.js and Express that stores personal portfolio profiles and lets a client read, create, update and delete them. The assignment practises the MVC architecture, modular routing with `express.Router()`, middleware and error handling. There is no frontend: every function is available through an HTTP endpoint and was tested in Postman.

## How to run

Requires Node.js 18 or newer.

```bash
npm install
npm start
```

The API runs at http://localhost:3000. If that port is busy, choose another one: `PORT=3001 npm start`. Run the tests with `npm test`.

The profiles are kept in memory, so they return to the two starting profiles when the server restarts.

## Project structure

```
portfolio-api/
├── server.js                         starts the server on port 3000
├── app.js                            creates the Express app and connects middleware and routes
├── routes/profileRoutes.js           maps each endpoint to its middleware and controller
├── middleware/
│   ├── logger.js                     prints the method, path and status of every request
│   ├── validateId.js                 checks the id in the URL
│   ├── validateProfile.js            checks the profile data before it is created or updated
│   └── errorHandlers.js              404 for unknown routes and the central error handler
├── controllers/profileController.js  reads the request and sends the response
├── models/profileModel.js            stores the profiles in an array, no Express code
├── test/profiles.test.js             tests for every endpoint and status code
├── postman/                          Postman collection with all the requests
└── screenshots/
```

## API endpoints

| Method | Endpoint | What it does | Success | Errors |
|---|---|---|---|---|
| GET | `/api/profiles` | Returns all profiles | 200 | |
| GET | `/api/profiles/:id` | Returns one profile | 200 | 400, 404 |
| POST | `/api/profiles` | Creates a profile | 201 | 400 |
| PUT | `/api/profiles/:id` | Replaces the data of a profile | 200 | 400, 404 |
| DELETE | `/api/profiles/:id` | Deletes a profile | 200 | 400, 404 |

Any other path returns 404, and an unexpected server error returns 500.

### Profile fields

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | number | set by the server | Unique ID |
| `name` | string | yes | Name |
| `email` | string | yes | Email, such as `name@example.com` |
| `title` | string | yes | Professional title |
| `bio` | string | yes | Biography |
| `skills` | array of strings | no | Skills, an empty array by default |

The requirements do not list `skills`, but the grading criteria mention "profile information and skills", so it is included as an optional field.

`PUT` replaces the whole profile, so all required fields must be sent. If `skills` is left out, it becomes an empty array.

### Error format

Every error is JSON with an `error` message. Validation errors also have `details`, with one message for each wrong field:

```json
{
  "error": "Invalid profile data",
  "details": {
    "name": "name is required and must be a non-empty string"
  }
}
```

## Steps

The screenshots use port 3001, because port 3000 was already taken by another program when they were made.

### Step 1. Create the Node.js project

`npm init -y` generates `package.json`. The description, the author and the `start` and `test` scripts were added later.

![npm init](screenshots/01-npm-init.png)

### Step 2. Install Express

`npm install express` adds Express 5 to the dependencies. `node_modules` is listed in `.gitignore`, because `npm install` can restore it.

![Installing Express](screenshots/02-install-express.png)

### Step 3. Create the Express server

`app.js` sets up the application and `server.js` starts it on port 3000. `express.json()` parses JSON request bodies and puts the result into `req.body`:

```js
app.use(express.json());
```

![Server running](screenshots/03-server-running.png)

### Step 4. Split the application into model, controller and routes

- **Model** (`models/profileModel.js`) is the only file that works with the profiles array.
- **Controller** (`controllers/profileController.js`) calls the model and chooses the status code and the JSON response.
- **Routes** (`routes/profileRoutes.js`) connect the endpoints to the controller functions.

This API has no HTML pages, so the JSON response takes the place of the view in MVC.

The routes are a separate module made with `express.Router()`:

```js
router.get('/', profileController.getAllProfiles);
router.get('/:id', validateId, profileController.getProfile);
router.post('/', validateProfile, profileController.createProfile);
router.put('/:id', validateId, validateProfile, profileController.updateProfile);
router.delete('/:id', validateId, profileController.deleteProfile);
```

`app.js` connects the module with one line:

```js
app.use('/api/profiles', profileRoutes);
```

### Step 5. Implement the CRUD operations

**GET /api/profiles** returns all profiles.

![Get all profiles](screenshots/04-get-all.png)

**GET /api/profiles/1** returns one profile.

![Get one profile](screenshots/05-get-one.png)

**POST /api/profiles** creates a profile and returns 201 Created. The server chooses the ID.

![Create a profile](screenshots/06-post-created.png)

**PUT /api/profiles/3** changes the title of the new profile.

![Update a profile](screenshots/07-put-updated.png)

**DELETE /api/profiles/3** deletes it and returns the deleted profile.

![Delete a profile](screenshots/08-delete.png)

### Step 6. Validate the data with middleware

`validateProfile` runs before the controller for POST and PUT. If a required field is missing or empty, the email has the wrong format, or `skills` is not an array of strings, it answers with 400 and the controller does not run.

**POST with missing fields and a wrong email**

![Missing fields](screenshots/09-post-missing-fields.png)

**PUT with an empty name**

![Invalid update](screenshots/10-put-invalid.png)

`validateId` does the same for the ID in the URL, which must be a positive integer.

**GET with an ID that is not a number**

![Invalid id](screenshots/12-invalid-id.png)

### Step 7. Handle errors in one place

Two handlers are connected at the end of `app.js`, after the routes:

```js
app.use(notFound);
app.use(errorHandler);
```

`notFound` answers when no route matched. `errorHandler` has four parameters, which is how Express recognises an error handler. It receives errors from all routes and middleware, including the one `express.json()` creates when the body is not valid JSON.

**400: the body is not valid JSON**

![Malformed JSON](screenshots/11-malformed-json.png)

**404: the profile does not exist**

![Profile not found](screenshots/13-profile-not-found.png)

**404: the route does not exist**

![Unknown route](screenshots/14-unknown-route.png)

**500: unexpected server error.** No normal request causes this error, so for the screenshot the model's `findAll` function was temporarily replaced with one that throws. The client gets a general message, and the details are printed only in the server console.

![Server error](screenshots/15-server-error.png)

### Step 8. Test the API

All the requests above were sent from Postman. They are saved in `postman/portfolio-api.postman_collection.json`, which can be imported into Postman. The collection uses the `baseUrl` variable, `http://localhost:3000` by default.

The automated tests use the test runner built into Node.js. They cover every endpoint with valid and invalid requests and check all the status codes: 200, 201, 400, 404 and 500.

![Tests](screenshots/16-tests.png)

## Summary

The result is a small API with full CRUD for portfolio profiles. Work followed the steps above: project setup, the MVC structure, the CRUD operations, then validation and error handling, and testing at the end.

Each part has one job, so the storage can change, for example to a JSON file or a database, without changes to the routes. The finished API was checked in two ways: with requests in Postman and with automated tests.
