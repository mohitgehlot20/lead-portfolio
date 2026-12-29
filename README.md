# Mohit Gehilot | Lead Software Engineer

Engineering leadership portfolio covering distributed systems, modernization, production reliability, data pipelines, cloud identity and technical delivery.

## Engineering reference projects

See [engineering examples](engineering/README.md) for a deterministic dependency rollout planner and SLO error-budget calculator, with automated Python tests and synthetic inputs.

## Interactive projects

- **Retry simulator** compares how fixed retries and exponential backoff with jitter affect completion rates during a simulated outage. Adjust the duration and recovery capacity to see the trade-off between successful jobs, traffic and time.
- **Energy Lab** fits a linear regression model to 28 synthetic observations. The chart updates as you change the outdoor temperature.

Both demos run in the browser. No API keys or build dependencies are required to view the site.

## Local development

Serve the site from the repository root.

```sh
python3 -m http.server 8000 --directory site
```

Open [the local portfolio](http://localhost:8000). The entry point is `site/index.html`. Styles and interactions are in the same directory. Each demo has its own directory.

## Testing

With Node.js and Python 3 installed, run the same checks used in CI.

```sh
bash tests/check.sh
```

The suite runs all 624 retry scenarios, exercises Energy Lab's slider and reset handlers, checks local links and download targets, and refreshes the two downloadable demo archives. It also runs the five tests for the engineering examples.

## Delivery

The [Pages workflow](.github/workflows/pages.yml) checks pull requests targeting `main`. A successful push to `main` publishes the contents of `site/` to GitHub Pages. Only the deployment job can publish. A manual run from the Actions tab can republish the current main branch.

For a new repository, select **GitHub Actions** in **Settings → Pages → Build and deployment → Source** before running the workflow.
