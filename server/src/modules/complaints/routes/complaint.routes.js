import { Router } from 'express';
/**
 * @openapi
 * /complaints:
 *   post:
 *     tags: [Complaints]
 *     summary: Create a complaint
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateComplaintRequest'
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [category, title, description, location]
 *             properties:
 *               category:
 *                 type: string
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               location:
 *                 type: string
 *                 description: JSON-encoded address and optional coordinates object
 *                 example: '{"address":"Main Park Road","coordinates":{"lat":28.6139,"lng":77.209}}'
 *               priority:
 *                 type: string
 *               images:
 *                 type: array
 *                 maxItems: 4
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       '201':
 *         description: Complaint created successfully
 *   get:
 *     tags: [Complaints]
 *     summary: List complaints with filters and pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       '200':
 *         description: Complaints retrieved successfully
 * /complaints/search:
 *   get:
 *     tags: [Complaints]
 *     summary: Search complaints
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Search results returned
 * /complaints/my:
 *   get:
 *     tags: [Complaints]
 *     summary: List current user's complaints
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: User complaints retrieved successfully
 * /complaints/latest:
 *   get:
 *     tags: [Complaints]
 *     summary: Get latest complaints
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Latest complaints retrieved successfully
 * /complaints/map:
 *   get:
 *     tags: [Complaints]
 *     summary: List complaints with map coordinates
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       '200':
 *         description: Geolocated complaints retrieved successfully
 * /complaints/public:
 *   get:
 *     tags: [Complaints]
 *     summary: Get the paginated public complaint feed
 *     security: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [submitted, under_review, assigned, in_progress, resolved, rejected, closed]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           maxLength: 100
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [latest, most_upvoted]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *     responses:
 *       '200':
 *         description: Public complaints retrieved successfully
 * /complaints/{id}/upvote:
 *   post:
 *     tags: [Complaints]
 *     summary: Toggle an upvote on a complaint
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Upvote state updated
 * /complaints/{id}:
 *   get:
 *     tags: [Complaints]
 *     summary: Get a complaint by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Complaint retrieved successfully
 *   put:
 *     tags: [Complaints]
 *     summary: Update a complaint
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateComplaintRequest'
 *     responses:
 *       '200':
 *         description: Complaint updated successfully
 *   delete:
 *     tags: [Complaints]
 *     summary: Delete a complaint
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Complaint deleted successfully
 */
import {
  authenticate,
  optionalAuthenticate,
} from '../../auth/middleware/auth.middleware.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import {
  create,
  getMap,
  getOne,
  latest,
  list,
  mine,
  publicFeed,
  remove,
  search,
  toggleUpvote,
  update,
} from '../controllers/complaint.controller.js';
import {
  parseMultipartLocation,
  validateComplaintId,
  validateComplaintQuery,
  validatePublicFeedQuery,
} from '../validators/complaint.validator.js';
import { validate } from '../../../middlewares/validation/validation.middleware.js';
import { createComplaintSchema, updateComplaintSchema } from '../../../validators/complaint.validators.js';
import { uploadComplaintImagesWithValidation } from '../../uploads/middleware/upload.middleware.js';

const router = Router();

router.get('/public', optionalAuthenticate, validatePublicFeedQuery, asyncHandler(publicFeed));

router.use(authenticate);
router.post('/', uploadComplaintImagesWithValidation, parseMultipartLocation, validate(createComplaintSchema), asyncHandler(create));
router.get('/', validateComplaintQuery, asyncHandler(list));
router.get('/search', validateComplaintQuery, asyncHandler(search));
router.get('/my', validateComplaintQuery, asyncHandler(mine));
router.get('/latest', validateComplaintQuery, asyncHandler(latest));
router.get('/map', asyncHandler(getMap));
router.post('/:id/upvote', validateComplaintId, asyncHandler(toggleUpvote));
router.get('/:id', validateComplaintId, asyncHandler(getOne));
router.put('/:id', validateComplaintId, validate(updateComplaintSchema), asyncHandler(update));
router.delete('/:id', validateComplaintId, asyncHandler(remove));

export default router;
