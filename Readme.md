# Event Tracking System

Event tracking and analytics API built with Node.js, Express, and MySQL.

## Table of Contents
- Overview
- Features
- Tech Stack
- Getting Started
- Configuration
- Running the App
- API Reference
- Testing
- Project Structure
- Troubleshooting
- License

## Overview
This service captures user events (page views, button clicks) and exposes a simple analytics report per user. On startup it validates DB connectivity and applies required migrations automatically.

## Features
- Track events: `page_view`, `button_click`
- Per-user analytics report (7-day page views, most clicked button, average time on page)
- Input validation middleware
- Auto-migrations on startup

## Tech Stack
- Node.js, Express
- MySQL (mysql2)
- Jest (unit tests)

## Getting Started
```bash
npm install
```

## Configuration
Create `.env` in the project root:
```env
HOST=localhost
USER=your_mysql_username
PASSWORD=your_mysql_password
DATABASE=your_database_name
PORT=3000
```

## Running the App
```bash
# Development
npm run dev

# Production-like
npm start
```
The server checks DB health, runs migrations, and starts on `http://localhost:3000`.

## API Reference
- POST `/api/track-event`
  - Body
    - `event_type` ("page_view" | "button_click") – required
    - `user_id` (number) – required, positive integer
    - `page_url` (string) – optional
  - 201 Response
    - `{ success, data: { event_id, event_type, user_id, page_url, timestamp }, message }`

- GET `/api/analytics-report/:userId`
  - Params: `userId` (number)
  - 200 Response
    - `{ success, data: { total_page_views, most_clicked_button, average_page_times }, message }`

## Testing
```bash
npm test
```
Unit tests cover services, controllers, and validation.

## Project Structure
```
controllers/            # Request handlers
routes/                 # Express routes
services/               # Business logic & DB queries
database/               # Schema & migrations
utils/                  # Validation middleware
tests/                  # Unit tests
index.js                # App entry point
db.js                   # DB connection setup
jest.config.js          # Jest configuration
```

## Troubleshooting
- Ensure MySQL is running and credentials in `.env` are correct.
- If the server exits on startup, check logs for DB health/migration errors.

## License
ISC