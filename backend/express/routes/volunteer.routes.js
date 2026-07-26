import express from 'express';
import * as volunteerController from '../controllers/volunteer.controller.js';

const router = express.Router();

// GET /volunteer/assigned-villages?volunteer_id=X
router.get('/assigned-villages', volunteerController.getAssignedVillages);

// GET /volunteer/village/:name/details
router.get('/village/:name/details', volunteerController.getVillageDetails);

// GET /volunteer/:id/vles
router.get('/:id/vles', volunteerController.getVolunteerVLEs);

export default router;

