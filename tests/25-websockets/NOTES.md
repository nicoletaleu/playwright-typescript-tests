# 25 - WebSockets

## The idea

A WebSocket stays open and both sides send when they want.
`page.routeWebSocket(url, handler)` lets the test be the server.

| Call | Effect |
|---|---|
| `ws.onMessage(fn)` | what the page sent |
| `ws.send(data)` | push to the page |
| `ws.close()` | hang up |
| `ws.connectToServer()` | pass through to the real server, to watch or change messages |

- Register it **before** `goto`.
- To only listen, without mocking: `page.on('websocket', ws => ws.on('framereceived', ...))`.
- Test the unhappy paths: hang-up and a malformed message. They are hard to
  produce with a real server and easy with a mock.

## Running it

| Command | What it does |
|---|---|
| `npx playwright test tests/25-websockets` | this lesson |
