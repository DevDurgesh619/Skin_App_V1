// File Path: src/app/api/submissions/[submissionId]/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma'; // <-- 1. Import your singleton prisma client
import type { Prisma } from '@prisma/client'; // <-- 2. Import the 'Prisma' type namespace
import { getRecommendations } from '@/lib/logic';

export async function PUT(
  request: NextRequest,
  { params }: { params: { submissionId: string } }
) {
  try {
    const { submissionId } = await params;
    const body = await request.json();
    const { dynamicAnswers, checklistAnswers, userPriorities } = body;

    // Generate the recommendations first, using the data from the request body.
    const recommendations = getRecommendations({ checklistAnswers, userPriorities });

    // Now, update the database with the user's answers AND the recommendations.
    await prisma.userSubmission.update({
      where: { id: submissionId },
      data: {
        dynamicQuestionAnswers: dynamicAnswers,
        checklistAnswers: checklistAnswers,
        userPriorities: userPriorities,
        status: 'PENDING_EXPERT_REVIEW',
        v1Recommendations: recommendations as unknown as Prisma.InputJsonValue,
      },
    });

    // Return the recommendations to the frontend to be displayed.
    return NextResponse.json({ 
        message: 'Submission complete!',
        recommendations: recommendations
    });

  } catch (error) {
    console.error('Error updating submission:', error);
    return NextResponse.json({ message: 'An error occurred.' }, { status: 500 });
  }
}
