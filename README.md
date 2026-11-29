# Workday api implementation

## Introduction
Application that allows you to define a configuration for specific usecases for the workday calculator

# TODO
 - Generate swagger documentation

# Configuration
The server is configured with environment variables:

| Variable | Default | Description |
|---|---|---|
| `PORT` | `8181` | Port to listen on |
| `CONFIG_DIR` | `./.config` | Directory with the `<ref>.json` configuration files |
| `CACHE_DIR` | `./.cache` | Directory for the generated cache files |
| `CONFIG_USERNAME` / `CONFIG_PASSWORD` | _(none)_ | Basic authentication credentials for `PUT /v1/:ref/config`. When not set, that endpoint is disabled (returns 503) |

Basic authentication sends the credentials base64 encoded, not encrypted: only expose the API over HTTPS (e.g. behind a reverse proxy).

## Config file format
```
{
    "zone": "nl",             // "nl" or "be"
    "numberOfYears": 1,       // cache covers Jan 1st of this year up to Dec 31st of this year + numberOfYears
    "workdays": [1, 2, 3, 4, 5], // ISO weekdays, 1 = Monday ... 7 = Sunday
    "exclude": [],            // extra non-working dates, yyyy-MM-dd
    "excludeHolidays": []     // holiday names (see GetHolidays) that should count as workdays
}
```
See `.config.example/nl.json`.

# Development
```
$ npm ci
$ npm test          # run the test suite (vitest)
$ npm run typecheck
$ npm run lint        # oxlint, forbids explicit `any`
$ npm run audit       # better-npm-audit, fails on known vulnerabilities
$ npm run start:local # rebuilds and restarts on changes
```

# Startup actions
On startup the application will try to find all the json configuration files from the .config directory and try to generate a cache file for it.

# API documentation
## GetConfig
**[GET]** ``` /v1/:ref/config```

Fetches the configuration for a specific reference

**Response:**
```
{
    "status": "SUCCESS",
    "result": {
        "zone": "nl",
        "numberOfYears": 1,
        "workdays": [
            1,
            2,
            3,
            4,
            5
        ],
        "exclude": [],
        "excludeHolidays": []
    }
}
```

## PutConfig
**[PUT]** ```/v1/:ref/config```

Writes the configuration on runtime and generates the cache file. Requires basic authentication (see Configuration).

```
$ curl -u admin:secret -X PUT -H 'Content-Type: application/json' -d @config.json localhost:8181/v1/myref/config
```

**Body (JSON):**
```
{
    "zone": "nl",
    "numberOfYears": 1,
    "workdays": [
        1,
        2,
        3,
        4,
        5
    ],
    "exclude": [],
    "excludeHolidays": []
}
```

**Response (JSON):**
```
{
    "status": "SUCCESS",
}
```

## GetHolidays
**[GET]** ```/v1/holidays/:zone```

Fetches a list of holidays for a specific zone which can be added to the configuration

**Response (JSON):**
```
{
    "status": "SUCCESS",
    "result": []
}
```

## IsWorkday
**[GET]** ```/v1/:ref/isWorkday/:date```

Checks if the given date (yyyy-MM-dd) is a workday. Dates outside the cached range return a 400.

**Response (JSON):**
```
{
    "status": "SUCCESS",
    "result": true
}
```

## AddWorkdays
**[GET]** ```/v1/:ref/addWorkdays/:date/:nrOfDays```

Returns the date that is `nrOfDays` (integer >= 1) workdays after the given date. The given date itself is never counted: Monday + 1 is Tuesday, Saturday + 1 is Monday.

**Response (JSON):**
```
{
    "status": "SUCCESS",
    "result": "2023-12-27"
}
```

# Errors
Errors return `{"status": "FAILED", "message": "..."}` with status 400 (invalid input or date out of range), 401 (authentication required), 404 (unknown ref or zone), 503 (config updates disabled) or 500.

# Running in Docker
To run the application in Docker with persistence take the following steps:
```
$ docker build -t workdaysapi .
$ docker run -p 127.0.0.1:8181:8181 -v ${PWD}/.cache:/usr/src/app/.cache -v ${PWD}/.config:/usr/src/app/.config \
    -e CONFIG_USERNAME=admin -e CONFIG_PASSWORD=change-me workdaysapi
```