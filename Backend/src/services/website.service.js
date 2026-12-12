import mongoose from 'mongoose';
import { Website } from '../models/website.model.js';
import { normalizeWebsiteUrl } from '../utils/website-url.js';

function createHttpError(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

function requireObject(value, message) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw createHttpError(400, message);
  }
}

function rejectUnknownFields(value, allowedFields) {
  const unknownField = Object.keys(value).find((field) => !allowedFields.includes(field));
  if (unknownField) {
    throw createHttpError(400, `Field '${unknownField}' is not allowed.`);
  }
}

function validateName(name) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    throw createHttpError(400, 'Name is required and must be 100 characters or fewer.');
  }
  return name.trim();
}

function validateInterval(interval) {
  if (!Number.isInteger(interval) || interval < 60) {
    throw createHttpError(400, 'Monitoring interval must be a whole number of seconds and at least 60.');
  }
  return interval;
}

function validateWebsiteId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw createHttpError(400, 'Website ID must be a valid MongoDB ObjectId.');
  }
  return new mongoose.Types.ObjectId(id);
}

function toSafeWebsite(website) {
  return {
    id: String(website._id),
    name: website.name,
    url: website.url,
    monitoring: {
      enabled: website.monitoring.enabled,
      interval: website.monitoring.interval,
    },
    createdAt: website.createdAt,
    updatedAt: website.updatedAt,
  };
}

function validateCreateInput(input) {
  requireObject(input, 'Request body must be a JSON object.');
  rejectUnknownFields(input, ['name', 'url', 'monitoring']);

  const name = validateName(input.name);
  const url = normalizeWebsiteUrl(input.url);
  const monitoring = { enabled: true, interval: 300 };

  if (Object.hasOwn(input, 'monitoring')) {
    requireObject(input.monitoring, 'Monitoring configuration must be a JSON object.');
    rejectUnknownFields(input.monitoring, ['enabled', 'interval']);

    if (Object.hasOwn(input.monitoring, 'enabled')) {
      if (typeof input.monitoring.enabled !== 'boolean') {
        throw createHttpError(400, 'Monitoring enabled must be a boolean.');
      }
      monitoring.enabled = input.monitoring.enabled;
    }

    if (Object.hasOwn(input.monitoring, 'interval')) {
      monitoring.interval = validateInterval(input.monitoring.interval);
    }
  }

  return { name, url, monitoring };
}

export async function createWebsite(userId, input) {
  const values = validateCreateInput(input);
  const website = await Website.create({ ...values, user: userId });
  return toSafeWebsite(website);
}

export async function listWebsites(userId) {
  const websites = await Website.find({ user: userId }).sort({ createdAt: -1 });
  return websites.map(toSafeWebsite);
}

export async function getWebsite(userId, id) {
  const websiteId = validateWebsiteId(id);
  const website = await Website.findOne({ _id: websiteId, user: userId });

  if (!website) {
    throw createHttpError(404, 'Website not found.');
  }

  return toSafeWebsite(website);
}

function validatePatchInput(input) {
  requireObject(input, 'Request body must be a JSON object.');
  rejectUnknownFields(input, ['name', 'url', 'monitoring']);

  const updates = {};
  if (Object.hasOwn(input, 'name')) updates.name = validateName(input.name);
  if (Object.hasOwn(input, 'url')) updates.url = normalizeWebsiteUrl(input.url);

  if (Object.hasOwn(input, 'monitoring')) {
    requireObject(input.monitoring, 'Monitoring configuration must be a JSON object.');
    rejectUnknownFields(input.monitoring, ['interval']);

    if (!Object.hasOwn(input.monitoring, 'interval')) {
      throw createHttpError(400, 'Provide monitoring.interval to update monitoring configuration.');
    }

    updates['monitoring.interval'] = validateInterval(input.monitoring.interval);
  }

  if (Object.keys(updates).length === 0) {
    throw createHttpError(400, 'Provide at least one permitted field to update.');
  }

  return updates;
}

export async function updateWebsite(userId, id, input) {
  const websiteId = validateWebsiteId(id);
  const updates = validatePatchInput(input);
  const website = await Website.findOneAndUpdate(
    { _id: websiteId, user: userId },
    { $set: updates },
    { new: true, runValidators: true },
  );

  if (!website) {
    throw createHttpError(404, 'Website not found.');
  }

  return toSafeWebsite(website);
}

export async function deleteWebsite(userId, id) {
  const websiteId = validateWebsiteId(id);
  const website = await Website.findOneAndDelete({ _id: websiteId, user: userId });

  if (!website) {
    throw createHttpError(404, 'Website not found.');
  }
}

export async function setWebsiteMonitoring(userId, id, enabled) {
  const websiteId = validateWebsiteId(id);
  const website = await Website.findOneAndUpdate(
    { _id: websiteId, user: userId },
    { $set: { 'monitoring.enabled': enabled } },
    { new: true, runValidators: true },
  );

  if (!website) {
    throw createHttpError(404, 'Website not found.');
  }

  return toSafeWebsite(website);
}
