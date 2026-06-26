import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    data: [],
    message: 'Addresses fetched'
  });
}

export async function POST() {
  return NextResponse.json({
    success: true,
    data: {
      id: crypto.randomUUID(),
      label: 'Home',
      fullName: 'John Doe',
      phone: '01712345678',
      addressLine1: 'Road 4, House 12',
      addressLine2: 'Banani',
      city: 'Dhaka',
      postalCode: '1213'
    },
    message: 'Address added successfully'
  });
}
