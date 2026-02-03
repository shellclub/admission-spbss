'use server';

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth';

const prisma = new PrismaClient();

// GET - อ่านสถานะการรับสมัคร (public)
export async function GET() {
  try {
    const setting = await prisma.setting.findUnique({
      where: { key: 'registration_open' }
    });

    // Default to open if no setting exists
    const isOpen = setting ? setting.value === 'true' : true;

    return NextResponse.json({
      success: true,
      isOpen: isOpen,
      updatedAt: setting?.updatedAt || null
    });
  } catch (error) {
    console.error('Error fetching registration status:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch registration status', isOpen: true },
      { status: 500 }
    );
  }
}

// PUT - อัพเดทสถานะการรับสมัคร (ต้อง login)
export async function PUT(request) {
  try {
    const session = await getServerSession();

    if (!session) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { isOpen } = body;

    if (typeof isOpen !== 'boolean') {
      return NextResponse.json(
        { success: false, message: 'Invalid request body' },
        { status: 400 }
      );
    }

    const setting = await prisma.setting.upsert({
      where: { key: 'registration_open' },
      update: { value: String(isOpen) },
      create: { key: 'registration_open', value: String(isOpen) }
    });

    return NextResponse.json({
      success: true,
      isOpen: setting.value === 'true',
      updatedAt: setting.updatedAt,
      message: isOpen ? 'เปิดรับสมัครเรียบร้อย' : 'ปิดรับสมัครเรียบร้อย'
    });
  } catch (error) {
    console.error('Error updating registration status:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update registration status' },
      { status: 500 }
    );
  }
}
