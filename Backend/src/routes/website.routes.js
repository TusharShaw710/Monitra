import express from 'express';
import { requireAuthentication } from '../middleware/auth.middleware.js';
import {
  create,
  getById,
  list,
  pause,
  remove,
  resume,
  update,
} from '../controllers/website.controller.js';

const router = express.Router();

router.use(requireAuthentication);

/**
 * @Route /api/websites
 * @Type POST
 * @description Create a website owned by the authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @body {string} name - Required website display name.
 * @body {string} url - Required HTTP or HTTPS website URL.
 * @body {object} [monitoring] - Optional monitoring settings.
 * @body {boolean} [monitoring.enabled=true] - Whether monitoring is enabled.
 * @body {number} [monitoring.interval=300] - Check interval in seconds; minimum 60.
 * @note The owner is taken from the authenticated session; do not send a user ID.
 */
router.post('/', create);

/**
 * @Route /api/websites
 * @Type GET
 * @description List websites owned by the authenticated user, newest first.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @request No request body or path parameters.
 */
router.get('/', list);

/**
 * @Route /api/websites/:id
 * @Type GET
 * @description Get one website owned by the authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @parameter {string} id - Required MongoDB ObjectId of the website.
 * @request No request body.
 */
router.get('/:id', getById);

/**
 * @Route /api/websites/:id
 * @Type PATCH
 * @description Update permitted fields of a website owned by the authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @parameter {string} id - Required MongoDB ObjectId of the website.
 * @body {string} [name] - New website display name.
 * @body {string} [url] - New HTTP or HTTPS website URL.
 * @body {object} [monitoring] - Monitoring settings to update.
 * @body {number} [monitoring.interval] - New interval in seconds; minimum 60.
 * @note Send at least one permitted field. Owner and monitoring.enabled cannot be changed here.
 */
router.patch('/:id', update);

/**
 * @Route /api/websites/:id
 * @Type DELETE
 * @description Delete a website owned by the authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @parameter {string} id - Required MongoDB ObjectId of the website.
 * @request No request body.
 */
router.delete('/:id', remove);

/**
 * @Route /api/websites/:id/pause
 * @Type PATCH
 * @description Disable monitoring for a website owned by the authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @parameter {string} id - Required MongoDB ObjectId of the website.
 * @request No request body.
 */
router.patch('/:id/pause', pause);

/**
 * @Route /api/websites/:id/resume
 * @Type PATCH
 * @description Enable monitoring for a website owned by the authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @parameter {string} id - Required MongoDB ObjectId of the website.
 * @request No request body.
 */
router.patch('/:id/resume', resume);

export default router;
