import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Helper to format case keys to camelCase for the frontend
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

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('search') || '';
  const type = searchParams.get('type') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const rooms = searchParams.get('rooms') || '';

  try {
    let query = supabase.from('cases').select('*').order('created_at', { ascending: false });

    if (search) {
      query = query.or(`title.ilike.%${search}%,address.ilike.%${search}%,region.ilike.%${search}%`);
    }
    if (type) {
      query = query.eq('type', type);
    }
    if (minPrice) {
      query = query.gte('price', parseFloat(minPrice));
    }
    if (maxPrice) {
      query = query.lte('price', parseFloat(maxPrice));
    }
    if (rooms) {
      // If rooms="4", it means 4+ rooms
      query = query.gte('rooms', parseInt(rooms));
    }

    const { data: cases, error } = await query;

    if (error) throw error;

    return NextResponse.json(cases.map(formatCase));
  } catch (error) {
    console.error('Failed to fetch cases:', error);
    return NextResponse.json({ error: 'Failed to fetch cases' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      title, address, region, type, size, rooms, bathrooms, price, description, image, customerId, agentId, status,
      livingRooms, floor, totalFloors, age, landSize, parking, managementFee, usage, orientation 
    } = body;

    const { data, error } = await supabase.from('cases').insert([
      { 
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
      }
    ]).select();

    if (error) throw error;

    return NextResponse.json({ id: data[0].id, message: 'Case created successfully' }, { status: 201 });
  } catch (error) {
    console.error('Failed to create case:', error);
    return NextResponse.json({ error: 'Failed to create case' }, { status: 500 });
  }
}
