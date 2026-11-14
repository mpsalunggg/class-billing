import { z } from 'zod';

// UUID-shaped ids. Not z.uuid(): that also checks the RFC version bits, which
// the readable ids in seed.sql (…-00000000f001) don't have.
export const idSchema = z.guid('Invalid id.');
