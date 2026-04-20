import express from 'express'
import { getHome, getLogout, postLogin, postRegister } from '../controller/auth.controller.js';
import verifyJWT from '../middleware/verityJWT.js';

const router = express.Router();

// POST /api/auth/register → calls registerUser controller
router.post('/register', postRegister);

router.post('/login', postLogin);

router.get('/home', verifyJWT, getHome);

router.get('/logout', getLogout)

export default router;
