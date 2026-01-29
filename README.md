# Playwright POM Framework

A comprehensive end-to-end testing framework using the Page Object Model (POM) design pattern, demonstrating all major
features of Playwright.

## 🚀 Features

- **Page Object Model** - Clean separation of test logic and page interactions
- **TypeScript** - Full type safety with path aliases
- **Multi-Browser Testing** - Chromium, Firefox, WebKit support
- **Mobile Emulation** - iPhone, Pixel, iPad device testing
- **API Testing** - REST API testing with custom helpers
- **Visual Testing** - Screenshot comparison and regression testing
- **Accessibility Testing** - WCAG compliance with axe-core
- **Network Mocking** - Request interception and response mocking
- **Tracing & Debugging** - Video recording, screenshots, traces
- **Authentication** - Storage state management for login persistence
- **Parallel Execution** - Configurable worker count for speed
- **Data-Driven Testing** - Multiple data source support (JSON, CSV, Excel, SQLite)

## 📁 Project Structure

```
playwright-pom-framework/
├── src/
│   ├── pages/           # Page Object classes
│   │   ├── BasePage.ts  # Abstract base page
│   │   ├── HomePage.ts  # TodoMVC home page
│   │   └── LoginPage.ts # Login page
│   ├── components/      # Reusable UI components
│   │   ├── BaseComponent.ts
│   │   ├── FormComponent.ts
│   │   ├── ModalComponent.ts
│   │   └── NavigationComponent.ts
│   ├── fixtures/        # Custom test fixtures
│   │   ├── base.fixture.ts
│   │   ├── auth.fixture.ts
│   │   ├── api.fixture.ts
│   │   ├── global-setup.ts
│   │   └── global-teardown.ts
│   ├── utils/           # Helper utilities
│   │   ├── logger.ts
│   │   ├── testData.ts
│   │   ├── fileHelper.ts
│   │   ├── networkHelper.ts
│   │   ├── DataProvider.ts    # Unified data provider
│   │   └── dataReaders/       # Data source readers
│   │       ├── JsonDataReader.ts
│   │       ├── CsvDataReader.ts
│   │       ├── ExcelDataReader.ts
│   │       └── DatabaseDataReader.ts
│   ├── data/            # Test data files
│   │   ├── testdata.json
│   │   ├── testdata.csv
│   │   ├── testdata.xlsx
│   │   └── testdata.db
│   ├── config/          # Configuration files
│   │   ├── environments.ts
│   │   ├── devices.ts
│   │   └── dataSource.config.ts
│   └── types/           # TypeScript type definitions
│       └── index.ts
├── tests/
│   ├── e2e/             # End-to-end tests
│   │   ├── todo.spec.ts
│   │   └── navigation.spec.ts
│   ├── api/             # API tests
│   │   └── api.spec.ts
│   ├── visual/          # Visual regression tests
│   │   └── visual.spec.ts
│   ├── accessibility/   # Accessibility tests
│   │   └── a11y.spec.ts
│   ├── mobile/          # Mobile device tests
│   │   └── mobile.spec.ts
│   ├── advanced/        # Advanced feature tests
│   │   ├── network.spec.ts
│   │   ├── tracing.spec.ts
│   │   └── file-handling.spec.ts
│   ├── data-driven/     # Data-driven tests
│   │   ├── dataDriven.spec.ts
│   │   └── multiSource.spec.ts
│   └── auth.setup.ts    # Authentication setup
├── test-data/           # Test data files
│   ├── users.json
│   ├── todos.json
│   └── api-responses.json
├── playwright.config.ts # Playwright configuration
├── tsconfig.json        # TypeScript configuration
├── package.json         # Dependencies and scripts
└── .env.example         # Environment variables template
```

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## 🏃 Running Tests

```bash
# Run all tests
npm test

# Run tests in headed mode
npm run test:headed

# Run tests in UI mode
npm run test:ui

# Run specific test file
npm run test:e2e

# Run API tests
npm run test:api

# Run visual tests
npm run test:visual

# Run accessibility tests
npm run test:a11y

# Run mobile tests
npm run test:mobile

# Run smoke tests
npm run test:smoke

# Run with specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Debug tests
npm run test:debug

# Generate HTML report
npm run report

# Run data-driven tests
npm run test:data-driven

# Run with specific data source
npm run test:data:json
npm run test:data:csv
npm run test:data:excel
npm run test:data:db
```

