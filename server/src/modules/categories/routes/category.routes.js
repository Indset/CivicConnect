import { Router } from 'express';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { listActiveCategories } from '../controllers/category.controller.js';

/**
 * @openapi
 * /categories:
 *   get:
 *     tags: [Categories]
 *     summary: List active complaint categories
 *     security: []
 *     responses:
 *       '200':
 *         description: Active categories retrieved successfully
 */
const router = Router();

router.get('/', asyncHandler(listActiveCategories));

export default router;
