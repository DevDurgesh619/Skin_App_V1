
import { NextRequest, NextResponse } from 'next/server';
import { processApiResponse, selectDynamicQuestions } from '@/lib/logic';

// MOCK API RESPONSES - You would replace this with a real API call
import mockAcne from '../../data/acne.json';
import mockHydration from '../../data/hydration.json';
import mockPigmentation from '../../data/pigmentation.json';
import { prisma } from '@/lib/prisma';


async function analyzeImageWithHautAI(imageBuffer: Buffer): Promise<any> {
  console.log('Returning MOCK Haut AI analysis...');
  return {
    acne: mockAcne,
    hydration: mockHydration,
    pigmentation: mockPigmentation,
  };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('photo') as File | null;
    const userId = formData.get('user_id') as string | null;

    if (!file || !userId) {
      return NextResponse.json({ message: 'Missing photo or user_id.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const analysisResult = await analyzeImageWithHautAI(buffer);
    const processedScores = processApiResponse(analysisResult);
    const dynamicQuestions = selectDynamicQuestions(processedScores);

    const newSubmission = await prisma.userSubmission.create({
      data: {
        authorId: userId,
        status: 'AWAITING_ANSWERS',
        aiScanResponse: analysisResult,
      },
    });

    return NextResponse.json({ 
        submissionId: newSubmission.id,
        dynamicQuestions: dynamicQuestions,
     });
  } catch (error) {
    console.error('Error creating submission:', error);
    return NextResponse.json({ message: 'An error occurred during submission.' }, { status: 500 });
  }
}
