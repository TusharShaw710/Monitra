# Smart Website Monitoring API

A minimal backend starter for the Smart Website Monitoring Platform, built with Node.js, Express, and JavaScript ES modules.

## Requirements

- Node.js 18 or newer
- npm

## Installation

From this `Backend` directory, install the dependencies:

```bash
npm install
```

## Environment setup

Copy `.env.example` to `.env` and adjust the values for your environment:

```bash
cp .env.example .env
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead. The starter defaults are `PORT=3000`, `NODE_ENV=development`, and `FRONTEND_URL=http://localhost:5173`. `PORT` must be a valid port number, `NODE_ENV` must be `development`, `production`, or `test`, and `FRONTEND_URL` must be a valid URL.

## Run the backend

Start with automatic restarts during development:

```bash
npm run dev
```

Start normally:

```bash
npm start
```

The health endpoint is available at `GET http://localhost:3000/api/health` and responds with:

```json
{
  "success": true,
  "message": "Smart Website Monitoring API is running"
}
```

## Website URL safety

Website creation and URL updates accept only normalized HTTP or HTTPS URLs. The API rejects URL credentials, local-only hostnames, and literal IPv4 or IPv6 addresses in private, loopback, link-local, multicast, or reserved ranges. No outbound request or DNS lookup is made when a website is saved.

These input checks do not prevent DNS rebinding or a public hostname resolving to a private address later. Before Phase 2 monitoring makes any network connection, its HTTP processor must resolve the hostname immediately before connecting, reject the destination if any resolved address is not publicly routable, and connect only to a validated address while preserving correct TLS hostname verification. It must disable automatic redirects or validate every redirect destination with the same checks before following it. DNS results must not be trusted from website creation time.
