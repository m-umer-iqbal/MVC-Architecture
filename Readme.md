# Video & Social Platform API

A REST API for a video-sharing and social-posting platform. Built with Node.js, Express, and MongoDB, the project combines core video-platform features with a tweet-style social feed and follows an MVC-style organization.

## Features

- Register and authenticate users
- Manage user account details, avatars, and cover images
- Publish, browse, update, and delete videos
- Create and manage playlists
- Add, update, list, and delete video comments
- Create, update, and delete tweets
- Subscribe to channels and list subscribers
- Like videos, comments, and tweets
- View liked videos
- View channel statistics and uploaded videos
- Upload media to Cloudinary
- Use Postman response tests to check API behavior

## Technology

- Node.js with ES modules
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens for authentication
- bcryptjs for password hashing
- Multer for handling multipart uploads
- Cloudinary for storing media
- Nodemon for development

## Requirements

Install or configure the following before running the API:

- Node.js and npm
- MongoDB running locally or a MongoDB connection URL
- A Cloudinary account for endpoints that upload media

## Installation

Clone or download the repository, open a terminal in the project directory, and install dependencies:

```bash
npm install
```

## Environment Configuration

Create a `.env` file in the project root. For local development, it can contain:

```env
PORT=3000
CORS_ORIGIN=http://localhost:5173

# MongoDB base URL. The application adds the MVC-Architecture database name.
MONGODB_URL=mongodb://localhost:27017

ACCESS_TOKEN_SECRET=replace_with_a_long_random_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=replace_with_a_different_long_random_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Configuration notes:

- `PORT` is the port the Express server listens on.
- `CORS_ORIGIN` must match the browser origin of the frontend. For example, use `http://localhost:5173` if that is where the frontend runs.
- `MONGODB_URL` is the MongoDB base URL. The project appends the database name `MVC-Architecture`, which is defined in `src/constants.js`.
- The access-token and refresh-token secrets should be long, random, and different from one another.
- Cloudinary credentials are needed when using media upload endpoints.
- Do not commit `.env` or real credentials to source control.

## Run the API

Start the development server:

```bash
npm run dev
```

The API base URL with the example configuration is:

```text
http://localhost:3000/api/v1
```

The server connects to MongoDB before it starts listening for requests. Nodemon restarts the server when source files change.

## Project Structure

```text
src/
├── controllers/   # Request handling and application logic
├── db/            # MongoDB connection
├── middlewares/   # Authentication and upload middleware
├── models/        # Mongoose schemas and data definitions
├── routes/        # Express route definitions
├── utils/         # Shared errors, responses, and upload helpers
├── app.js         # Express configuration and route mounting
├── constants.js   # Shared constants, including the database name
└── index.js       # Environment loading, database connection, server startup
```

The code is organized around models, controllers, and routes:

- **Models** describe persisted MongoDB documents.
- **Controllers** validate requests, interact with models, and produce responses.
- **Routes** map HTTP methods and paths to controller functions and authentication middleware.

## API Reference

All routes below are prefixed with `/api/v1`. Unless noted otherwise, endpoints require a logged-in user.

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/healthcheck` | Check whether the API is responding. |

### Users and Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/users/register` | Register a new user. Accepts multipart form data, including an avatar upload. |
| `POST` | `/users/login` | Authenticate a user. |
| `GET` | `/users/logout` | Log out the authenticated user. |
| `GET` | `/users/refresh-token` | Request a refreshed access token using the refresh token. |
| `POST` | `/users/change-password` | Change the authenticated user's password. |
| `GET` | `/users/current-user` | Get the authenticated user's profile. |
| `PATCH` | `/users/update-account` | Update account information. |
| `PATCH` | `/users/update-avatar` | Upload or change the profile avatar. |
| `PATCH` | `/users/update-cover-image` | Upload or change the cover image. |
| `GET` | `/users/channel/:username` | Get a channel profile and subscription counts. |
| `GET` | `/users/history` | Get the authenticated user's watch history. |

