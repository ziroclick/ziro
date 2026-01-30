# @ziro/qa-framework

> Parametric E2E Testing Framework with video recording and auto-documentation

## Features

- **📝 YAML-defined tests** - No code required, just YAML
- **🎥 Video recording** - Every test run recorded automatically
- **📸 Screenshots** - Capture each step for documentation
- **📄 Auto-documentation** - Generates markdown reports with embedded media
- **🔄 Portable** - Works with any project using Playwright
- **⚡ Templates** - Reusable templates for CRUD, Auth, Navigation

## Installation

```bash
# In your project
pnpm add @ziro/qa-framework
```

## Quick Start

```bash
# Initialize in your project
npx qa init

# Edit qa-suites/example.yaml

# Run tests
npx qa run
```

## Usage

### CLI Commands

```bash
# Run all test suites
qa run

# Run specific suite
qa run auth

# Run with visible browser
qa run --headed

# List available suites
qa list

# View reports
qa report
```

### Configuration

Create `qa.config.json`:

```json
{
  "suitesDir": "./qa-suites",
  "outputDir": "./qa-results",
  "baseUrl": "http://localhost:3000",
  "authStatePath": "./e2e/.auth/admin.json",
  "video": "on",
  "screenshots": "on",
  "headless": true
}
```

### YAML Test Format

```yaml
suite: My Tests
config:
  baseUrl: http://localhost:3000
  auth: true

tests:
  - id: page_loads
    name: "Page should load"
    steps:
      - goto: /
      - wait: h1
    expect:
      - visible: h1

  - id: form_submit
    name: "Form submits successfully"
    steps:
      - goto: /contact
      - fill:
          selector: '[name="email"]'
          value: "test@example.com"
      - click: button[type="submit"]
    expect:
      - toast: "Success"
```

### Available Step Actions

| Action | Format |
|--------|--------|
| `goto` | `goto: /path` |
| `click` | `click: selector` |
| `fill` | `fill: { selector: "...", value: "..." }` |
| `type` | `type: { selector: "...", text: "..." }` |
| `select` | `select: { selector: "...", value: "..." }` |
| `check` | `check: selector` |
| `uncheck` | `uncheck: selector` |
| `hover` | `hover: selector` |
| `wait` | `wait: selector` or `wait: 1000` (ms) |
| `screenshot` | `screenshot: name` |

### Available Assertions

| Assertion | Format |
|-----------|--------|
| `visible` | `visible: selector` |
| `hidden` | `hidden: selector` |
| `text` | `text: { selector: "...", value: "..." }` |
| `url` | `url: /exact/path` |
| `url_contains` | `url_contains: /partial` |
| `toast` | `toast: "message"` |
| `count` | `count: { selector: "...", value: 5 }` |
| `value` | `value: { selector: "...", value: "..." }` |

### Variables

Use `{{variable}}` syntax:

- `{{timestamp}}` - Current timestamp
- `{{random}}` - Random string
- `{{date}}` - Current date
- `{{env.VAR_NAME}}` - Environment variable

## Output

After running tests:

```
qa-results/
├── recordings/     # Video recordings (.webm)
├── screenshots/    # Step screenshots (.png)
└── reports/        # Markdown reports
    ├── index.md    # Summary report
    └── suite-name.md
```

## Templates

Copy templates from `templates/` folder:

- `crud.yaml` - Generic CRUD operations
- `auth.yaml` - Authentication flows
- `navigation.yaml` - Navigation tests

## Programmatic Usage

```typescript
import { runQA } from '@ziro/qa-framework';

const results = await runQA({
  suitesDir: './qa-suites',
  baseUrl: 'http://localhost:3000',
});

console.log(`Passed: ${results.reduce((a, r) => a + r.passed, 0)}`);
```

## License

MIT
