import { z } from "zod";

// Zod schema for GET request query 
export const commentGetSchema = z.object({
    skip: z.coerce.number().int().min(0).default(0).optional(), // skip parameter for pagination
})

// POST request schema
export const commentPostSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Invalid email address"),
    comment: z.string().min(1, "Comment is required"),
})