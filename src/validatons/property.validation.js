const { z } = require('zod');

const createPropertySchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  address: z.string().min(1),
  city: z.string().min(1),
  ownerContact: z.string().min(5),
  propertyType: z.enum(['full_home', 'portion_wise', 'apartment']),
  floorNumber: z.number().int().nonnegative().optional(),
  apartmentNumber: z.string().optional(),
  bedrooms: z.number().int().nonnegative().optional(),
  monthlyRent: z.number().nonnegative().optional(),
  images: z.array(z.string().url()).optional(),
  subHomes: z.array(z.object({
    label: z.string().min(1),
    bedrooms: z.number().int().nonnegative(),
    rent: z.number().nonnegative(),
  })).optional(),
});

const listPublicQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  city: z.string().trim().min(1).optional(),
  type: z.enum(['full_home', 'portion_wise', 'apartment']).optional(),
  location: z.string().trim().min(1).optional(),
  sort: z
    .enum(['createdAt_desc', 'createdAt_asc', 'monthlyRent_asc', 'monthlyRent_desc'])
    .default('createdAt_desc'),
});

module.exports = {
  createPropertySchema,
  listPublicQuerySchema,
};
