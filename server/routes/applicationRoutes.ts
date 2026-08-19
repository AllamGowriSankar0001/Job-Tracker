import { Router } from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import * as c from '../controllers/applicationController.js'
import * as interviews from '../controllers/interviewController.js'

const router = Router()
router.use(requireAuth)

router.get('/stats', c.applicationStats)
router.get('/follow-ups/today', c.listFollowUpsToday)
router.get('/follow-ups/upcoming', c.listFollowUpsUpcoming)
router.get('/follow-ups/overdue', c.listFollowUpsOverdue)
router.get('/follow-ups', c.listFollowUps)

router.get('/', c.listApplications)
router.post('/', c.createApplication)
router.get('/:id/interviews', interviews.listByApplication)
router.post('/:id/interviews', interviews.createInterview)
router.get('/:id', c.getApplication)
router.put('/:id', c.updateApplication)
router.delete('/:id', c.deleteApplication)
router.patch('/:id/status', c.patchStatus)

export default router