### Videos

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/videos` | List videos. Supports pagination and query parameters in the controller. |
| `POST` | `/videos` | Publish a video using multipart form data with a video file and thumbnail. |
| `GET` | `/videos/:videoId` | Get a video by ID. |
| `PATCH` | `/videos/:videoId` | Update video details and thumbnail. |
| `DELETE` | `/videos/:videoId` | Delete a video. |
| `PATCH` | `/videos/toggle/publish/:videoId` | Toggle a video's published state. |

### Playlists

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/playlist` | Create a playlist. |
| `GET` | `/playlist/user/:userId` | List playlists for a user. |
| `GET` | `/playlist/:playlistId` | Get a playlist by ID. |
| `PATCH` | `/playlist/:playlistId` | Update a playlist. |
| `DELETE` | `/playlist/:playlistId` | Delete a playlist. |
| `PATCH` | `/playlist/add/:videoId/:playlistId` | Add a video to a playlist. |
| `PATCH` | `/playlist/remove/:videoId/:playlistId` | Remove a video from a playlist. |

### Comments

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/comments/:videoId` | Get paginated comments for a video. |
| `POST` | `/comments/:videoId` | Add a comment to a video. |
| `PATCH` | `/comments/c/:commentId` | Update a comment owned by the authenticated user. |
| `DELETE` | `/comments/c/:commentId` | Delete a comment owned by the authenticated user. |

### Tweets

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/tweets` | Create a tweet for the authenticated user. |
| `GET` | `/tweets/user/:userId` | List tweets for a user. |
| `PATCH` | `/tweets/:tweetId` | Update a tweet owned by the authenticated user. |
| `DELETE` | `/tweets/:tweetId` | Delete a tweet owned by the authenticated user. |

### Subscriptions

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/subscriptions/c/:channelId` | List a channel's subscribers. |
| `POST` | `/subscriptions/c/:channelId` | Toggle the authenticated user's subscription to a channel. |
| `GET` | `/subscriptions/u/:subscriberId` | List channels followed by a user. |

### Likes

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/likes/toggle/v/:videoId` | Toggle a like on a video. |
| `POST` | `/likes/toggle/c/:commentId` | Toggle a like on a comment. |
| `POST` | `/likes/toggle/t/:tweetId` | Toggle a like on a tweet. |
| `GET` | `/likes/videos` | List videos liked by the authenticated user. |

### Channel Dashboard

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/dashboard/stats` | Get statistics for the authenticated channel. |
| `GET` | `/dashboard/videos` | List videos uploaded by the authenticated channel. |

## Authentication

Protected routes use JWT authentication. Log in through `/users/login` before calling protected endpoints. The API uses cookies and the configured access/refresh token secrets; when calling it from a browser-based frontend, send requests with credentials enabled and configure the frontend origin in `CORS_ORIGIN`.

The API also checks ownership for operations such as editing or deleting a user's content. A valid ID alone does not grant permission to modify another user's resources.

## Test with Postman

The repository includes [`Postman-API-Testing.json`](./Postman-API-Testing.json), a Postman collection with requests and response tests.

1. Import the JSON collection into Postman.
2. Set the `server` collection variable to the API base URL, for example `http://localhost:3000/api/v1`.
3. Replace sample user, video, and playlist IDs with IDs that exist in the database you are testing.
4. Configure test account values in the collection variables, then register and log in as needed.
5. Select local files in Postman for requests that upload an avatar, cover image, video, or thumbnail.
6. Run create requests before dependent requests. For example, create a comment or tweet before using its generated ID in update, delete, or like requests.
7. Review each response test in Postman's Test Results panel.

The sample resource IDs are examples and may not exist in a fresh database. Requests that use those IDs will need valid IDs from your own test data.

## Frontend Integration

To connect a frontend:

1. Start the API and frontend on their respective development ports.
2. Set `CORS_ORIGIN` to the frontend's exact origin.
3. Use the API base URL `http://localhost:3000/api/v1` in the frontend during local development.
4. Send credentials with browser requests that rely on authentication cookies.
5. Keep database credentials, JWT secrets, and Cloudinary secrets on the server; do not place them in frontend code.

## Development Notes

- The project uses JavaScript ES modules (`"type": "module"` in `package.json`).
- The `npm run dev` script starts `src/index.js` through Nodemon.
- MongoDB database name: `MVC-Architecture`.
- File uploads are handled by Multer and uploaded to Cloudinary by the server.
- API success and error responses use shared helpers in `src/utils/`.

## License

This project currently declares the `ISC` license in `package.json`.
