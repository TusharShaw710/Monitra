import mongoose from 'mongoose';
import { normalizeWebsiteUrl } from '../utils/website-url.js';

const monitoringSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: true,
    },
    interval: {
      type: Number,
      default: 300,
      min: [60, 'Monitoring interval must be at least 60 seconds.'],
      validate: {
        validator: Number.isInteger,
        message: 'Monitoring interval must be a whole number of seconds.',
      },
    },
  },
  { _id: false },
);

const websiteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    url: {
      type: String,
      required: true,
      validate: {
        validator(value) {
          try {
            return normalizeWebsiteUrl(value) === value;
          } catch {
            return false;
          }
        },
        message: 'Website URL must be a normalized public HTTP or HTTPS URL.',
      },
    },
    monitoring: {
      type: monitoringSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_document, returnedObject) {
        delete returnedObject.__v;
        delete returnedObject.user;
        returnedObject.id = String(returnedObject._id);
        delete returnedObject._id;
      },
    },
  },
);

websiteSchema.index({ user: 1, createdAt: -1 });

export const Website = mongoose.model('Website', websiteSchema);