## 📝 Writing Tests

### Basic Test Example

```typescript
import { test, expect } from '../src/fixtures/base.fixture';

test('should add a todo', async ({ homePage }) => {
  await homePage.navigate();
  await homePage.addTodo('New todo item');
  await homePage.assertTodoExists('New todo item');
});
```

### Using Page Objects

```typescript
import { HomePage } from '../src/pages/HomePage';

test('using page object', async ({ page }) => {
  const homePage = new HomePage(page);
  await homePage.navigate();
  await homePage.addTodos(['Todo 1', 'Todo 2']);
  await homePage.completeTodo('Todo 1');
  await homePage.assertTodoCount(2);
});
```

### API Testing

```typescript
import { test, expect } from '../src/fixtures/api.fixture';

test('API test', async ({ api }) => {
  const response = await api.get('/posts/1');
  api.assertSuccess(response);
  expect(response.data.id).toBe(1);
});
```

### Data-Driven Testing

```typescript
import {test, expect} from '@playwright/test';
import {getEnabledTodoTestData} from '../src/utils';

test.describe('Data-Driven Tests', () => {
    test('parameterized test', async ({page}) => {
        const testData = await getEnabledTodoTestData();

        for (const testCase of testData) {
            await test.step(`Test: ${testCase.testName}`, async () => {
                // Use testCase.todoTitle, testCase.shouldComplete, etc.
            });
        }
    });
});
```

#### Switching Data Sources

Set the `TEST_DATA_SOURCE` environment variable:

```bash
# Use JSON (default)
TEST_DATA_SOURCE=json npm run test:data-driven

# Use CSV
TEST_DATA_SOURCE=csv npm run test:data-driven

# Use Excel
TEST_DATA_SOURCE=excel npm run test:data-driven

# Use SQLite Database
TEST_DATA_SOURCE=db npm run test:data-driven
```

#### Using Specific Data Readers

```typescript
import { JsonDataReader, CsvDataReader, ExcelDataReader, DatabaseDataReader } from '../src/utils/dataReaders';

// JSON
const jsonReader = new JsonDataReader('path/to/data.json', 'sectionName');
const jsonData = await jsonReader.readEnabled<MyType>();

// CSV
const csvReader = new CsvDataReader('path/to/data.csv');
const csvData = await csvReader.readAll<MyType>();

// Excel
const excelReader = new ExcelDataReader('path/to/data.xlsx', 'SheetName');
const excelData = await excelReader.readFiltered<MyType>({ status: 'active' });

// SQLite
const dbReader = new DatabaseDataReader('path/to/data.db', 'tableName');
const dbData = await dbReader.readById<MyType>('ID-001');
dbReader.close();
```

## 🔧 Configuration

### Environment Variables

Copy `.env.example` to `.env` and configure:

```env
BASE_URL=https://demo.playwright.dev/todomvc
API_BASE_URL=https://jsonplaceholder.typicode.com
AUTH_USERNAME=testuser@example.com
AUTH_PASSWORD=password123

# Data-Driven Testing Configuration
TEST_DATA_SOURCE=json  # Options: json, csv, excel, db
DATA_FILE_PATH_JSON=src/data/testdata.json
DATA_FILE_PATH_CSV=src/data/testdata.csv
DATA_FILE_PATH_EXCEL=src/data/testdata.xlsx
DB_PATH=src/data/testdata.db
DATA_SECTION=todos
DATA_SHEET_NAME=todos
DB_TABLE_NAME=todos
```

### Browser Configuration

Edit `playwright.config.ts` to customize:

- Browser projects
- Viewport sizes
- Timeouts
- Retry settings
- Reporter options

## 📊 Reports

- **HTML Report**: `npm run report`
- **Trace Viewer**: `npx playwright show-trace trace.zip`
- **Test Results**: `test-results/` directory

## 🏷️ Test Tags

Use tags to organize and filter tests:

```bash
# Run smoke tests
npx playwright test --grep @smoke

# Run regression tests
npx playwright test --grep @regression

# Exclude slow tests
npx playwright test --grep-invert @slow
```

## 📚 Documentation

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Page Object Model](https://playwright.dev/docs/pom)
- [API Testing](https://playwright.dev/docs/api-testing)
- [Visual Comparisons](https://playwright.dev/docs/test-snapshots)

## 📄 License

MIT License

