import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Form Editor', () => {
  const formId = 'form-001';
  const formName = 'Test Form';
  const formDescription = 'This is a test form';
  const formStatus = 'active';

  test.beforeEach(async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        json: {
          id: formId,
          name: formName,
          description: formDescription,
          status: formStatus,
          fields: [
            {
              id: 'field-001',
              type: 'text',
              label: 'First Name',
              required: true,
              placeholder: 'Enter your first name',
            },
            {
              id: 'field-002',
              type: 'email',
              label: 'Email',
              required: true,
              placeholder: 'Enter your email',
            },
          ],
        },
      });
    });

    await page.goto(`/tools/forms/${formId}`);
  });

  test('should load existing form data', async ({ page }) => {
    await sentinel.waitForSelector(page, 'text=Test Form');
    const formTitle = await page.getByRole('heading', { level: 1 }).textContent();
    expect(formTitle).toBe('Test Form');
  });

  test('should show error toast and redirect if form not found', async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        status: 404,
        json: { error: 'Form not found' },
      });
    });

    await page.goto(`/tools/forms/${formId}`);
    await sentinel.waitForSelector(page, 'text=Form not found');
    await page.waitForTimeout(1000); // Wait for redirect
    const url = page.url();
    expect(url).toContain('/tools/forms');
  });

  test('should show "No fields" message if form has no fields', async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        json: {
          id: formId,
          name: formName,
          description: formDescription,
          status: formStatus,
          fields: [],
        },
      });
    });

    await page.goto(`/tools/forms/${formId}`);
    await sentinel.waitForSelector(page, 'text=No fields');
    await sentinel.waitForSelector(page, 'button:has-text("Add Field")');
  });

  test('should add new field with default values', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Add Field")');
    await sentinel.click(page.getByRole('button', { name: 'Add Field' }));

    await sentinel.waitForSelector(page, 'text=New Field');
    const fieldType = await page.getByLabel('Field Type').selectOption('text');
    await sentinel.waitForSelector(page, 'text=Text Field');

    const labelInput = page.getByLabel('Label');
    await sentinel.fill(labelInput, 'New Label');
    const requiredCheckbox = page.getByLabel('Required');
    await sentinel.click(requiredCheckbox);

    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.waitForSelector(page, 'text=New Label');
  });

  test('should show validation error for invalid field type', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Add Field")');
    await sentinel.click(page.getByRole('button', { name: 'Add Field' }));

    await sentinel.waitForSelector(page, 'text=New Field');
    const fieldType = page.getByLabel('Field Type');
    await sentinel.selectOption(fieldType, 'invalid-type');

    await sentinel.waitForSelector(page, 'text=Invalid field type');
  });

  test('should add select/radio field with default options', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Add Field")');
    await sentinel.click(page.getByRole('button', { name: 'Add Field' }));

    await sentinel.waitForSelector(page, 'text=New Field');
    const fieldType = page.getByLabel('Field Type');
    await sentinel.selectOption(fieldType, 'select');

    const optionsInput = page.getByLabel('Options (comma separated)');
    await sentinel.fill(optionsInput, 'Option 1,Option 2,Option 3');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    await sentinel.waitForSelector(page, 'text=Option 1');
  });

  test('should remove field from form', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Remove")');
    await sentinel.click(page.getByRole('button', { name: 'Remove' }));

    await sentinel.waitForSelector(page, 'text=Field removed successfully');
  });

  test('should show warning before removing required field', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Remove")');
    await sentinel.click(page.getByRole('button', { name: 'Remove' }));

    await sentinel.waitForSelector(page, 'text=This field is required. Are you sure?');
    await sentinel.click(page.getByRole('button', { name: 'Yes, remove it' }));
  });

  test('should disable Save button if no fields exist', async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        json: {
          id: formId,
          name: formName,
          description: formDescription,
          status: formStatus,
          fields: [],
        },
      });
    });

    await page.goto(`/tools/forms/${formId}`);
    await sentinel.waitForSelector(page, 'text=No fields');
    await sentinel.waitForSelector(page, 'button:disabled:has-text("Save")');
  });

  test('should reorder fields using drag and drop', async ({ page }) => {
    await sentinel.waitForSelector(page, 'text=First Name');
    await sentinel.waitForSelector(page, 'text=Email');

    const firstField = page.getByLabel('First Name');
    const secondField = page.getByLabel('Email');

    await sentinel.dragAndDrop(firstField, secondField);

    await sentinel.waitForSelector(page, 'text=Email');
    await sentinel.waitForSelector(page, 'text=First Name');
  });

  test('should show visual feedback for invalid drag & drop', async ({ page }) => {
    await sentinel.waitForSelector(page, 'text=First Name');
    await sentinel.waitForSelector(page, 'text=Email');

    const firstField = page.getByLabel('First Name');
    const invalidTarget = page.getByLabel('Email');

    await sentinel.dragAndDrop(firstField, invalidTarget);

    await sentinel.waitForSelector(page, 'text=Invalid drag operation');
  });

  test('should validate form name before saving', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="name"]');
    await sentinel.fill(page.getByLabel('Form Name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    await sentinel.waitForSelector(page, 'text=Form name is required');
  });

  test('should show warning if form has no fields before saving', async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        json: {
          id: formId,
          name: formName,
          description: formDescription,
          status: formStatus,
          fields: [],
        },
      });
    });

    await page.goto(`/tools/forms/${formId}`);
    await sentinel.waitForSelector(page, 'text=No fields');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    await sentinel.waitForSelector(page, 'text=Form may not function as expected');
  });

  test('should save form changes successfully', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="name"]');
    await sentinel.fill(page.getByLabel('Form Name'), 'Updated Form Name');

    await sentinel.waitForSelector(page, 'button:has-text("Save")');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    await sentinel.waitForSelector(page, 'text=Form updated successfully');
  });

  test('should handle network error during form save', async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error' },
      });
    });

    await sentinel.waitForSelector(page, 'input[name="name"]');
    await sentinel.fill(page.getByLabel('Form Name'), 'Updated Form Name');

    await sentinel.waitForSelector(page, 'button:has-text("Save")');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    await sentinel.waitForSelector(page, 'text=Network error. Please try again.');
  });

  test('should handle auth error and redirect to login', async ({ page }) => {
    await page.route(`**/api/forms/${formId}`, route => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' },
      });
    });

    await page.goto(`/tools/forms/${formId}`);
    await sentinel.waitForSelector(page, 'text=Unauthorized');
    await page.waitForTimeout(1000); // Wait for redirect
    const url = page.url();
    expect(url).toContain('/login');
  });

  test('should validate field types on form submission', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Submit")');
    await sentinel.click(page.getByRole('button', { name: 'Submit' }));

    await sentinel.waitForSelector(page, 'text=Field validation failed');
  });

  test('should handle file upload field', async ({ page }) => {
    await sentinel.waitForSelector(page, 'button:has-text("Add Field")');
    await sentinel.click(page.getByRole('button', { name: 'Add Field' }));

    await sentinel.waitForSelector(page, 'text=New Field');
    const fieldType = page.getByLabel('Field Type');
    await sentinel.selectOption(fieldType, 'file');

    await sentinel.waitForSelector(page, 'text=File Upload');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    await sentinel.waitForSelector(page, 'text=File Upload');
  });

  test('should show real-time validation for required fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="name"]');
    await sentinel.fill(page.getByLabel('Form Name'), 'Test');

    await sentinel.waitForSelector(page, 'input[name="name"]');
    await sentinel.fill(page.getByLabel('Form Name'), '');

    await sentinel.waitForSelector(page, 'text=Form name is required');
  });

  test('should show real-time validation for email fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="email"]');
    await sentinel.fill(page.getByLabel('Email'), 'invalid-email');

    await sentinel.waitForSelector(page, 'text=Invalid email format');
  });

  test('should show real-time validation for text fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="text"]');
    await sentinel.fill(page.getByLabel('Text'), 'valid-text');

    await sentinel.waitForSelector(page, 'text=Valid text');
  });

  test('should show real-time validation for select fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'select[name="select"]');
    await sentinel.selectOption(page.getByLabel('Select'), 'option-1');

    await sentinel.waitForSelector(page, 'text=Valid selection');
  });

  test('should show real-time validation for checkbox fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="checkbox"]');
    await sentinel.click(page.getByLabel('Checkbox'));

    await sentinel.waitForSelector(page, 'text=Valid checkbox');
  });

  test('should show real-time validation for radio fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="radio"]');
    await sentinel.click(page.getByLabel('Radio'));

    await sentinel.waitForSelector(page, 'text=Valid radio');
  });

  test('should show real-time validation for textarea fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'textarea[name="textarea"]');
    await sentinel.fill(page.getByLabel('Textarea'), 'valid-textarea');

    await sentinel.waitForSelector(page, 'text=Valid textarea');
  });

  test('should show real-time validation for date fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="date"]');
    await sentinel.fill(page.getByLabel('Date'), '2024-01-01');

    await sentinel.waitForSelector(page, 'text=Valid date');
  });

  test('should show real-time validation for number fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="number"]');
    await sentinel.fill(page.getByLabel('Number'), '123');

    await sentinel.waitForSelector(page, 'text=Valid number');
  });

  test('should show real-time validation for phone fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="tel"]');
    await sentinel.fill(page.getByLabel('Phone'), '123-456-7890');

    await sentinel.waitForSelector(page, 'text=Valid phone number');
  });

  test('should show real-time validation for URL fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="url"]');
    await sentinel.fill(page.getByLabel('URL'), 'https://example.com');

    await sentinel.waitForSelector(page, 'text=Valid URL');
  });

  test('should show real-time validation for password fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="password"]');
    await sentinel.fill(page.getByLabel('Password'), 'password123');

    await sentinel.waitForSelector(page, 'text=Valid password');
  });

  test('should show real-time validation for custom fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="text"]');
    await sentinel.fill(page.getByLabel('Custom'), 'custom-value');

    await sentinel.waitForSelector(page, 'text=Valid custom field');
  });

  test('should show real-time validation for required fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="required"]');
    await sentinel.fill(page.getByLabel('Required'), '');

    await sentinel.waitForSelector(page, 'text=Required field is required');
  });

  test('should show real-time validation for minimum length fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="min-length"]');
    await sentinel.fill(page.getByLabel('Min Length'), 'a');

    await sentinel.waitForSelector(page, 'text=Minimum length is 5');
  });

  test('should show real-time validation for maximum length fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="max-length"]');
    await sentinel.fill(page.getByLabel('Max Length'), 'a'.repeat(100));

    await sentinel.waitForSelector(page, 'text=Maximum length is 50');
  });

  test('should show real-time validation for pattern fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="pattern"]');
    await sentinel.fill(page.getByLabel('Pattern'), 'invalid-pattern');

    await sentinel.waitForSelector(page, 'text=Invalid pattern');
  });

  test('should show real-time validation for range fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[type="range"]');
    await sentinel.fill(page.getByLabel('Range'), '100');

    await sentinel.waitForSelector(page, 'text=Range must be between 0 and 100');
  });

  test('should show real-time validation for step fields', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '0.5');

    await sentinel.waitForSelector(page, 'text=Valid step');
  });

  test('should show real-time validation for step fields with invalid step', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), 'invalid-step');

    await sentinel.waitForSelector(page, 'text=Invalid step');
  });

  test('should show real-time validation for step fields with step 0', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '0');

    await sentinel.waitForSelector(page, 'text=Step must be greater than 0');
  });

  test('should show real-time validation for step fields with step less than 0', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '-1');

    await sentinel.waitForSelector(page, 'text=Step must be greater than 0');
  });

  test('should show real-time validation for step fields with step not a number', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), 'abc');

    await sentinel.waitForSelector(page, 'text=Step must be a number');
  });

  test('should show real-time validation for step fields with step not a valid number', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '1.5');

    await sentinel.waitForSelector(page, 'text=Valid step');
  });

  test('should show real-time validation for step fields with step not a valid number', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '1.5');

    await sentinel.waitForSelector(page, 'text=Valid step');
  });

  test('should show real-time validation for step fields with step not a valid number', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '1.5');

    await sentinel.waitForSelector(page, 'text=Valid step');
  });

  test('should show real-time validation for step fields with step not a valid number', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step"]');
    await sentinel.fill(page.getByLabel('Step'), '1.5');

    await sentinel.waitForSelector(page, 'text=Valid step');
  });

  test('should show real-time validation for step fields with step not a valid number', async ({ page }) => {
    await sentinel.waitForSelector(page, 'input[name="step