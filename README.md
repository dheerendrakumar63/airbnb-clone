# Wanderlust API

Wanderlust is now an API-first Express/Mongoose backend. The previous EJS UI has been removed, and backend modules use ES module syntax (`import`/`export`) instead of CommonJS.

## Architecture

- `app.js` configures Express, MongoDB, sessions, Passport, route mounting, and JSON error handling.
- `routes/` defines endpoint paths and request middleware.
- `controllers/` contains request handlers and returns JSON responses.
- `models/` contains Mongoose models for listings, reviews, and users.
- `middleware.js` contains authentication, ownership, author, and Joi validation middleware.
- `schema.js` contains Joi request validation schemas.
- `cloudConfig.js` configures Cloudinary storage for listing image uploads.

## Setup

Create a `.env` file with:

```env
ATLASDB_URL=your_mongodb_connection_string
SECRET=your_session_secret
MAP_TOKEN=your_mapbox_token
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
PORT=8080
```

`SECRET` is used to sign the session cookie. The Mongo session store does not encrypt session documents by default, which avoids `connect-mongo`/`kruptein` complexity errors for ordinary development secrets.

Install dependencies and start the server:

```bash
npm install
npm start
```

Default base URL:

```text
http://localhost:8080
```

## Response Format

Successful responses follow this shape:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {}
}
```

Errors follow this shape:

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "statusCode": 400
  }
}
```

## Authentication

Authentication uses Passport local strategy with cookie-backed sessions. In Postman, keep cookies enabled so authenticated requests reuse the session created by `POST /login` or `POST /signup`.

## API Reference

### Health / Info

`GET /`

Returns basic API metadata and endpoint groups.

### Auth

`POST /signup`

Registers a user and starts a session.

Body:

```json
{
  "username": "demo-user",
  "email": "demo@example.com",
  "password": "password123"
}
```

`POST /login`

Logs in an existing user and starts a session.

Body:

```json
{
  "username": "demo-user",
  "password": "password123"
}
```

`POST /logout`

Logs out the current session.

### Listings

`GET /listings`

Returns all listings.

`GET /listings/:id`

Returns one listing, including populated owner and review author data.

`POST /listings`

Requires authentication. Creates a listing. Supports JSON body with an `image` object, or multipart form-data with an uploaded `listing[image]` file.

JSON body:

```json
{
  "listing": {
    "title": "Cozy Beach House",
    "description": "A peaceful stay near the water.",
    "location": "Goa",
    "country": "India",
    "price": 4500,
    "image": {
      "url": "https://example.com/image.jpg",
      "filename": "image.jpg"
    }
  }
}
```

Multipart fields:

```text
listing[title]
listing[description]
listing[location]
listing[country]
listing[price]
listing[image] file
```

`PUT /listings/:id`

Requires authentication and listing ownership. Updates a listing. Uses the same body format as create.

`DELETE /listings/:id`

Requires authentication and listing ownership. Deletes a listing and its linked reviews.

### Reviews

`POST /listings/:id/reviews`

Requires authentication. Creates a review for a listing.

Body:

```json
{
  "review": {
    "rating": 5,
    "comment": "Great stay!"
  }
}
```

`DELETE /listings/:id/reviews/:reviewId`

Requires authentication and review authorship. Deletes a review.

## Postman

Import `postman/Wanderlust API.postman_collection.json` into Postman. The collection includes a `baseUrl` variable set to `http://localhost:8080`.
