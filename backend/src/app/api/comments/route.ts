import { NextRequest, NextResponse } from "next/server";
import { commentPostSchema, commentGetSchema } from "./schema";
import { prisma } from "@/lib/prisma";


export async function GET(req: NextRequest){
    // GET request returns 50 most recent comments with pagination
    // Query parameter: skip (optional, defaults to 0) - number of comments to skip
    // Ordered by createdAt in descending order
    
    try {
        // Parse and validate query parameters
        const { searchParams } = new URL(req.url);
        const queryParams = Object.fromEntries(searchParams.entries());
        const validatedQuery = commentGetSchema.parse(queryParams);
        
        const skip = validatedQuery.skip || 0;
        const take = 50; // Always return 50 comments
        
        // Fetch comments with pagination
        const [comments, totalCount] = await Promise.all([
            prisma.comment.findMany({
                orderBy: {
                    createdAt: 'desc'
                },
                skip: skip,
                take: take
            }),
            prisma.comment.count() // Get total count for pagination metadata
        ]);

        return NextResponse.json({ 
            comments: comments,
            pagination: {
                skip: skip,
                take: take,
                total: totalCount,
                hasMore: skip + take < totalCount
            }
        }, { status: 200 });

    } catch (error: any) {
        // Handle validation errors
        if (error.name === 'ZodError') {
            return NextResponse.json(
                { error: "Invalid query parameters", details: error.errors },
                { status: 400 }
            );
        }
        
        console.error("Error fetching comments:", error);
        return NextResponse.json(
            { error: "Failed to fetch comments" },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest){
    // POST request creates a new comment
    
    try {
        const body = await req.json(); 
        const validatedData = commentPostSchema.parse(body); 
        
        const newComment = await prisma.comment.create({
            data: {
                name: validatedData.name,
                email: validatedData.email,
                comment: validatedData.comment,
            }
        });
        
        return NextResponse.json({ 
            success: true,
            comment: newComment 
        }, { status: 201 });

    } catch (error: any) {
        if (error.name === 'ZodError') {
            return NextResponse.json(
                { error: "Validation failed", details: error.errors },
                { status: 400 }
            );
        }
        
        // error handling
        console.error("Error creating comment:", error);
        return NextResponse.json(
            { error: "Failed to create comment" },
            { status: 500 }
        );
    }
}