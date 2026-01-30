import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Comments Management | ZIRO Admin', () => {

  // Helper to wait for comment list to load
  const waitForCommentsList = async (page) => {
    await page.waitForSelector('[data-testid="comments-list"]');
    await page.waitForSelector('[data-testid="comment-item"]');
  };

  // Helper to verify comment count
  const verifyCommentCount = async (page, expectedCount) => {
    const countElement = page.locator('[data-testid="comment-count"]');
    await expect(countElement).toBeVisible();
    const countText = await countElement.textContent();
    expect(countText).toBe(`${expectedCount}`);
  };

  // Helper to verify toast message
  const verifyToastMessage = async (page, expectedMessage) => {
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeVisible();
    const toastText = await toast.textContent();
    expect(toastText).toBe(expectedMessage);
  };

  // Helper to wait for toast to disappear
  const waitForToastToDisappear = async (page) => {
    const toast = page.locator('[data-testid="toast"]');
    await expect(toast).toBeHidden();
  };

  // Helper to simulate network error
  const simulateNetworkError = async (page, route) => {
    await page.route(route, (route) => {
      route.abort();
    });
  };

  // Helper to simulate auth error
  const simulateAuthError = async (page, route) => {
    await page.route(route, (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' })
      });
    });
  };

  // Helper to simulate search timeout
  const simulateSearchTimeout = async (page, route) => {
    await page.route(route, (route) => {
      route.fulfill({
        status: 504,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Search timeout' })
      });
    });
  };

  // Helper to simulate server validation error
  const simulateServerValidationError = async (page, route) => {
    await page.route(route, (route) => {
      route.fulfill({
        status: 422,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Validation failed' })
      });
    });
  };

  // Helper to get comment by ID
  const getCommentById = async (page, commentId) => {
    const comment = page.locator(`[data-testid="comment-item"][data-comment-id="${commentId}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by text
  const getCommentByText = async (page, searchText) => {
    const comment = page.locator(`[data-testid="comment-item"]:has-text("${searchText}")`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by thread ID
  const getCommentByThreadId = async (page, threadId) => {
    const comment = page.locator(`[data-testid="comment-item"][data-thread-id="${threadId}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by user ID
  const getCommentByUserId = async (page, userId) => {
    const comment = page.locator(`[data-testid="comment-item"][data-user-id="${userId}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by IP address
  const getCommentByIpAddress = async (page, ipAddress) => {
    const comment = page.locator(`[data-testid="comment-item"][data-ip-address="${ipAddress}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by user agent
  const getCommentByUserAgent = async (page, userAgent) => {
    const comment = page.locator(`[data-testid="comment-item"][data-user-agent="${userAgent}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by moderation notes
  const getCommentByModerationNotes = async (page, notes) => {
    const comment = page.locator(`[data-testid="comment-item"][data-moderation-notes="${notes}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by parent ID
  const getCommentByParentId = async (page, parentId) => {
    const comment = page.locator(`[data-testid="comment-item"][data-parent-id="${parentId}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by creation date
  const getCommentByCreatedAt = async (page, createdAt) => {
    const comment = page.locator(`[data-testid="comment-item"][data-created-at="${createdAt}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by update date
  const getCommentByUpdatedAt = async (page, updatedAt) => {
    const comment = page.locator(`[data-testid="comment-item"][data-updated-at="${updatedAt}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by thread
  const getCommentByThread = async (page, threadId) => {
    const comment = page.locator(`[data-testid="comment-item"][data-thread-id="${threadId}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status) => {
    const comment = page.locator(`[data-testid="comment-item"][data-status="${status}"]`);
    await expect(comment).toBeVisible();
    return comment;
  };

  // Helper to get comment by status
  const getCommentByStatus = async (page, status)