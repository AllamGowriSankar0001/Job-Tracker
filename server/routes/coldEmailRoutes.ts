import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import * as c from '../controllers/coldEmailController.js'

const router = Router()
router.use(requireAuth)

router.get('/', c.listColdEmails)
router.post('/', c.createColdEmail)
router.post('/preview', c.previewTemplate)
router.post('/test', c.sendTestEmail)
router.get('/:id', c.getColdEmail)
router.put('/:id', c.updateColdEmail)
router.delete('/:id', c.deleteColdEmail)
router.post('/:id/send', c.sendColdEmail)

export default router
