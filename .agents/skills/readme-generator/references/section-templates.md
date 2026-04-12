# Section Templates

Copy these as starting points, then fill with project-specific content.
Never use them verbatim — always customize.

---

## Contributing Section (Open Source)
```markdown
## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

Please make sure your PR passes all tests and follows the existing code style.
```

## License Section
```markdown
## License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.
```

```markdown
## License

Copyright © 2024 [Author Name]. All rights reserved.

This project is licensed under the Apache 2.0 License — see [LICENSE](LICENSE) for details.
```

## Acknowledgments Section
```markdown
## Acknowledgments

- [Library A](https://link) — used for X
- [Project B](https://link) — inspiration for the architecture
- [Author Name](https://github.com/user) — original concept
```

## Environment Variables Table
```markdown
## Configuration

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `SECRET_KEY` | ✅ | — | App secret for sessions/JWT |
| `PORT` | ❌ | `3000` | HTTP server port |
| `LOG_LEVEL` | ❌ | `info` | One of: `debug`, `info`, `warn`, `error` |
| `REDIS_URL` | ❌ | — | Redis URL for caching (optional) |
```

## Project Structure Section
```markdown
## Project Structure

```
project-name/
├── src/
│   ├── controllers/    # Request handlers
│   ├── models/         # Data models
│   ├── services/       # Business logic
│   └── utils/          # Shared utilities
├── tests/
│   ├── unit/
│   └── integration/
├── docs/               # Additional documentation
├── .env.example
├── Dockerfile
└── README.md
```

## Running Tests
```markdown
## Running Tests

```bash
# Run all tests
npm test

# Run with coverage report
npm run test:coverage

# Run specific test file
npm test -- --grep "auth"
```

Tests are located in `tests/`. Each module has a corresponding test file.
```

## Docker / Deployment
```markdown
## Deployment

### Docker

```bash
# Build image
docker build -t project-name .

# Run container
docker run -p 3000:3000 --env-file .env project-name
```

### Docker Compose

```bash
docker compose up -d
```

See `docker-compose.yml` for the full service configuration.
```

## Roadmap Section
```markdown
## Roadmap

- [x] Core feature A
- [x] Feature B
- [ ] Feature C (in progress)
- [ ] Feature D (planned)
- [ ] Feature E (under consideration)

See [open issues](https://github.com/USER/REPO/issues) for the full list.
```

## Contact / Support
```markdown
## Support

- 📖 [Documentation](https://docs.example.com)
- 🐛 [Report a bug](https://github.com/USER/REPO/issues/new?template=bug_report.md)
- 💡 [Request a feature](https://github.com/USER/REPO/issues/new?template=feature_request.md)
- 💬 [Join our Discord](https://discord.gg/link)
```
