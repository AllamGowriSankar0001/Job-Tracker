import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import * as c from '../controllers/interviewController.js'

const router = Router()
router.use(requireAuth)

router.get('/', c.listUpcomingInterviews)
router.get('/:id', c.getInterview)
router.put('/:id', c.updateInterview)
router.delete('/:id', c.deleteInterview)

export default router
