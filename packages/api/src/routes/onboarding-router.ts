import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { onboardingRoutesNew } from './onboarding-new';

const onboardingRouter = new Hono<{ Bindings: Env }>();

// Mount onboarding routes
onboardingRouter.route('/', onboardingRoutesNew);

export { onboardingRouter as onboardingRoutes };
