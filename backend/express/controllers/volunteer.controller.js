import * as volunteerService from '../services/volunteer.service.js';

export async function getAssignedVillages(req, res) {
  const volunteerId = req.query.volunteer_id || req.body.volunteer_id;
  if (!volunteerId) {
    return res.status(400).json({ error: 'volunteer_id query parameter is required.' });
  }

  try {
    const villages = await volunteerService.getAssignedVillages(volunteerId);
    res.json(villages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getVillageDetails(req, res) {
  const { name } = req.params;
  if (!name) {
    return res.status(400).json({ error: 'Village name parameter is required.' });
  }

  try {
    const details = await volunteerService.getVillageDetails(name);
    res.json(details);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

export async function getVolunteerVLEs(req, res) {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ error: 'Volunteer ID is required.' });
  }

  try {
    const vles = await volunteerService.getVolunteervles(id);
    res.json(vles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

