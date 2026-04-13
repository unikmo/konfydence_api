const mongoose = require('mongoose');
const { Schema } = mongoose;
const crypto = require('crypto');

const OrganizationSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['company', 'bank', 'school', 'govt', 'other'],
      required: true
    },
    segment: {
      type: String,
      enum: ['B2B', 'B2E'],
      required: true
    },
    customType: {
      type: String,
      trim: true
    },
    uniqueCode: {
      type: String,
      unique: true,
      sparse: true
    },
    primaryContact: {
      name: {
        type: String,
        required: true
      },
      email: {
        type: String,
        required: true,
        lowercase: true
      },
      phone: {
        type: String
      },
      jobTitle: {
        type: String
      }
    },
    additionalContacts: [{
      name: {
        type: String,
        required: true
      },
      email: {
        type: String,
        required: true,
        lowercase: true
      },
      phone: {
        type: String
      },
      jobTitle: {
        type: String
      }
    }],
    customPackages: [{
      type: Schema.Types.ObjectId,
      ref: 'CustomPackage'
    }],
    seatUsage: {
      seatLimit: {
        type: Number,
        default: 0
      },
      usedSeats: {
        type: Number,
        default: 0
      }
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'prospect'],
      default: 'prospect'
    },
    // Track members linked to this organization
    members: {
      type: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
      }],
      default: []
    },
    // Track transactions (package purchases) for this organization
    transactionIds: [{
      type: Schema.Types.ObjectId,
      ref: 'Transaction'
    }],
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

// Generate unique code before saving
OrganizationSchema.pre('save', async function(next) {
  if (!this.uniqueCode) {
    let code;
    let isUnique = false;
    const Organization = this.constructor;
    while (!isUnique) {
      code = 'ORG-' + crypto.randomBytes(4).toString('hex').toUpperCase();
      const existing = await Organization.findOne({ uniqueCode: code });
      if (!existing) {
        isUnique = true;
      }
    }
    this.uniqueCode = code;
  }
  next();
});

module.exports = mongoose.model('Organization', OrganizationSchema);
