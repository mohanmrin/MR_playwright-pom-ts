/**
 * @fileoverview Fixtures Index - Central Export for All Custom Fixtures
 * @description Central export for all custom fixtures.
 * @module fixtures/index
 * @author Vicky
 * @version 1.0.0
 *
 * @example
 * import { test, expect, apiTest } from './fixtures';
 */

export {test, expect} from './base.fixture';
export {test as apiTest} from './api.fixture';

