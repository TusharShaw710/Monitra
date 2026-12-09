import {
  createWebsite,
  deleteWebsite,
  getWebsite,
  listWebsites,
  setWebsiteMonitoring,
  updateWebsite,
} from '../services/website.service.js';

export async function create(req, res) {
  const website = await createWebsite(req.user.id, req.body);
  res.status(201).json({ success: true, message: 'Website created successfully.', data: { website } });
}

export async function list(req, res) {
  const websites = await listWebsites(req.user.id);
  res.status(200).json({ success: true, message: 'Websites retrieved successfully.', data: { websites } });
}

export async function getById(req, res) {
  const website = await getWebsite(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Website retrieved successfully.', data: { website } });
}

export async function update(req, res) {
  const website = await updateWebsite(req.user.id, req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Website updated successfully.', data: { website } });
}

export async function remove(req, res) {
  await deleteWebsite(req.user.id, req.params.id);
  res.status(200).json({ success: true, message: 'Website deleted successfully.' });
}

export async function pause(req, res) {
  const website = await setWebsiteMonitoring(req.user.id, req.params.id, false);
  res.status(200).json({ success: true, message: 'Website monitoring paused.', data: { website } });
}

export async function resume(req, res) {
  const website = await setWebsiteMonitoring(req.user.id, req.params.id, true);
  res.status(200).json({ success: true, message: 'Website monitoring resumed.', data: { website } });
}
