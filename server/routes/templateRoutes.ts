import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import * as c from '../controllers/templateController.js'

const router = Router()
router.use(requireAuth)

router.get('/', c.listTemplates)
router.post('/', c.createTemplate)
router.get('/:id', c.getTemplate)
router.put('/:id', c.updateTemplate)
router.delete('/:id', c.deleteTemplate)

export default router
