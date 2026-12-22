# FlipPlay — Full-Stack Media Streaming & Creator Studio

FlipPlay is a full-stack web application consisting of a **Laravel REST API** (with JWT authentication, role-based access control, and file upload) and a **pure-JavaScript frontend**.

## Technologies Used

- **Backend:** PHP, Laravel, JWT Auth (`tymon/jwt-auth` / `php-open-source-saver/jwt-auth`), SQLite/MySQL
- **Frontend:** HTML5, CSS3, Pure JavaScript (`fetch` API, `FormData`, `localStorage`)
- **Testing & Docs:** Postman Collection, Markdown

## Folder Structure

```text
FlipPlay-PHP-Demo/
├── frontend/                  # Pure-JS frontend
│   ├── index.html             # Main media catalog & role-adaptive navbar
│   ├── login.html             # User login page
│   ├── register.html          # User registration page
│   ├── creator-studio.html    # Creator Studio (creator role only, FormData upload)
│   ├── config.js              # Centralized API_BASE_URL configuration
│   ├── app.js                 # Frontend logic, auth, fetch, validation
│   └── style.css              # UI styling
├── laravel/                   # Laravel REST API backend
│   ├── app/Http/Controllers/  # AuthController, MediaController, UserController
│   ├── config/cors.php        # CORS configuration
│   ├── routes/api.php         # API routes
│   └── .env.example           # Environment variable template
├── postman_collection.json    # Postman collection for testing API endpoints
└── README.md                  # Project documentation
```

## Installation Steps

1. Navigate to the backend directory:
   ```bash
   cd laravel
   ```
2. Install PHP dependencies:
   ```bash
   composer install
   ```
3. Copy `.env.example` to `.env` and configure your database:
   ```bash
   cp .env.example .env
   ```
4. Generate application key and JWT secret:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
5. Run database migrations and link storage:
   ```bash
   php artisan migrate --seed
   php artisan storage:link
   ```

## How to Run

### 1. Start the Backend Server
```bash
cd laravel
php artisan serve
```
The API will be available at `http://localhost:8000/api`.

### 2. Start the Frontend
Open `frontend/index.html` using **Live Server** (e.g., `http://127.0.0.1:5500/frontend/index.html`) or any static file server.
If your backend URL differs, update `API_BASE_URL` in `frontend/config.js`.

## API Endpoint Documentation

| Method | Endpoint | Auth | Role | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | No | Public | Registers a new user (`user` or `creator`) |
| `POST` | `/api/login` | No | Public | Logs in and returns a JWT token |
| `GET` | `/api/media` | No | Public | Displays the list of all media |
| `GET` | `/api/media/{media}` | No | Public | Displays details of a single media item |
| `GET` | `/api/me` | Yes (Bearer) | Any authenticated | Displays the active user's profile |
| `POST` | `/api/logout` | Yes (Bearer) | Any authenticated | Invalidates the JWT token and logs out |
| `GET` | `/api/users/{user}` | Yes (Bearer) | Any authenticated | Displays user profile details |
| `GET` | `/api/users/{user}/collection` | Yes (Bearer) | Any authenticated | Lists media in the user's collection |
| `POST` | `/api/users/{user}/collection/{media}` | Yes (Bearer) | Any authenticated | Adds a media item to the user's collection |
| `DELETE` | `/api/users/{user}/collection/{media}` | Yes (Bearer) | Any authenticated | Removes a media item from the user's collection |
| `POST` | `/api/media` | Yes (Bearer) | `creator` | Creates new media (supports `FormData` file upload) |
| `PATCH` | `/api/media/{media}` | Yes (Bearer) | `creator` | Updates media (use `POST` + `_method=PATCH` for file upload) |
| `DELETE` | `/api/media/{media}` | Yes (Bearer) | `creator` | Deletes a media item and its uploaded file |
