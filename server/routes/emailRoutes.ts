import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import * as c from '../controllers/emailController.js'

const router = Router()
router.use(requireAuth)

router.get('/settings', c.getSettings)
router.post('/settings/test', c.testSettings)
router.post('/settings', c.saveSettings)
router.delete('/settings', c.deleteSettings)

export default router
