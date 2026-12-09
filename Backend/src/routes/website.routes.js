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

router.post('/', create);
router.get('/', list);
router.get('/:id', getById);
router.patch('/:id', update);
router.delete('/:id', remove);
router.patch('/:id/pause', pause);
router.patch('/:id/resume', resume);

export default router;
