import express from 'express';
import { getCurrentUser, login, logout, register } from '../controllers/auth.controller.js';
import { requireAuthentication } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @Route /api/auth/register
 * @Type POST
 * @description Create an account and sign the new user in.
 * @body {string} name - Required display name, 100 characters or fewer.
 * @body {string} email - Required valid email address; stored lowercase.
 * @body {string} password - Required password, at least 8 characters and at most 72 UTF-8 bytes.
 * @note Unknown fields are rejected. Success returns safe user information and sets the HTTP-only auth cookie.
 */
router.post('/register', register);

/**
 * @Route /api/auth/login
 * @Type POST
 * @description Verify account credentials and sign the user in.
 * @body {string} email - Required account email address.
 * @body {string} password - Required account password.
 * @note Unknown fields are rejected. Success returns safe user information and sets the HTTP-only auth cookie.
 */
router.post('/login', login);

/**
 * @Route /api/auth/logout
 * @Type POST
 * @description Clear the HTTP-only authentication cookie.
 * @request No request body. Authentication is not required to clear the cookie.
 */
router.post('/logout', logout);

/**
 * @Route /api/auth/me
 * @Type GET
 * @description Return the safe profile for the currently authenticated user.
 * @authentication Required. Send the Monitra HTTP-only authentication cookie.
 * @request No request body or path parameters.
 */
router.get('/me', requireAuthentication, getCurrentUser);

export default router;
