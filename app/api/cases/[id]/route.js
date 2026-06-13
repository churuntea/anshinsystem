import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

const formatCase = (c) => ({
  ...c,
  customerId: c.customer_id,
  agentId: c.agent_id,
  livingRooms: c.living_rooms,
  totalFloors: c.total_floors,
  landSize: c.land_size,
  managementFee: c.management_fee,
  createdAt: c.created_at
});

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const { data: propertyCase, error } = await supabase.from('cases').select('*').eq('id', id).single();

    if (error || !propertyCase) {
      return NextResponse.json({ error: 'Case not found' }, { status: 404 });
    }

    return NextResponse.json(formatCase(propertyCase));
  } catch (error) {
    console.error('Failed to fetch case:', error);
    return NextResponse.json({ error: 'Failed to fetch case' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  const { id } = await params;
  try {
    const body = await request.json();
    const { 
      title, address, region, type, size, rooms, bathrooms, price, description, image, customerId, agentId, status,
      livingRooms, floor, totalFloors, age, landSize, parking, managementFee, usage, orientation 
    } = body;

    const { error } = await supabase.from('cases').update({
      title, address, region, type, size, rooms, bathrooms, price, description, image,
      customer_id: customerId || null,
      agent_id: agentId || null,
      status: status || '目前委任',
      living_rooms: livingRooms,
      floor,
      total_floors: totalFloors,
      age,
      land_size: landSize,
      parking,
      management_fee: managementFee,
      usage,
      orientation
    }).eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Case updated successfully' });
  } catch (error) {
    console.error('Failed to update case:', error);
    return NextResponse.json({ error: 'Failed to update case' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  try {
    const { error } = await supabase.from('cases').delete().eq('id', id);

    if (error) throw error;

    return NextResponse.json({ message: 'Case deleted successfully' });
  } catch (error) {
    console.error('Failed to delete case:', error);
    return NextResponse.json({ error: 'Failed to delete case' }, { status: 500 });
  }
}
